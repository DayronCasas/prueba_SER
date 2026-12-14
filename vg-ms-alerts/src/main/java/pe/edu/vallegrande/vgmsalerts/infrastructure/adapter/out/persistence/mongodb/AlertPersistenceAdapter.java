package pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.out.persistence.mongodb;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import pe.edu.vallegrande.vgmsalerts.domain.exception.ConflictException;
import pe.edu.vallegrande.vgmsalerts.domain.exception.ValidationException;
import pe.edu.vallegrande.vgmsalerts.domain.model.Alert;
import pe.edu.vallegrande.vgmsalerts.domain.model.Evidence;
import pe.edu.vallegrande.vgmsalerts.domain.port.out.AlertRepositoryPort;
import pe.edu.vallegrande.vgmsalerts.domain.vo.Status;
import pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.out.persistence.mongodb.document.AlertDocument;
import pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.out.persistence.mongodb.mapper.AlertPersistenceMapper;
import pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.out.persistence.mongodb.repository.AlertRepository;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.util.List;
import java.util.Objects;

/**
 * Adaptador de persistencia MongoDB para {@code alerts}.
 * Garantiza integridad referencial de {@code evidencias.alerta_origen_id} dentro del tenant
 * al escribir y aplica política restrictiva al eliminar alertas referenciadas.
 */
@Component
@RequiredArgsConstructor
public class AlertPersistenceAdapter implements AlertRepositoryPort {

    private final AlertRepository alertRepository;
    private final AlertPersistenceMapper alertPersistenceMapper;

    @Override
    public Mono<Alert> save(Alert alert) {
        return validateEvidenceSourceAlertReferences(alert)
                .then(Mono.defer(() -> alertRepository.save(alertPersistenceMapper.toDocument(alert))
                        .map(alertPersistenceMapper::toDomain)));
    }

    @Override
    public Mono<Alert> findById(String id) {
        return alertRepository.findById(id)
                .map(alertPersistenceMapper::toDomain);
    }

    @Override
    public Mono<Alert> findByIdAndOrganizationId(String id, String organizationId) {
        return alertRepository.findByIdAndOrganizationId(id, organizationId).map(alertPersistenceMapper::toDomain);
    }

    @Override
    public Flux<Alert> findAll() {
        return alertRepository.findAll()
                .map(alertPersistenceMapper::toDomain);
    }

    @Override
    public Mono<Void> deleteByIdAndOrganizationId(String id, String organizationId) {
        if (id == null || id.isBlank() || organizationId == null || organizationId.isBlank()) {
            return alertRepository.deleteByIdAndOrganizationId(id, organizationId);
        }
        Mono<Boolean> referenced = alertRepository.existsActiveReferenceBySourceAlertId(organizationId, id, id);
        Mono<Boolean> safeReferenced = referenced != null ? referenced : Mono.just(false);
        return safeReferenced.flatMap(hasReferences -> Boolean.TRUE.equals(hasReferences)
                ? Mono.error(new ConflictException("No se puede eliminar la alerta porque existen evidencias que la referencian"))
                : Mono.defer(() -> {
                    Mono<Void> deleteMono = alertRepository.deleteByIdAndOrganizationId(id, organizationId);
                    return deleteMono != null ? deleteMono : Mono.empty();
                }));
    }

    private Mono<Void> validateEvidenceSourceAlertReferences(Alert alert) {
        if (alert == null || alert.getEvidence() == null || alert.getEvidence().isEmpty()) {
            return Mono.empty();
        }
        List<String> externalSourceAlertIds = alert.getEvidence().stream()
                .filter(Objects::nonNull)
                .map(Evidence::getSourceAlertId)
                .filter(refId -> refId != null && !refId.isBlank())
                .map(String::trim)
                .filter(refId -> !refId.equals(alert.getId()))
                .distinct()
                .toList();
        if (externalSourceAlertIds.isEmpty()) {
            return Mono.empty();
        }
        String organizationId = alert.getOrganizationId();
        if (organizationId == null || organizationId.isBlank()) {
            return Mono.error(new ValidationException("La organización es obligatoria para validar la alerta de origen"));
        }
        return Flux.fromIterable(externalSourceAlertIds)
                .concatMap(sourceAlertId -> {
                    Mono<AlertDocument> lookup = alertRepository.findByIdAndOrganizationId(sourceAlertId, organizationId);
                    return (lookup != null ? lookup : Mono.<AlertDocument>empty())
                            .switchIfEmpty(Mono.error(new ValidationException(
                                    "La alerta de origen referenciada en evidencia no existe en la organización")))
                            .flatMap(sourceDoc -> Status.DELETED.equals(sourceDoc.getStatus())
                                    ? Mono.error(new ValidationException(
                                            "La alerta de origen referenciada en evidencia está eliminada"))
                                    : Mono.empty());
                })
                .then();
    }

    @Override
    public Flux<Alert> findByReporterUserId(String reporterUserId) {
        return alertRepository.findByReporterUserId(reporterUserId)
                .map(alertPersistenceMapper::toDomain);
    }

    @Override
    public Flux<Alert> findByOrganizationIdAndReporterUserId(String organizationId, String reporterUserId) {
        return alertRepository.findByOrganizationIdAndReporterUserId(organizationId, reporterUserId)
                .map(alertPersistenceMapper::toDomain);
    }

    @Override
    public Flux<Alert> findByEmergencyType(String emergencyType) {
        return alertRepository.findByEmergencyType(emergencyType)
                .map(alertPersistenceMapper::toDomain);
    }

    @Override
    public Flux<Alert> findByOrganizationIdAndEmergencyType(String organizationId, String emergencyType) {
        return alertRepository.findByOrganizationIdAndEmergencyType(organizationId, emergencyType)
                .map(alertPersistenceMapper::toDomain);
    }

    @Override
    public Flux<Alert> findByStatus(String status) {
        return alertRepository.findByAlertStatus(status)
                .map(alertPersistenceMapper::toDomain);
    }

    @Override
    public Flux<Alert> findByPriority(String priority) {
        return alertRepository.findByPriority(priority)
                .map(alertPersistenceMapper::toDomain);
    }

    @Override
    public Flux<Alert> findByOrganizationIdAndPriority(String organizationId, String priority) {
        return alertRepository.findByOrganizationIdAndPriority(organizationId, priority)
                .map(alertPersistenceMapper::toDomain);
    }

    @Override
    public Mono<Long> countByStatus(String status) {
        return alertRepository.countByAlertStatus(status);
    }

    @Override
    public Mono<Long> countByOrganizationIdAndStatus(String organizationId, String status) {
        return alertRepository.countByOrganizationIdAndAlertStatus(organizationId, status);
    }

    @Override
    public Flux<Alert> findByOrganizationId(String organizationId) {
        return alertRepository.findByOrganizationId(organizationId)
                .map(alertPersistenceMapper::toDomain);
    }

    @Override
    public Flux<Alert> findByOrganizationIdAndStatus(String organizationId, String status) {
        return alertRepository.findByOrganizationIdAndAlertStatus(organizationId, status)
                .map(alertPersistenceMapper::toDomain);
    }

    @Override
    public Mono<Alert> findByOrganizationIdAndIdempotencyKey(String organizationId, String idempotencyKey) {
        return alertRepository.findByOrganizationIdAndIdempotencyKey(organizationId, idempotencyKey)
                .map(alertPersistenceMapper::toDomain);
    }
}

