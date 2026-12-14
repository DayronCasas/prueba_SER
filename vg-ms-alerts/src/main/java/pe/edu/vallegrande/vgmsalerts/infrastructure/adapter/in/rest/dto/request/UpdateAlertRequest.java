package pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.in.rest.dto.request;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import pe.edu.vallegrande.vgmsalerts.domain.vo.AlertConstants;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateAlertRequest {

    @Pattern(regexp = AlertConstants.EMERGENCY_TYPE_PATTERN, message = "Tipo de emergencia no admitido")
    @Size(max = AlertConstants.MAX_TYPE_LENGTH, message = "El tipo de emergencia no puede exceder 50 caracteres")
    @JsonProperty("emergencyType") @JsonAlias("tipoEmergencia")
    private String emergencyType;

    @Valid
    @JsonProperty("location") @JsonAlias("ubicacion")
    private LocationRequest location;

    @Size(max = AlertConstants.MAX_EVIDENCE_ITEMS, message = "No se pueden adjuntar más de 10 evidencias por solicitud")
    @Valid
    @JsonProperty("evidence") @JsonAlias("evidencias")
    private List<@Valid EvidenceRequest> evidence;

    @Pattern(regexp = AlertConstants.ALERT_STATUS_PATTERN, message = "Estado no admitido")
    @Size(max = AlertConstants.MAX_STATUS_LENGTH, message = "El estado no puede exceder 30 caracteres")
    @JsonProperty("status") @JsonAlias("estado")
    private String status;

    @Pattern(regexp = AlertConstants.PRIORITY_PATTERN, message = "Prioridad no admitida")
    @Size(max = AlertConstants.MAX_PRIORITY_LENGTH, message = "La prioridad no puede exceder 20 caracteres")
    @JsonProperty("priority") @JsonAlias("prioridad")
    private String priority;
}

