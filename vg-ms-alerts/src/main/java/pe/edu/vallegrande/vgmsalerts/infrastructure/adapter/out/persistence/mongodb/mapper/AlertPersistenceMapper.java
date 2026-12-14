package pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.out.persistence.mongodb.mapper;

import org.springframework.stereotype.Component;
import pe.edu.vallegrande.vgmsalerts.domain.model.Alert;
import pe.edu.vallegrande.vgmsalerts.domain.model.Evidence;
import pe.edu.vallegrande.vgmsalerts.domain.model.Location;
import pe.edu.vallegrande.vgmsalerts.domain.vo.Status;
import pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.out.persistence.mongodb.document.AlertDocument;
import pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.out.persistence.mongodb.document.EvidenceDocument;
import pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.out.persistence.mongodb.document.LocationDocument;

import java.util.List;
import java.util.stream.Collectors;

/**
 * STD-863: Mapper que convierte entre modelos de dominio y tipos de persistencia propios.
 * Ningún modelo de dominio (Location, Evidence) cruza la frontera de persistencia directamente.
 */
@Component
public class AlertPersistenceMapper {

    public AlertDocument toDocument(Alert domain) {
        if (domain == null) {
            return null;
        }
        AlertDocument document = new AlertDocument();
        document.setId(domain.getId());
        document.setReporterUserId(domain.getReporterUserId());
        document.setOrganizationId(domain.getOrganizationId());
        document.setMunicipalityId(domain.getMunicipalityId());
        document.setUbigeo(domain.getUbigeo());
        document.setCode(domain.getCode());
        document.setEmergencyType(domain.getEmergencyType());
        document.setLocation(toLocationDocument(domain.getLocation()));
        document.setEvidence(toEvidenceDocuments(domain.getEvidence()));
        document.setAlertStatus(domain.getStatus());
        document.setPriority(domain.getPriority());
        document.setAlertCreatedAt(domain.getCreatedAt());
        document.setAlertUpdatedAt(domain.getUpdatedAt());
        document.setIncidentId(domain.getIncidentId());
        document.setIdempotencyKey(domain.getIdempotencyKey());
        document.setVersion(domain.getVersion());
        document.setStatus(domain.getRecordStatus() != null ? domain.getRecordStatus() : Status.ACTIVE);
        return document;
    }

    public Alert toDomain(AlertDocument document) {
        if (document == null) {
            return null;
        }
        return Alert.rehydrate(
                document.getId(),
                document.getReporterUserId(),
                document.getOrganizationId(),
                document.getMunicipalityId(),
                document.getUbigeo(),
                document.getCode(),
                document.getEmergencyType(),
                toDomainLocation(document.getLocation()),
                toDomainEvidences(document.getEvidence()),
                document.getAlertStatus(),
                document.getPriority(),
                document.getAlertCreatedAt(),
                document.getAlertUpdatedAt(),
                document.getIncidentId(),
                document.getIdempotencyKey(),
                document.getVersion(),
                document.getStatus()
        );
    }

    // ── Location ────────────────────────────────────────────────────────────────

    private LocationDocument toLocationDocument(Location domain) {
        if (domain == null) return null;
        return new LocationDocument(
                domain.getLatitude(),
                domain.getLongitude(),
                domain.getAddress(),
                domain.getReference()
        );
    }

    private Location toDomainLocation(LocationDocument doc) {
        if (doc == null) return null;
        return Location.rehydrate(
                doc.getLatitude(),
                doc.getLongitude(),
                doc.getAddress(),
                doc.getReference()
        );
    }

    // ── Evidence ────────────────────────────────────────────────────────────────

    private List<EvidenceDocument> toEvidenceDocuments(List<Evidence> evidences) {
        if (evidences == null) return null;
        return evidences.stream()
                .map(this::toEvidenceDocument)
                .collect(Collectors.toList());
    }

    private EvidenceDocument toEvidenceDocument(Evidence domain) {
        if (domain == null) return null;
        return new EvidenceDocument(
                domain.getType(),
                domain.getContent(),
                domain.getUrl(),
                domain.getPublicId(),
                domain.getDescription(),
                domain.getSourceAlertId(),
                domain.getCreatedAt()
        );
    }

    private List<Evidence> toDomainEvidences(List<EvidenceDocument> docs) {
        if (docs == null) return null;
        return docs.stream()
                .map(this::toDomainEvidence)
                .collect(Collectors.toList());
    }

    private Evidence toDomainEvidence(EvidenceDocument doc) {
        if (doc == null) return null;
        return Evidence.builder()
                .type(doc.getType())
                .content(doc.getContent())
                .url(doc.getUrl())
                .publicId(doc.getPublicId())
                .description(doc.getDescription())
                .sourceAlertId(doc.getSourceAlertId())
                .createdAt(doc.getCreatedAt())
                .build();
    }
}
