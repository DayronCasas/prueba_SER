package pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.in.rest.dto.request;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import pe.edu.vallegrande.vgmsalerts.domain.vo.AlertConstants;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AddEvidenceRequest {

    @NotEmpty(message = "Debe proporcionar al menos una evidencia")
    @Size(max = AlertConstants.MAX_EVIDENCE_ITEMS, message = "No se pueden adjuntar más de 10 evidencias por solicitud")
    @Valid
    @JsonProperty("evidence") @JsonAlias("evidencias")
    private List<@Valid EvidenceRequest> evidence;
}

