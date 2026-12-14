package pe.edu.vallegrande.vgmsalerts.application.mapper;

import org.springframework.stereotype.Component;
import pe.edu.vallegrande.vgmsalerts.application.dto.request.FilterAlertsRequest;
import pe.edu.vallegrande.vgmsalerts.application.dto.response.AlertAuditSummaryResponse;
import pe.edu.vallegrande.vgmsalerts.domain.model.Alert;
import pe.edu.vallegrande.vgmsalerts.domain.model.AuditLog;
import pe.edu.vallegrande.vgmsalerts.domain.vo.AlertConstants;

import java.time.Instant;
import java.util.List;
import java.util.Locale;

@Component
public class AlertApplicationMapper {

    public FilterAlertsRequest toFilterRequest(
            String userId,
            String entityType,
            String organizationId,
            List<String> roles,
            int limit,
            int defaultLimit) {
        String normalizedUserId = trimToNull(userId);
        String normalizedEntityType = trimToNull(entityType);
        String normalizedOrgId = trimToNull(organizationId);
        List<String> normalizedRoles = roles == null
                ? List.of()
                : roles.stream()
                        .map(AlertApplicationMapper::trimToNull)
                        .filter(r -> r != null)
                        .map(r -> r.toUpperCase(Locale.ROOT))
                        .distinct()
                        .toList();

        int safeDefault = (defaultLimit > 0 && defaultLimit <= AlertConstants.MAX_FILTER_LIMIT) ? defaultLimit : AlertConstants.DEFAULT_PAGE_SIZE;
        int effectiveLimit = (limit >= 1 && limit <= AlertConstants.MAX_FILTER_LIMIT) ? limit : safeDefault;

        boolean hasGlobalRole = normalizedRoles.stream().anyMatch(r ->
                AlertConstants.ROLE_PREFIX_SUPER_ADMIN.equals(r)
                        || AlertConstants.ROLE_SUPER_ADMIN.equals(r));
        boolean globalScope = hasGlobalRole && normalizedOrgId == null;

        return new FilterAlertsRequest(
                normalizedUserId,
                normalizedEntityType,
                normalizedOrgId,
                normalizedRoles,
                effectiveLimit,
                globalScope
        );
    }

    public AlertAuditSummaryResponse toAuditSummary(Alert alert, String action, String actorId) {
        return toAuditSummary(alert, action, actorId, AlertConstants.AUDIT_SUCCESS, null);
    }

    public AlertAuditSummaryResponse toAuditSummary(Alert alert, String action, String actorId, String result, String details) {
        if (alert == null) {
            return new AlertAuditSummaryResponse(null, actorId, null, action, AlertConstants.AUDIT_UNKNOWN_STATUS,
                    result != null ? result : AlertConstants.AUDIT_SUCCESS, details, Instant.now());
        }
        return new AlertAuditSummaryResponse(
                alert.getId(),
                actorId != null ? actorId : alert.getReporterUserId(),
                alert.getOrganizationId(),
                action != null ? action : AlertConstants.DEFAULT_AUDIT_OPERATION,
                alert.getStatus() != null ? alert.getStatus() : AlertConstants.AUDIT_UNKNOWN_STATUS,
                result != null ? result : AlertConstants.AUDIT_SUCCESS,
                details,
                Instant.now()
        );
    }

    public AlertAuditSummaryResponse toAuditSummary(AuditLog log) {
        if (log == null) return null;
        return new AlertAuditSummaryResponse(
                log.getResourceId(),
                log.getActorId(),
                log.getOrganizationId(),
                log.getAction(),
                AlertConstants.AUDIT_COMPLETED_STATUS,
                log.getResult(),
                log.getDetails(),
                log.getTimestamp()
        );
    }

    public AuditLog toAuditLog(String actorId, String organizationId, String action, String resourceId, String result, String details) {
        return AuditLog.builder()
                .actorId(actorId != null && !actorId.isBlank() ? actorId.trim() : AlertConstants.DEFAULT_AUDIT_ACTOR)
                .organizationId(trimToNull(organizationId))
                .action(action != null && !action.isBlank() ? action.trim() : AlertConstants.DEFAULT_AUDIT_ACTION)
                .resourceId(trimToNull(resourceId))
                .result(result != null && !result.isBlank() ? result.trim().toUpperCase(Locale.ROOT) : AlertConstants.AUDIT_SUCCESS)
                .details(details)
                .timestamp(Instant.now())
                .build();
    }

    private static String trimToNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}
