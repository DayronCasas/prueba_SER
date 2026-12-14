package pe.edu.vallegrande.vgmsalerts.application.dto.response;

import pe.edu.vallegrande.vgmsalerts.domain.vo.AlertConstants;

import java.time.Instant;

public record AlertAuditSummaryResponse(
        String alertId,
        String actorId,
        String organizationId,
        String action,
        String status,
        String result,
        String details,
        Instant timestamp
) {
    public AlertAuditSummaryResponse(String alertId, String actorId, String organizationId, String action, String status, Instant timestamp) {
        this(alertId, actorId, organizationId, action, status, AlertConstants.AUDIT_SUCCESS, null, timestamp);
    }
}
