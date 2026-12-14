package pe.edu.vallegrande.vgmsalerts.application.usecase;

import lombok.extern.slf4j.Slf4j;
import pe.edu.vallegrande.vgmsalerts.application.mapper.AlertApplicationMapper;
import pe.edu.vallegrande.vgmsalerts.domain.exception.AuthenticationException;
import pe.edu.vallegrande.vgmsalerts.domain.exception.ResourceNotFoundException;
import pe.edu.vallegrande.vgmsalerts.domain.exception.UnauthorizedException;
import pe.edu.vallegrande.vgmsalerts.domain.exception.ValidationException;
import pe.edu.vallegrande.vgmsalerts.domain.model.Alert;
import pe.edu.vallegrande.vgmsalerts.domain.port.out.AlertRepositoryPort;
import pe.edu.vallegrande.vgmsalerts.domain.port.out.IncidentClientPort;
import pe.edu.vallegrande.vgmsalerts.domain.vo.AlertConstants;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.function.Predicate;
import java.util.function.Supplier;

/**
 * Servicio de aplicación encargado de consultas, conteos y autorización de lectura por tenant y rol.
 */
@Slf4j
public class AlertQueryService {

    private static final String MSG_ORG_REQUIRED = "Organización requerida";
    private static final String MSG_IDENTITY_REQUIRED = "Identidad requerida";
    private static final String MSG_ALERT_NOT_FOUND = "Alerta no encontrada";
    private static final String MSG_ACCESS_DENIED = "Acceso denegado";

    private final AlertRepositoryPort alertRepositoryPort;
    private final IncidentClientPort incidentClientPort;
    private final AlertApplicationMapper applicationMapper;

    public AlertQueryService(AlertRepositoryPort alertRepositoryPort,
                             IncidentClientPort incidentClientPort,
                             AlertApplicationMapper applicationMapper) {
        this.alertRepositoryPort = java.util.Objects.requireNonNull(alertRepositoryPort, "alertRepositoryPort is required");
        this.incidentClientPort = incidentClientPort;
        this.applicationMapper = applicationMapper != null ? applicationMapper : new AlertApplicationMapper();
    }

    static boolean isStaffRole(List<String> roles) {
        return roles != null && roles.stream().anyMatch(AlertConstants.STAFF_ROLES::contains);
    }

    public Mono<Alert> getAlertById(String id, String tokenUserId, String organizationId, List<String> roles) {
        log.info("Finding alert by ID with authorization: {}", AlertAuditService.redact(id));
        boolean isAdmin = roles != null && roles.contains(AlertConstants.ROLE_SUPER_ADMIN);
        boolean isStaff = isStaffRole(roles);
        boolean hasOrg = organizationId != null && !organizationId.isBlank();
        if (!isAdmin && isStaff && !hasOrg) {
            return Mono.error(new UnauthorizedException(MSG_ORG_REQUIRED));
        }
        if (!isAdmin && !isStaff && (tokenUserId == null || tokenUserId.isBlank())) {
            return Mono.error(new AuthenticationException(MSG_IDENTITY_REQUIRED));
        }
        return (hasOrg ? alertRepositoryPort.findByIdAndOrganizationId(id, organizationId)
                : alertRepositoryPort.findById(id))
                .switchIfEmpty(Mono.error(new ResourceNotFoundException(MSG_ALERT_NOT_FOUND)))
                .flatMap(alert -> verifyReadAccess(alert, tokenUserId, organizationId, hasOrg, isAdmin, isStaff));
    }

    private Mono<Alert> verifyReadAccess(Alert alert, String tokenUserId, String organizationId,
                                         boolean hasOrg, boolean isAdmin, boolean isStaff) {
        // OWASP API1 (BOLA): valida que el usuario autenticado sea dueño de la alerta
        // o pertenezca a la organización autorizada. Con esto no basta conocer el ID.
        boolean isSameOrg = hasOrg && organizationId.equals(alert.getOrganizationId());
        boolean isOwner = tokenUserId != null && tokenUserId.equals(alert.getReporterUserId());
        if (!isAdmin && hasOrg && !isSameOrg) {
            return Mono.error(new ResourceNotFoundException(MSG_ALERT_NOT_FOUND));
        }
        boolean allowed = isAdmin || (isStaff && isSameOrg) || (!isStaff && isOwner && (!hasOrg || isSameOrg));
        if (!allowed) {
            return Mono.error(new ResourceNotFoundException(MSG_ALERT_NOT_FOUND));
        }
        return Mono.just(alert);
    }

