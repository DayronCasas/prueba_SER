package pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.out.client.incident.mapper;

import org.springframework.stereotype.Component;
import pe.edu.vallegrande.vgmsalerts.domain.model.Alert;
import pe.edu.vallegrande.vgmsalerts.domain.model.Evidence;
import pe.edu.vallegrande.vgmsalerts.domain.model.Location;
import pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.out.client.incident.dto.IncidentEvidenceDto;
import pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.out.client.incident.dto.IncidentLocationDto;
import pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.out.client.incident.dto.ProcessAlertRequestDto;

import java.util.Collections;
import java.util.List;

@Component
public class IncidentClientMapper {

    public ProcessAlertRequestDto toIncidentPayload(Alert alert) {
        if (alert == null) return null;
        return ProcessAlertRequestDto.builder()
                .id(alert.getId())
                .reporterUserId(alert.getReporterUserId())
                .emergencyType(alert.getEmergencyType())
                .location(toLocationDto(alert.getLocation()))
                .priority(alert.getPriority())
                .code(alert.getCode())
                .organizationId(alert.getOrganizationId())
                .evidence(toEvidenceDtoList(alert.getEvidence()))
                .build();
    }

    public IncidentLocationDto toLocationDto(Location location) {
        if (location == null) return null;
        Double lat = location.getLatitude() != null ? location.getLatitude() : location.getLat();
        Double lng = location.getLongitude() != null ? location.getLongitude() : location.getLng();
        return IncidentLocationDto.builder()
                .lat(lat)
                .lng(lng)
                .latitude(lat)
                .longitude(lng)
                .address(location.getAddress())
                .reference(location.getReference())
                .build();
    }

    public IncidentEvidenceDto toEvidenceDto(Evidence evidence) {
        if (evidence == null) return null;
        return IncidentEvidenceDto.builder()
                .type(evidence.getType())
                .content(evidence.getContent())
                .url(evidence.getUrl())
                .publicId(evidence.getPublicId())
                .description(evidence.getDescription())
                .sourceAlertId(evidence.getSourceAlertId())
                .createdAt(evidence.getCreatedAt())
                .build();
    }

    public List<IncidentEvidenceDto> toEvidenceDtoList(List<Evidence> evidences) {
        if (evidences == null) return Collections.emptyList();
        return evidences.stream().map(this::toEvidenceDto).toList();
    }
}

