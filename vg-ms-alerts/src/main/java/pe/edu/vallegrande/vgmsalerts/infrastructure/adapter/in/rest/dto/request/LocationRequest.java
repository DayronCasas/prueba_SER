package pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.in.rest.dto.request;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import pe.edu.vallegrande.vgmsalerts.domain.vo.AlertConstants;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LocationRequest {

    @NotNull(message = "La latitud es obligatoria")
    @DecimalMin(value = AlertConstants.MIN_LATITUDE_VALUE, message = "La latitud no puede ser menor a -90.0")
    @DecimalMax(value = AlertConstants.MAX_LATITUDE_VALUE, message = "La latitud no puede ser mayor a 90.0")
    @JsonProperty("latitude") @JsonAlias({"latitud", "lat"})
    private Double latitude;

    @NotNull(message = "La longitud es obligatoria")
    @DecimalMin(value = AlertConstants.MIN_LONGITUDE_VALUE, message = "La longitud no puede ser menor a -180.0")
    @DecimalMax(value = AlertConstants.MAX_LONGITUDE_VALUE, message = "La longitud no puede ser mayor a 180.0")
    @JsonProperty("longitude") @JsonAlias({"longitud", "lng"})
    private Double longitude;

    @Size(max = AlertConstants.MAX_TEXT_LENGTH, message = "La dirección no puede exceder 255 caracteres")
    @JsonProperty("address") @JsonAlias("direccion")
    private String address;

    @Size(max = AlertConstants.MAX_TEXT_LENGTH, message = "La referencia no puede exceder 255 caracteres")
    @JsonProperty("reference") @JsonAlias("referencia")
    private String reference;
}