    public Mono<String> getAlertReporterUserId(String id, String organizationId) {
        if (id == null || !id.matches(AlertConstants.ALERT_ID_PATTERN)) {
            return Mono.error(new ValidationException("Identificador de alerta inválido"));
        }
        if (organizationId == null || organizationId.isBlank()) {
            return Mono.error(new UnauthorizedException(MSG_ORG_REQUIRED));
        }
        return alertRepositoryPort.findByIdAndOrganizationId(id, organizationId)
                .switchIfEmpty(Mono.error(new ResourceNotFoundException(MSG_ALERT_NOT_FOUND)))
                .map(Alert::getReporterUserId);
    }

    public Flux<Alert> getAlertsByUser(String reporterUserId, String tokenUserId, String organizationId,
                                       List<String> roles, String token) {
        log.info("Retrieving alerts by user with authorization: {}", AlertAuditService.redact(reporterUserId));
        boolean isAdmin = roles != null && roles.contains(AlertConstants.ROLE_SUPER_ADMIN);
        boolean isOwner = tokenUserId != null && tokenUserId.equals(reporterUserId);
        if (!isAdmin && !isOwner) {
            return Flux.error(new UnauthorizedException(MSG_ACCESS_DENIED));
        }
        Flux<Alert> alerts = (organizationId == null || organizationId.isBlank())
                ? alertRepositoryPort.findByReporterUserId(reporterUserId)
                : alertRepositoryPort.findByOrganizationIdAndReporterUserId(organizationId, reporterUserId);
        return addIncidentIds(alerts, token);
    }

    public Flux<Alert> getAlerts(String uid, String entityType, String municipalityId, List<String> roles, String token) {
        var filterRequest = applicationMapper.toFilterRequest(
                uid, entityType, municipalityId, roles, AlertConstants.DEFAULT_PAGE_SIZE, AlertConstants.DEFAULT_PAGE_SIZE);
        boolean isSuperAdmin = filterRequest.roles().contains(AlertConstants.ROLE_SUPER_ADMIN)
                || filterRequest.roles().contains(AlertConstants.ROLE_PREFIX_SUPER_ADMIN);
        boolean isStaff = isStaffRole(roles);
        boolean hasMunicipality = municipalityId != null && !municipalityId.isBlank();
        if ((isSuperAdmin || isStaff) && !hasMunicipality) {
            return Flux.error(new UnauthorizedException(MSG_ORG_REQUIRED));
        }
        if (!hasMunicipality) {
            if (uid == null || uid.isBlank()) {
                return Flux.error(new UnauthorizedException(MSG_IDENTITY_REQUIRED));
            }
            return addIncidentIds(alertRepositoryPort.findByReporterUserId(uid), token);
        }
        boolean isMunicipalStaff = roles != null && roles.stream().anyMatch(AlertConstants.MUNICIPAL_STAFF_ROLES::contains);
        boolean isOperator = entityType != null && isStaff;
        Flux<Alert> alerts = alertRepositoryPort.findByOrganizationId(municipalityId);
        if (isOperator) {
            List<String> allowed = mapEntityTypeToEmergencyTypes(entityType);
            alerts = alerts.filter(a -> allowed.contains(a.getEmergencyType()));
        } else if (!isSuperAdmin && !isMunicipalStaff) {
            if (uid == null || uid.isBlank()) {
                return Flux.error(new UnauthorizedException(MSG_IDENTITY_REQUIRED));
            }
            alerts = alerts.filter(a -> uid.equals(a.getReporterUserId()));
        }
        return addIncidentIds(alerts, token);
    }

