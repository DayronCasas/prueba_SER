package pe.edu.vallegrande.vgmsalerts.application.usecase;

import org.springframework.stereotype.Service;
import pe.edu.vallegrande.vgmsalerts.application.mapper.AlertApplicationMapper;
import pe.edu.vallegrande.vgmsalerts.domain.model.Alert;
import pe.edu.vallegrande.vgmsalerts.domain.model.Evidence;
import pe.edu.vallegrande.vgmsalerts.domain.port.in.AlertUseCase;
import pe.edu.vallegrande.vgmsalerts.domain.port.out.AlertRepositoryPort;
import pe.edu.vallegrande.vgmsalerts.domain.port.out.AuditLogRepositoryPort;
import pe.edu.vallegrande.vgmsalerts.domain.port.out.IncidentClientPort;
import pe.edu.vallegrande.vgmsalerts.domain.vo.AlertConstants;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.util.List;

/**
 * Fachada de casos de uso de alertas.
 * Delega comandos en {@link AlertCommandService}, auditoría en {@link AlertAuditService} y consultas en {@link AlertQueryService}.
 */
@Service
public class AlertService implements AlertUseCase {

    private final AlertCommandService commandService;
    private final AlertAuditService auditService;
    private final AlertQueryService queryService;

    public AlertService(AlertRepositoryPort alertRepositoryPort,
                        IncidentClientPort incidentClientPort,
                        AuditLogRepositoryPort auditLogRepositoryPort) {
        AlertApplicationMapper mapper = new AlertApplicationMapper();
        AlertIncidentSyncService incidentSyncService = new AlertIncidentSyncService(alertRepositoryPort, incidentClientPort);
        this.commandService = new AlertCommandService(alertRepositoryPort, incidentSyncService);
        this.auditService = new AlertAuditService(auditLogRepositoryPort, mapper);
        this.queryService = new AlertQueryService(alertRepositoryPort, incidentClientPort, mapper);
    }

    @Override
    public Mono<Alert> createAlert(Alert alert, String token) {
        String actorId = alert != null ? alert.getReporterUserId() : null;
        String orgId = alert != null ? alert.getOrganizationId() : null;
        String resourceId = alert != null ? alert.getId() : null;
        return withAudit(commandService.createAlert(alert, token),
                actorId, orgId, AlertConstants.ACTION_ALERT_CREATED, resourceId, "Alert created successfully");
    }

    @Override
    public Mono<Alert> getAlertById(String id, String tokenUserId, String organizationId, List<String> roles) {
        return queryService.getAlertById(id, tokenUserId, organizationId, roles);
    }

    @Override
    public Mono<String> getAlertReporterUserId(String id, String organizationId) {
        return queryService.getAlertReporterUserId(id, organizationId);
    }

    @Override
    public Mono<Alert> updateAlert(String id, Alert alert, String tokenUserId, String organizationId, List<String> roles) {
        return withAudit(commandService.updateAlert(id, alert, tokenUserId, organizationId, roles),
                tokenUserId, organizationId, AlertConstants.ACTION_ALERT_UPDATED, id, "Alert updated successfully");
    }

    @Override
    public Mono<Void> deleteAlert(String id, String actorId, String organizationId, List<String> roles) {
        return commandService.deleteAlert(id, actorId, organizationId, roles)
                .then(auditService.recordAudit(actorId, organizationId, AlertConstants.ACTION_ALERT_DELETED,
                        id, AlertConstants.AUDIT_SUCCESS, "Alert deleted successfully"))
                .then()
                .onErrorResume(error -> auditService.propagateAfterFailureAudit(
                        actorId, organizationId, AlertConstants.ACTION_ALERT_DELETED, id, error));
    }

    @Override
    public Flux<Alert> getAlertsByUser(String reporterUserId, String tokenUserId, String organizationId, List<String> roles, String token) {
        return queryService.getAlertsByUser(reporterUserId, tokenUserId, organizationId, roles, token);
    }

    @Override
    public Flux<Alert> getAlerts(String uid, String entityType, String municipalityId, List<String> roles, String token) {
        return queryService.getAlerts(uid, entityType, municipalityId, roles, token);
    }

    @Override
    public Flux<Alert> getAlertsByEntityType(String entityType, String organizationId, List<String> roles, String token) {
        return queryService.getAlertsByEntityType(entityType, organizationId, roles, token);
    }

    @Override
    public Flux<Alert> getAlertsByType(String emergencyType, String uid, String entityType, String municipalityId, List<String> roles) {
        return queryService.getAlertsByType(emergencyType, uid, entityType, municipalityId, roles);
    }

    @Override
    public Flux<Alert> getAlertsByType(String emergencyType, String uid, String entityType, List<String> roles) {
        return queryService.getAlertsByType(emergencyType, uid, entityType, null, roles);
    }

    @Override
    public Flux<Alert> getAlertsByStatus(String status, String uid, String entityType, String municipalityId, List<String> roles) {
        return queryService.getAlertsByStatus(status, uid, entityType, municipalityId, roles);
    }

    @Override
    public Flux<Alert> getAlertsByStatus(String status, String uid, String entityType, List<String> roles) {
        return queryService.getAlertsByStatus(status, uid, entityType, null, roles);
    }

    @Override
    public Flux<Alert> getAlertsByPriority(String priority, String entityType, String municipalityId, List<String> roles) {
        return queryService.getAlertsByPriority(priority, entityType, municipalityId, roles);
    }

    @Override
    public Flux<Alert> getAlertsByPriority(String priority, String entityType, List<String> roles) {
        return queryService.getAlertsByPriority(priority, entityType, null, roles);
    }

    @Override
    public Mono<Long> countAlertsByStatus(String status, String entityType, String municipalityId, List<String> roles) {
        return queryService.countAlertsByStatus(status, entityType, municipalityId, roles);
    }

    @Override
    public Mono<Long> countAlertsByStatus(String status, String entityType, List<String> roles) {
        return queryService.countAlertsByStatus(status, entityType, null, roles);
    }

    @Override
    public Mono<Alert> cancelAlert(String alertId, String tokenUserId, String organizationId) {
        return withAudit(commandService.cancelAlert(alertId, tokenUserId, organizationId),
                tokenUserId, organizationId, AlertConstants.ACTION_ALERT_CANCELLED, alertId, "Alert cancelled by issuer");
    }

    @Override
    public Mono<Alert> addEvidence(String alertId, String tokenUserId, String organizationId, List<Evidence> newEvidences, String token) {
        return withAudit(commandService.addEvidence(alertId, tokenUserId, organizationId, newEvidences, token),
                tokenUserId, organizationId, AlertConstants.ACTION_ALERT_EVIDENCE_ADDED, alertId, "Evidence added successfully");
    }

    private Mono<Alert> withAudit(Mono<Alert> actionFlow, String fallbackActorId, String fallbackOrgId,
                                  String action, String fallbackResourceId, String successMessage) {
        return actionFlow
                .flatMap(saved -> auditService.recordAudit(
                                fallbackActorId != null ? fallbackActorId : saved.getReporterUserId(),
                                saved.getOrganizationId() != null ? saved.getOrganizationId() : fallbackOrgId,
                                action, saved.getId(), AlertConstants.AUDIT_SUCCESS, successMessage)
                        .thenReturn(saved))
                .onErrorResume(error -> auditService.propagateAfterFailureAudit(
                        fallbackActorId, fallbackOrgId, action, fallbackResourceId, error));
    }
}
