package pe.edu.vallegrande.vgmsalerts.application.usecase;

import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DuplicateKeyException;
import pe.edu.vallegrande.vgmsalerts.domain.exception.AuthenticationException;
import pe.edu.vallegrande.vgmsalerts.domain.exception.ResourceNotFoundException;
import pe.edu.vallegrande.vgmsalerts.domain.exception.UnauthorizedException;
import pe.edu.vallegrande.vgmsalerts.domain.exception.ValidationException;
import pe.edu.vallegrande.vgmsalerts.domain.model.Alert;
import pe.edu.vallegrande.vgmsalerts.domain.model.Evidence;
import pe.edu.vallegrande.vgmsalerts.domain.port.out.AlertRepositoryPort;
import pe.edu.vallegrande.vgmsalerts.domain.vo.AlertConstants;
import reactor.core.publisher.Mono;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.UUID;

/**
 * Servicio enfocado en comandos de escritura sobre alertas (creación, actualización, cancelación, evidencias y borrado).
 */
@Slf4j
class AlertCommandService {

    private static final String MSG_IDENTITY_REQUIRED = "Identidad requerida";
    private static final String MSG_TOKEN_REQUIRED = "Token de autenticación requerido";
    private static final String MSG_ORG_REQUIRED = "Organización requerida";
    private static final String MSG_ALERT_NOT_FOUND = "Alerta no encontrada";

    private final AlertRepositoryPort alertRepositoryPort;
    private final AlertIncidentSyncService incidentSyncService;

    AlertCommandService(AlertRepositoryPort alertRepositoryPort, AlertIncidentSyncService incidentSyncService) {
        this.alertRepositoryPort = Objects.requireNonNull(alertRepositoryPort, "alertRepositoryPort is required");
        this.incidentSyncService = Objects.requireNonNull(incidentSyncService, "incidentSyncService is required");
    }

    Mono<Alert> createAlert(Alert alert, String token) {
        return validateCreatePreconditions(alert, token)
                .then(Mono.defer(() -> {
                    log.info("Creating new alert for user: {}", AlertAuditService.redact(alert.getReporterUserId()));
                    prepareNewAlert(alert);
                    return persistOrRecoverIdempotent(alert, token);
                }))
                .doOnSuccess(res -> {
                    if (res != null) {
                        log.info("Alert created with ID: {} linked to incident: {}",
                                AlertAuditService.redact(res.getId()), AlertAuditService.redact(res.getIncidentId()));
                    }
                });
    }

    private Mono<Void> validateCreatePreconditions(Alert alert, String token) {
        if (alert == null || alert.getReporterUserId() == null || alert.getReporterUserId().isBlank()) {
            return Mono.error(new AuthenticationException(MSG_IDENTITY_REQUIRED));
        }
        if (token == null || token.isBlank()) {
            return Mono.error(new AuthenticationException(MSG_TOKEN_REQUIRED));
        }
        try {
            alert.validateCreationInvariants();
        } catch (ValidationException ex) {
            return Mono.error(ex);
        }
        if (alert.getOrganizationId() == null || alert.getOrganizationId().isBlank()) {
            return Mono.error(new UnauthorizedException("Organización requerida para registrar una alerta"));
        }
        return Mono.empty();
    }

    private void prepareNewAlert(Alert alert) {
        String year = String.valueOf(LocalDateTime.now().getYear());
        String shortId = UUID.randomUUID().toString().substring(0, AlertConstants.SHORT_CODE_LENGTH).toUpperCase(Locale.ROOT);
        alert.initializeNewRecord(AlertConstants.CODE_PREFIX + year + "-" + shortId, resolveIdempotencyKey(alert), Instant.now());
    }

