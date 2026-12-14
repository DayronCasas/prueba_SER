package pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.out.client.incident.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProcessAlertRequestDto {
    private String id;
    private String reporterUserId;
    private String emergencyType;
    private IncidentLocationDto location;
    private String priority;
    private String code;
    private String organizationId;
    private List<IncidentEvidenceDto> evidence;
}