    public Flux<Alert> getAlertsByEntityType(String entityType, String organizationId, List<String> roles, String token) {
        log.info("Filtering alerts for entity type: {}", entityType);
        boolean isSuperAdmin = roles != null && roles.contains(AlertConstants.ROLE_SUPER_ADMIN);
        boolean canReadEntityAlerts = isStaffRole(roles);
        if (!isSuperAdmin && !canReadEntityAlerts) {
            return Flux.error(new UnauthorizedException(MSG_ACCESS_DENIED));
        }
        if (organizationId == null || organizationId.isBlank()) {
            return Flux.error(new UnauthorizedException(MSG_ORG_REQUIRED));
        }
        List<String> emergencyTypes = mapEntityTypeToEmergencyTypes(entityType);
        Flux<Alert> alerts = alertRepositoryPort.findByOrganizationId(organizationId);
        return addIncidentIds(alerts.filter(alert -> emergencyTypes.contains(alert.getEmergencyType())), token);
    }

    public Flux<Alert> getAlertsByType(String emergencyType, String uid, String entityType,
                                       String municipalityId, List<String> roles) {
        return findScopedAlerts(uid, entityType, municipalityId, roles,
                a -> emergencyType != null && emergencyType.equalsIgnoreCase(a.getEmergencyType()),
                () -> alertRepositoryPort.findByEmergencyType(emergencyType),
                () -> alertRepositoryPort.findByOrganizationIdAndEmergencyType(municipalityId, emergencyType),
                allowed -> emergencyType != null && allowed.contains(emergencyType));
    }

    public Flux<Alert> getAlertsByStatus(String status, String uid, String entityType,
                                         String municipalityId, List<String> roles) {
        return findScopedAlerts(uid, entityType, municipalityId, roles,
                a -> status != null && status.equalsIgnoreCase(a.getStatus()),
                () -> alertRepositoryPort.findByStatus(status),
                () -> alertRepositoryPort.findByOrganizationIdAndStatus(municipalityId, status),
                null);
    }

    private Flux<Alert> findScopedAlerts(String uid, String entityType, String municipalityId, List<String> roles,
                                         Predicate<Alert> citizenAttributeFilter,
                                         Supplier<Flux<Alert>> globalLookup,
                                         Supplier<Flux<Alert>> orgLookup,
                                         Predicate<List<String>> eagerOperatorGate) {
        boolean isSuperAdmin = roles != null && roles.contains(AlertConstants.ROLE_SUPER_ADMIN);
        boolean isStaff = isStaffRole(roles);
        boolean hasMunicipality = municipalityId != null && !municipalityId.isBlank();
        if (!isSuperAdmin && isStaff && !hasMunicipality) {
            return Flux.error(new UnauthorizedException(MSG_ORG_REQUIRED));
        }
        if (!isSuperAdmin && !isStaff && !hasMunicipality) {
            if (uid == null || uid.isBlank()) {
                return Flux.error(new UnauthorizedException(MSG_IDENTITY_REQUIRED));
            }
            return alertRepositoryPort.findByReporterUserId(uid).filter(citizenAttributeFilter);
        }
        Flux<Alert> alerts = resolveAdminOrTenantAlerts(hasMunicipality, isSuperAdmin, globalLookup, orgLookup);
        return applyStaffOrOwnerFilter(alerts, uid, entityType, municipalityId, roles, isSuperAdmin, eagerOperatorGate);
    }

    private Flux<Alert> resolveAdminOrTenantAlerts(boolean hasMunicipality, boolean isSuperAdmin,
                                                   Supplier<Flux<Alert>> globalLookup,
                                                   Supplier<Flux<Alert>> orgLookup) {
        if (isSuperAdmin && !hasMunicipality) {
            return globalLookup.get();
        }
        if (hasMunicipality) {
            return orgLookup.get();
        }
        return Flux.error(new UnauthorizedException(MSG_ORG_REQUIRED));
    }