    private Mono<Alert> persistOrRecoverIdempotent(Alert alert, String token) {
        String tenantOrg = alert.getOrganizationId();
        String effectiveKey = alert.getIdempotencyKey();
        Mono<Alert> lookupMono = alertRepositoryPort.findByOrganizationIdAndIdempotencyKey(tenantOrg, effectiveKey);
        return (lookupMono != null ? lookupMono : Mono.<Alert>empty())
                .flatMap(existing -> {
                    log.info("Idempotent request detected for key {}. Returning existing alert {}",
                            AlertAuditService.redact(effectiveKey), AlertAuditService.redact(existing.getId()));
                    return incidentSyncService.linkIncident(existing, token);
                })
                .switchIfEmpty(Mono.defer(() -> alertRepositoryPort.save(alert)
                        .onErrorResume(DuplicateKeyException.class, ex -> recoverConcurrentAlert(tenantOrg, effectiveKey, ex))
                        .flatMap(saved -> incidentSyncService.linkIncident(saved, token))));
    }

    private Mono<Alert> recoverConcurrentAlert(String orgId, String effectiveKey, DuplicateKeyException ex) {
        log.warn("Concurrent insert collision for idempotency key {}. Recovering existing alert.",
                AlertAuditService.redact(effectiveKey));
        Mono<Alert> recovered = (orgId != null && !orgId.isBlank())
                ? alertRepositoryPort.findByOrganizationIdAndIdempotencyKey(orgId, effectiveKey)
                : Mono.empty();
        return (recovered != null ? recovered : Mono.<Alert>empty()).switchIfEmpty(Mono.error(ex));
    }

    private String resolveIdempotencyKey(Alert alert) {
        if (alert.getIdempotencyKey() != null && !alert.getIdempotencyKey().isBlank()) {
            return alert.getIdempotencyKey().trim();
        }
        long timeBucket = Instant.now().getEpochSecond() / AlertConstants.IDEMPOTENCY_WINDOW_SECONDS;
        String latStr = alert.getLocation() != null && alert.getLocation().getLatitude() != null
                ? String.format(Locale.ROOT, "%.4f", alert.getLocation().getLatitude()) : "0";
        String lonStr = alert.getLocation() != null && alert.getLocation().getLongitude() != null
                ? String.format(Locale.ROOT, "%.4f", alert.getLocation().getLongitude()) : "0";
        return "AUTO:" + alert.getReporterUserId() + ":" + alert.getEmergencyType() + ":" + latStr + ":" + lonStr + ":" + timeBucket;
    }

    Mono<Alert> updateAlert(String id, Alert alert, String tokenUserId, String organizationId, List<String> roles) {
        log.info("Updating alert ID: {}", AlertAuditService.redact(id));
        boolean isAdmin = roles != null && roles.contains(AlertConstants.ROLE_SUPER_ADMIN);
        boolean hasOrg = organizationId != null && !organizationId.isBlank();
        if (!hasOrg && !isAdmin) {
            return Mono.error(new UnauthorizedException(MSG_ORG_REQUIRED));
        }
        if (tokenUserId == null || tokenUserId.isBlank()) {
            return Mono.error(new AuthenticationException(MSG_IDENTITY_REQUIRED));
        }
        Mono<Alert> findMono = hasOrg
                ? alertRepositoryPort.findByIdAndOrganizationId(id, organizationId)
                : alertRepositoryPort.findById(id);
        return findMono
                .switchIfEmpty(Mono.error(new ResourceNotFoundException(MSG_ALERT_NOT_FOUND)))
                .flatMap(existing -> applyUpdateIfAuthorized(existing, alert, organizationId, hasOrg, isAdmin, roles));
    }

    private Mono<Alert> applyUpdateIfAuthorized(Alert existing, Alert changes, String organizationId,
                                                boolean hasOrg, boolean isAdmin, List<String> roles) {
        boolean isOperator = roles != null && roles.stream().anyMatch(AlertConstants.MUTATION_OPERATOR_ROLES::contains);
        boolean isSameOrg = hasOrg && organizationId.equals(existing.getOrganizationId());
        if (hasOrg && !isSameOrg && !isAdmin) {
            return Mono.error(new ResourceNotFoundException(MSG_ALERT_NOT_FOUND));
        }
        if (!isAdmin && !(isSameOrg && isOperator)) {
            return Mono.error(new UnauthorizedException("No autorizado para modificar esta alerta"));
        }
        existing.applyUpdate(changes, Instant.now());
        return alertRepositoryPort.save(existing);
    }

