package pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.out.persistence.mongodb.document;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.Instant;

/**
 * Tipo de persistencia propio para Evidence embebido en {@code alerts.evidencias}.
 * No reutiliza el modelo de dominio entre fronteras.
 *
 * <p>{@code sourceAlertId} ({@code alerta_origen_id}) referencia el {@code _id} de una alerta activa
 * perteneciente a la misma organización. Su existencia se valida al persistir en
 * {@code AlertPersistenceAdapter#save} y la eliminación de la alerta referida se restringe cuando
 * existen evidencias de otras alertas activas apuntando a ella.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class EvidenceDocument {

    @Field("tipo")
    private String type;

    @Field("contenido")
    private String content;

    @Field("url")
    private String url;

    @Field("public_id")
    private String publicId;

    @Field("descripcion")
    private String description;

    @Field("alerta_origen_id")
    private String sourceAlertId;

    @Field("creado_en")
    private Instant createdAt;
}
