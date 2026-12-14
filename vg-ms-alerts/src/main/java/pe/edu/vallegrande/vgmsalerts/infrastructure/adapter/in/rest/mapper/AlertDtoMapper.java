package pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.in.rest.mapper;

import org.springframework.stereotype.Component;
import pe.edu.vallegrande.vgmsalerts.domain.model.Alert;
import pe.edu.vallegrande.vgmsalerts.domain.model.Evidence;
import pe.edu.vallegrande.vgmsalerts.domain.model.Location;
import pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.in.rest.dto.request.CreateAlertRequest;
import pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.in.rest.dto.request.EvidenceRequest;
import pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.in.rest.dto.request.LocationRequest;
import pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.in.rest.dto.request.UpdateAlertRequest;
import pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.in.rest.dto.response.AlertResponse;
import pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.in.rest.dto.response.EvidenceResponse;
import pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.in.rest.dto.response.LocationResponse;

import java.util.Collections;
import java.util.List;

@Component
public class AlertDtoMapper {

    public Alert toDomain(CreateAlertRequest request) {
        if (request == null) {
            return null;
        }
        return Alert.builder()
                .reporterUserId(request.getReporterUserId())
                .emergencyType(request.getEmergencyType())
                .location(toDomain(request.getLocation()))
                .evidence(toDomainEvidences(request.getEvidence()))
                .status(request.getStatus())
                .priority(request.getPriority())
                .idempotencyKey(request.getIdempotencyKey())
                .build();
    }

    public Alert toDomain(CreateAlertRequest request, String reporterUserId, String organizationId) {
        Alert alert = toDomain(request);
        if (alert != null) {
            // OWASP API3 (Broken Object Property Level Authorization): no confiamos en el
            // reporter/tenant enviado en el JSON; los reemplazamos por el contexto autenticado.
            alert.assignTrustedContext(reporterUserId, organizationId);
        }
        return alert;
    }

    public Alert toDomain(UpdateAlertRequest request) {
        if (request == null) {
            return null;
        }
        return Alert.forUpdate(
                request.getEmergencyType(),
                toDomain(request.getLocation()),
                toDomainEvidences(request.getEvidence()),
                request.getStatus(),
                request.getPriority()
        );
    }

    public AlertResponse toResponse(Alert domain) {
        if (domain == null) {
            return null;
        }
        AlertResponse response = new AlertResponse();
        response.setId(domain.getId());
        response.setReporterUserId(domain.getReporterUserId());
        response.setOrganizationId(domain.getOrganizationId());
        response.setCode(domain.getCode());
        response.setEmergencyType(domain.getEmergencyType());
        response.setLocation(toResponse(domain.getLocation()));
        response.setEvidence(toResponseEvidences(domain.getEvidence()));
        response.setStatus(domain.getStatus());
        response.setPriority(domain.getPriority());
        response.setCreatedAt(domain.getCreatedAt());
        response.setUpdatedAt(domain.getUpdatedAt());
        response.setIncidentId(domain.getIncidentId());
        response.setMunicipalityId(domain.getMunicipalityId());
        response.setRecordStatus(domain.getRecordStatus());
        return response;
    }

    public Location toDomain(LocationRequest request) {
        if (request == null) {
            return null;
        }
        return Location.create(
                request.getLatitude(),
                request.getLongitude(),
                request.getAddress(),
                request.getReference()
        );
    }

    public LocationResponse toResponse(Location domain) {
        if (domain == null) {
            return null;
        }
        LocationResponse r = new LocationResponse();
        r.setLatitude(domain.getLatitude());
        r.setLongitude(domain.getLongitude());
        r.setAddress(domain.getAddress());
        r.setReference(domain.getReference());
        return r;
    }

    public Evidence toDomain(EvidenceRequest request) {
        if (request == null) {
            return null;
        }
        return Evidence.builder()
                .type(request.getType())
                .content(request.getContent())
                .url(request.getUrl())
                .publicId(request.getPublicId())
                .description(request.getDescription())
                .sourceAlertId(request.getSourceAlertId())
                .createdAt(request.getCreatedAt())
                .build();
    }

    public List<Evidence> toDomainEvidences(List<EvidenceRequest> requests) {
        if (requests == null) {
            return Collections.emptyList();
        }
        return requests.stream().map(this::toDomain).toList();
    }

    public EvidenceResponse toResponse(Evidence domain) {
        if (domain == null) {
            return null;
        }
        EvidenceResponse r = new EvidenceResponse();
        r.setType(domain.getType());
        r.setContent(domain.getContent());
        r.setUrl(domain.getUrl());
        r.setPublicId(domain.getPublicId());
        r.setDescription(domain.getDescription());
        r.setSourceAlertId(domain.getSourceAlertId());
        r.setCreatedAt(domain.getCreatedAt());
        return r;
    }

    public List<EvidenceResponse> toResponseEvidences(List<Evidence> domains) {
        if (domains == null) {
            return Collections.emptyList();
        }
        return domains.stream().map(this::toResponse).toList();
    }
}