    Mono<Void> deleteAlert(String id, String actorId, String organizationId, List<String> roles) {
        if (actorId == null || actorId.isBlank() || roles == null || !roles.contains(AlertConstants.ROLE_SUPER_ADMIN)) {
            return Mono.error(new UnauthorizedException("No autorizado"));
        }
        if (organizationId == null || organizationId.isBlank()) {
            return Mono.error(new UnauthorizedException(MSG_ORG_REQUIRED));
        }
        return alertRepositoryPort.findByIdAndOrganizationId(id, organizationId)
                .switchIfEmpty(Mono.error(new ResourceNotFoundException(MSG_ALERT_NOT_FOUND)))
                .flatMap(alert -> alertRepositoryPort.deleteByIdAndOrganizationId(id, organizationId));
    }

    Mono<Alert> cancelAlert(String alertId, String tokenUserId, String organizationId) {
        log.info("User {} attempting to cancel alert {}", AlertAuditService.redact(tokenUserId), AlertAuditService.redact(alertId));
        if (tokenUserId == null || tokenUserId.isBlank()) {
            return Mono.error(new AuthenticationException(MSG_IDENTITY_REQUIRED));
        }
        if (organizationId == null || organizationId.isBlank()) {
            return Mono.error(new UnauthorizedException(MSG_ORG_REQUIRED));
        }
        return alertRepositoryPort.findByIdAndOrganizationId(alertId, organizationId)
                .switchIfEmpty(Mono.error(new ResourceNotFoundException(MSG_ALERT_NOT_FOUND)))
                .flatMap(alert -> cancelIfOwner(alert, tokenUserId));
    }

    private Mono<Alert> cancelIfOwner(Alert alert, String tokenUserId) {
        if (alert.getReporterUserId() == null || !alert.getReporterUserId().equals(tokenUserId)) {
            return Mono.error(new ResourceNotFoundException(MSG_ALERT_NOT_FOUND));
        }
        alert.cancel();
        return alertRepositoryPort.save(alert);
    }

    Mono<Alert> addEvidence(String alertId, String tokenUserId, String organizationId, List<Evidence> newEvidences, String token) {
        log.info("User {} attempting to add evidence to alert {}", AlertAuditService.redact(tokenUserId), AlertAuditService.redact(alertId));
        if (token == null || token.isBlank()) {
            return Mono.error(new AuthenticationException(MSG_TOKEN_REQUIRED));
        }
        if (tokenUserId == null || tokenUserId.isBlank()) {
            return Mono.error(new AuthenticationException(MSG_IDENTITY_REQUIRED));
        }
        if (organizationId == null || organizationId.isBlank()) {
            return Mono.error(new UnauthorizedException(MSG_ORG_REQUIRED));
        }
        return alertRepositoryPort.findByIdAndOrganizationId(alertId, organizationId)
                .switchIfEmpty(Mono.error(new ResourceNotFoundException(MSG_ALERT_NOT_FOUND)))
                .flatMap(alert -> appendEvidenceIfOwner(alert, tokenUserId, newEvidences))
                .flatMap(saved -> incidentSyncService.notifyLateEvidence(saved, newEvidences, token))
                .doOnSuccess(a -> log.info("Evidence successfully added to alert {}", AlertAuditService.redact(alertId)))
                .doOnError(e -> log.error("Error adding evidence error={}", e.getClass().getSimpleName()));
    }

    private Mono<Alert> appendEvidenceIfOwner(Alert alert, String tokenUserId, List<Evidence> newEvidences) {
        if (alert.getReporterUserId() == null || !alert.getReporterUserId().equals(tokenUserId)) {
            return Mono.error(new ResourceNotFoundException(MSG_ALERT_NOT_FOUND));
        }
        if (!alert.addEvidence(newEvidences)) {
            log.info("Idempotent addEvidence: all evidence items already present for alert {}",
                    AlertAuditService.redact(alert.getId()));
            return Mono.just(alert);
        }
        alert.touchUpdatedAt(Instant.now());
        return alertRepositoryPort.save(alert);
    }
}
