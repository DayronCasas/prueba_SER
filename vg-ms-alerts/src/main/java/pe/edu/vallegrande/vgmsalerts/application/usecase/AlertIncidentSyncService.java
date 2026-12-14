package pe.edu.vallegrande.vgmsalerts.application.usecase;

import lombok.extern.slf4j.Slf4j;
import pe.edu.vallegrande.vgmsalerts.domain.exception.UnauthorizedException;
import pe.edu.vallegrande.vgmsalerts.domain.model.Alert;
import pe.edu.vallegrande.vgmsalerts.domain.model.Evidence;
import pe.edu.vallegrande.vgmsalerts.domain.port.out.AlertRepositoryPort;
import pe.edu.vallegrande.vgmsalerts.domain.port.out.IncidentClientPort;
import reactor.core.publisher.Mono;

import java.util.List;
import java.util.Objects;

/**
 * Servicio enfocado en sincronizar alertas y evidencias tardías con ms-incidentes.
 */
@Slf4j
class AlertIncidentSyncService {

    private final AlertRepositoryPort alertRepositoryPort;
    private final IncidentClientPort incidentClientPort;

    AlertIncidentSyncService(AlertRepositoryPort alertRepositoryPort, IncidentClientPort incidentClientPort) {
        this.alertRepositoryPort = Objects.requireNonNull(alertRepositoryPort, "alertRepositoryPort is required");
        this.incidentClientPort = incidentClientPort;
    }

    Mono<Alert> linkIncident(Alert alert, String token) {
        if (alert.getIncidentId() != null && !alert.getIncidentId().isBlank()) {
            return Mono.just(alert);
        }
        return incidentClientPort.processNewAlert(alert, token)
                .flatMap(linked -> applyLinkedIncident(alert, linked))
                .defaultIfEmpty(alert)
                .onErrorResume(error -> {
                    if (error instanceof UnauthorizedException) {
                        return Mono.error(error);
                    }
                    log.warn("Alert {} saved, but could not notify ms-incidentes error={}",
                            AlertAuditService.redact(alert.getId()), error.getClass().getSimpleName());
                    return Mono.just(alert);
                });
    }

    private Mono<Alert> applyLinkedIncident(Alert alert, IncidentClientPort.LinkedIncident linked) {
        boolean modified = alert.applyLinkedIncident(linked.id(), linked.municipalityId(), linked.ubigeo());
        return modified ? alertRepositoryPort.save(alert) : Mono.just(alert);
    }

    Mono<Alert> notifyLateEvidence(Alert savedAlert, List<Evidence> newEvidences, String token) {
        return incidentClientPort.registerLateEvidence(savedAlert.getId(), newEvidences, token)
                .thenReturn(savedAlert)
                .onErrorResume(e -> {
                    if (e instanceof UnauthorizedException) {
                        return Mono.error(e);
                    }
                    log.warn("Alert {} updated with evidence, but registerLateEvidence failed error={}",
                            AlertAuditService.redact(savedAlert.getId()), e.getClass().getSimpleName());
                    return Mono.just(savedAlert);
                });
    }
}
