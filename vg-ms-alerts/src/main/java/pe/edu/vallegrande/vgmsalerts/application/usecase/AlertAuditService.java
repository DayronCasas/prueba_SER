package pe.edu.vallegrande.vgmsalerts.application.usecase;

import lombok.extern.slf4j.Slf4j;
import pe.edu.vallegrande.vgmsalerts.application.dto.response.AlertAuditSummaryResponse;
import pe.edu.vallegrande.vgmsalerts.application.mapper.AlertApplicationMapper;
import pe.edu.vallegrande.vgmsalerts.domain.exception.AuditFailureException;
import pe.edu.vallegrande.vgmsalerts.domain.model.AuditLog;
import pe.edu.vallegrande.vgmsalerts.domain.port.out.AuditLogRepositoryPort;
import pe.edu.vallegrande.vgmsalerts.domain.vo.AlertConstants;
import reactor.core.publisher.Mono;

/**
 * Servicio de aplicación encargado del registro de auditoría y enmascaramiento de trazas.
 */
@Slf4j
public class AlertAuditService {

    private final AuditLogRepositoryPort auditLogRepositoryPort;
    private final AlertApplicationMapper applicationMapper;

    public AlertAuditService(AuditLogRepositoryPort auditLogRepositoryPort, AlertApplicationMapper applicationMapper) {
        this.auditLogRepositoryPort = java.util.Objects.requireNonNull(auditLogRepositoryPort, "auditLogRepositoryPort is required");
        this.applicationMapper = applicationMapper != null ? applicationMapper : new AlertApplicationMapper();
    }

    public Mono<AlertAuditSummaryResponse> recordAudit(
            String actorId, String organizationId, String action, String resourceId, String result, String details) {
        String safeDetails = sanitizeAuditDetails(details);
        AuditLog auditLog = applicationMapper.toAuditLog(actorId, organizationId, action, resourceId, result, safeDetails);
        return auditLogRepositoryPort.record(auditLog)
                .onErrorMap(error -> {
                    log.error("AUDIT_PERSISTENCE_FAILURE: actor={} org={} action={} resource={} result={} error={}",
                            redact(actorId), redact(organizationId), action, redact(resourceId), result,
                            error.getClass().getSimpleName());
                    return new AuditFailureException("No se pudo registrar la auditoría", error);
                })
                .map(applicationMapper::toAuditSummary)
                .defaultIfEmpty(applicationMapper.toAuditSummary(auditLog))
                .doOnSuccess(summary -> {
                    if (summary != null) {
                        log.info("AUDIT event: action={} alertId={} actorId={} orgId={} result={}",
                                summary.action(), redact(summary.alertId()), redact(summary.actorId()),
                                redact(summary.organizationId()), summary.result());
                    }
                });
    }

    public <T> Mono<T> propagateAfterFailureAudit(
            String actorId, String organizationId, String action, String resourceId, Throwable originalError) {
        String details = action + " failed: " + originalError.getClass().getSimpleName();
        return recordAudit(actorId, organizationId, action, resourceId, AlertConstants.AUDIT_FAILED, details)
                .onErrorResume(auditError -> {
                    log.error("Audit failure during error path; preserving original error={}",
                            originalError.getClass().getSimpleName());
                    return Mono.error(originalError);
                })
                .then(Mono.error(originalError));
    }

    static String sanitizeAuditDetails(String details) {
        if (details == null || details.isBlank()) {
            return "N/A";
        }
        return details.replaceAll("\\w+(Exception|Error|Document|Repository|Adapter|Service)\\b", "[error interno]")
                .replaceAll("\\b[0-9a-fA-F]{24}\\b", "[id]");
    }

    static String redact(String value) {
        if (value == null || value.isBlank()) {
            return "-";
        }
        return value.length() <= 4 ? "***" : value.substring(0, 3) + "***" + value.substring(value.length() - 2);
    }
}
