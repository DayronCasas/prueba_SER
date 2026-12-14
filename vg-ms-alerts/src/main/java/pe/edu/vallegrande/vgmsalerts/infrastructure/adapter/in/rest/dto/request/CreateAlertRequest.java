package pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.in.rest.dto.request;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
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
public class CreateAlertRequest {

    @Size(max = AlertConstants.MAX_ID_LENGTH, message = "El identificador del emisor no puede exceder 50 caracteres")
    @JsonProperty("reporterUserId") @JsonAlias("emisorUsuarioId")
    private String reporterUserId;

    @NotBlank(message = "El tipo de emergencia es obligatorio")
    @Size(max = AlertConstants.MAX_TYPE_LENGTH, message = "El tipo de emergencia no puede exceder 50 caracteres")
    @Pattern(regexp = AlertConstants.EMERGENCY_TYPE_PATTERN, message = "Tipo de emergencia no admitido")
    @JsonProperty("emergencyType") @JsonAlias("tipoEmergencia")
    private String emergencyType;

    @NotNull(message = "La ubicación es obligatoria")
    @Valid
    @JsonProperty("location") @JsonAlias("ubicacion")
    private LocationRequest location;

    @Size(max = AlertConstants.MAX_EVIDENCE_ITEMS, message = "No se pueden adjuntar más de 10 evidencias por solicitud")
    @Valid
    @JsonProperty("evidence") @JsonAlias("evidencias")
    private List<@Valid EvidenceRequest> evidence;

    @Size(max = AlertConstants.MAX_STATUS_LENGTH, message = "El estado no puede exceder 30 caracteres")
    @Pattern(regexp = AlertConstants.ALERT_STATUS_PATTERN, message = "Estado no admitido")
    @JsonProperty("status") @JsonAlias("estado")
    private String status = AlertConstants.DEFAULT_STATUS;

    @Size(max = AlertConstants.MAX_PRIORITY_LENGTH, message = "La prioridad no puede exceder 20 caracteres")
    @Pattern(regexp = AlertConstants.PRIORITY_PATTERN, message = "Prioridad no admitida")
    @JsonProperty("priority") @JsonAlias("prioridad")
    private String priority = AlertConstants.DEFAULT_PRIORITY;

    @Size(max = AlertConstants.MAX_IDEMPOTENCY_KEY_LENGTH, message = "La clave de idempotencia no puede exceder 100 caracteres")
    @JsonProperty("idempotencyKey") @JsonAlias({"idempotency_key", "claveIdempotencia"})
    private String idempotencyKey;
}

