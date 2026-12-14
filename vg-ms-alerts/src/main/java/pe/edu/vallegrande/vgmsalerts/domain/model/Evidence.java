package pe.edu.vallegrande.vgmsalerts.domain.model;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.time.Instant;

/** Evidencia adjunta a una alerta con asignación controlada de origen y marca temporal. */
@Getter
@EqualsAndHashCode
@ToString
@Builder(toBuilder = true)
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class Evidence {

    @JsonProperty("type")
    @JsonAlias("tipo")
    private String type;

    @JsonProperty("content")
    @JsonAlias("contenido")
    private String content;

    private String url;
    private String publicId;

    @JsonProperty("description")
    @JsonAlias("descripcion")
    private String description;

    @JsonProperty("sourceAlertId")
    @JsonAlias("alertaOrigenId")
    private String sourceAlertId;

    @JsonProperty("createdAt")
    @JsonAlias("creadoEn")
    private Instant createdAt;

    /** Inicializa la fecha de creación únicamente cuando aún no está definida. */
    public void ensureCreatedAt(Instant timestamp) {
        if (this.createdAt == null) {
            this.createdAt = timestamp;
        }
    }

    /** Vincula la evidencia con su alerta de origen y registra su fecha si falta. */
    public void assignOrigin(String originAlertId, Instant timestamp) {
        ensureCreatedAt(timestamp);
        this.sourceAlertId = originAlertId;
    }
}

