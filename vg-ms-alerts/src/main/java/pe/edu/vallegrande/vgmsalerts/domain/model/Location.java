package pe.edu.vallegrande.vgmsalerts.domain.model;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AccessLevel;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.ToString;
import pe.edu.vallegrande.vgmsalerts.domain.exception.ValidationException;

/**
 * Ubicación geográfica de una alerta.
 * Protege el rango válido de coordenadas en construcción y fábrica de dominio.
 */
@Getter
@EqualsAndHashCode
@ToString
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Location {

    private static final double MIN_LATITUDE = -90.0;
    private static final double MAX_LATITUDE = 90.0;
    private static final double MIN_LONGITUDE = -180.0;
    private static final double MAX_LONGITUDE = 180.0;

    @JsonProperty("latitude")
    @JsonAlias({"latitud", "lat"})
    private Double latitude;

    @JsonProperty("longitude")
    @JsonAlias({"longitud", "lng"})
    private Double longitude;

    @JsonProperty("address")
    @JsonAlias("direccion")
    private String address;

    @JsonProperty("reference")
    @JsonAlias("referencia")
    private String reference;

    public Location(Double latitude, Double longitude) {
        this(latitude, longitude, null, null);
    }

    public Location(Double latitude, Double longitude, String address, String reference) {
        validateCoordinates(latitude, longitude);
        this.latitude = latitude;
        this.longitude = longitude;
        this.address = address;
        this.reference = reference;
    }

    public static Location create(Double latitude, Double longitude, String address, String reference) {
        return new Location(latitude, longitude, address, reference);
    }

    /** Reconstruye una ubicación desde persistencia sin fallar en registros históricos. */
    public static Location rehydrate(Double latitude, Double longitude, String address, String reference) {
        Location location = new Location();
        location.latitude = latitude;
        location.longitude = longitude;
        location.address = address;
        location.reference = reference;
        return location;
    }

    public void validateCoordinates() {
        validateCoordinates(this.latitude, this.longitude);
    }

    private static void validateCoordinates(Double latitude, Double longitude) {
        if (latitude == null || !Double.isFinite(latitude)
                || latitude < MIN_LATITUDE || latitude > MAX_LATITUDE) {
            throw new ValidationException("La latitud debe estar entre -90.0 y 90.0");
        }
        if (longitude == null || !Double.isFinite(longitude)
                || longitude < MIN_LONGITUDE || longitude > MAX_LONGITUDE) {
            throw new ValidationException("La longitud debe estar entre -180.0 y 180.0");
        }
    }

    public Double getLat() {
        return latitude;
    }

    public Double getLng() {
        return longitude;
    }
}
