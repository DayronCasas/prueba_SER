package pe.edu.vallegrande.vgmsalerts.domain.model;

import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.time.Instant;

/** Registro de auditoría de operaciones del dominio de alertas. */
@Getter
@EqualsAndHashCode(of = "id")
@ToString
@Builder(toBuilder = true)
@NoArgsConstructor(access = AccessLevel.PRIVATE)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class AuditLog {
    private String id;
    private String actorId;
    private String organizationId;
    private String action;
    private String resourceId;
    private String result;
    private String details;
    private Instant timestamp;

    /** Actualiza los metadatos asignados al confirmar la persistencia. */
    public AuditLog confirmPersisted(String persistedId, String persistedResult, Instant persistedTimestamp) {
        this.id = persistedId;
        this.result = persistedResult;
        this.timestamp = persistedTimestamp;
        return this;
    }
}
