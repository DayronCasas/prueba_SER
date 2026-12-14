package pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.in.rest.dto.request;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Pattern;
import org.hibernate.validator.constraints.URL;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import pe.edu.vallegrande.vgmsalerts.domain.vo.AlertConstants;

import java.time.Instant;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EvidenceRequest {

    @NotBlank(message = "El tipo de evidencia es obligatorio")
    @Size(max = AlertConstants.MAX_STATUS_LENGTH, message = "El tipo de evidencia no puede exceder 30 caracteres")
    @JsonProperty("type") @JsonAlias("tipo")
    private String type;

    @Size(max = AlertConstants.MAX_TEXT_LENGTH, message = "El contenido no puede exceder 255 caracteres")
    @JsonProperty("content") @JsonAlias("contenido")
    private String content;

    @Size(max = AlertConstants.MAX_LONG_TEXT_LENGTH, message = "La URL no puede exceder 500 caracteres")
    @URL(message = "La URL no tiene un formato válido")
    @Pattern(regexp = AlertConstants.EVIDENCE_URL_PATTERN, message = "La URL debe usar HTTP o HTTPS")
    private String url;

    @Size(max = AlertConstants.MAX_PUBLIC_ID_LENGTH, message = "El ID público no puede exceder 100 caracteres")
    private String publicId;

    @Size(max = AlertConstants.MAX_LONG_TEXT_LENGTH, message = "La descripción no puede exceder 500 caracteres")
    @JsonProperty("description") @JsonAlias("descripcion")
    private String description;

    @Size(max = AlertConstants.MAX_ID_LENGTH, message = "El identificador de alerta origen no puede exceder 50 caracteres")
    @JsonProperty("sourceAlertId") @JsonAlias("alertaOrigenId")
    private String sourceAlertId;

    @PastOrPresent(message = "La fecha de evidencia no puede estar en el futuro")
    @JsonProperty("createdAt") @JsonAlias("creadoEn")
    private Instant createdAt;
}