    private Flux<Alert> applyStaffOrOwnerFilter(Flux<Alert> alerts, String uid, String entityType,
                                                String municipalityId, List<String> roles, boolean isSuperAdmin,
                                                Predicate<List<String>> eagerOperatorGate) {
        boolean hasMunicipality = municipalityId != null && !municipalityId.isBlank();
        boolean isMunicipalStaff = hasMunicipality && roles != null
                && roles.stream().anyMatch(AlertConstants.MUNICIPAL_STAFF_ROLES::contains);
        boolean isOperator = roles != null && roles.stream().anyMatch(AlertConstants.OPERATOR_ROLES::contains);
        if (isSuperAdmin || isMunicipalStaff) {
            return alerts;
        }
        if (isOperator && entityType != null) {
            List<String> allowed = mapEntityTypeToEmergencyTypes(entityType);
            if (eagerOperatorGate != null && !eagerOperatorGate.test(allowed)) {
                return Flux.empty();
            }
            return alerts.filter(a -> allowed.contains(a.getEmergencyType()));
        }
        return alerts.filter(a -> a.getReporterUserId() != null && a.getReporterUserId().equals(uid));
    }

    public Flux<Alert> getAlertsByPriority(String priority, String entityType, String municipalityId, List<String> roles) {
        boolean isSuperAdmin = roles != null && roles.contains(AlertConstants.ROLE_SUPER_ADMIN);
        boolean hasMunicipality = municipalityId != null && !municipalityId.isBlank();
        if (!isSuperAdmin && !hasMunicipality) {
            return Flux.error(new UnauthorizedException(MSG_ORG_REQUIRED));
        }
        boolean isMunicipalStaff = hasMunicipality && roles != null
                && roles.stream().anyMatch(AlertConstants.MUNICIPAL_STAFF_ROLES::contains);
        Flux<Alert> alerts = (isSuperAdmin && !hasMunicipality)
                ? alertRepositoryPort.findByPriority(priority)
                : alertRepositoryPort.findByOrganizationIdAndPriority(municipalityId, priority);
        if (!isSuperAdmin && !isMunicipalStaff) {
            List<String> allowed = entityType != null ? mapEntityTypeToEmergencyTypes(entityType) : List.of();
            alerts = alerts.filter(a -> allowed.contains(a.getEmergencyType()));
        }
        return alerts;
    }

    public Mono<Long> countAlertsByStatus(String status, String entityType, String municipalityId, List<String> roles) {
        boolean isSuperAdmin = roles != null && roles.contains(AlertConstants.ROLE_SUPER_ADMIN);
        boolean hasMunicipality = municipalityId != null && !municipalityId.isBlank();
        if (!isSuperAdmin && !hasMunicipality) {
            return Mono.error(new UnauthorizedException(MSG_ORG_REQUIRED));
        }
        if (hasMunicipality) {
            if (entityType != null && !entityType.isBlank()) {
                List<String> allowed = mapEntityTypeToEmergencyTypes(entityType);
                return alertRepositoryPort.findByOrganizationIdAndStatus(municipalityId, status)
                        .filter(a -> allowed.contains(a.getEmergencyType()))
                        .count();
            }
            return alertRepositoryPort.countByOrganizationIdAndStatus(municipalityId, status);
        }
        if (isSuperAdmin || entityType == null) {
            return alertRepositoryPort.countByStatus(status);
        }
        List<String> allowed = mapEntityTypeToEmergencyTypes(entityType);
        return alertRepositoryPort.findByStatus(status)
                .filter(a -> allowed.contains(a.getEmergencyType()))
                .count();
    }

    private Flux<Alert> addIncidentIds(Flux<Alert> alerts, String token) {
        return alerts.flatMap(alert -> incidentClientPort.findIncidentsByAlertId(alert.getId(), token)
                .next()
                .map(incidentId -> {
                    alert.assignIncidentId(incidentId);
                    return alert;
                })
                .defaultIfEmpty(alert)
                .onErrorResume(e -> {
                    log.warn("Could not retrieve incident for alert {}: {}",
                            AlertAuditService.redact(alert.getId()), e.getClass().getSimpleName());
                    return Mono.just(alert);
                }));
    }

    private List<String> mapEntityTypeToEmergencyTypes(String entityType) {
        if (entityType == null) {
            return Collections.emptyList();
        }
        return AlertConstants.ENTITY_EMERGENCY_TYPES.getOrDefault(
                entityType.toUpperCase(Locale.ROOT), Collections.emptyList());
    }
}
