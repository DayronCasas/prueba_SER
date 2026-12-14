package pe.edu.vallegrande.vgmsalerts.domain.model;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.ToString;
import pe.edu.vallegrande.vgmsalerts.domain.exception.ConflictException;
import pe.edu.vallegrande.vgmsalerts.domain.exception.ValidationException;
import pe.edu.vallegrande.vgmsalerts.domain.vo.AlertConstants;
import pe.edu.vallegrande.vgmsalerts.domain.vo.AlertStatus;
import pe.edu.vallegrande.vgmsalerts.domain.vo.EmergencyType;
import pe.edu.vallegrande.vgmsalerts.domain.vo.Status;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/**
 * Agregado raíz del dominio de alertas.
 * Los constructores directos son privados; las instancias nuevas validadas se crean con {@link #create}
 * y la reconstrucción histórica/parcial utiliza {@link #rehydrate} o {@link #forUpdate}.
 */
@Getter
@EqualsAndHashCode(of = "id")
@ToString
@Builder(toBuilder = true)
@NoArgsConstructor(access = AccessLevel.PRIVATE)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class Alert {

    private String id;

    @JsonProperty("reporterUserId")
    @JsonAlias("emisorUsuarioId")
    private String reporterUserId;

    private String organizationId;

    @JsonProperty("code")
    @JsonAlias("codigo")
    private String code;

    @JsonProperty("emergencyType")
    @JsonAlias("tipoEmergencia")
    private String emergencyType;

    @JsonProperty("location")
    @JsonAlias("ubicacion")
    private Location location;

    @JsonProperty("evidence")
    @JsonAlias({"evidencias", "evidences"})
    private List<Evidence> evidence;

    @JsonProperty("status")
    @JsonAlias("estado")
    private String status;

    @JsonProperty("priority")
    @JsonAlias("prioridad")
    private String priority;

    @JsonProperty("createdAt")
    @JsonAlias("creadoEn")
    private Instant createdAt;

    @JsonProperty("updatedAt")
    @JsonAlias("actualizadoEn")
    private Instant updatedAt;

    @JsonProperty("incidentId")
    @JsonAlias("incidenteId")
    private String incidentId;

    /** Tenant: assigned by ms-incidentes (inherited from responsible entity), never from client. */
    @JsonProperty("municipalityId")
    @JsonAlias("municipalidadId")
    private String municipalityId;

    /** UBIGEO INEI: inherited from incident (never from client). */
    private String ubigeo;

    @Builder.Default
    @JsonProperty("recordStatus")
    @JsonAlias("record_status")
    private Status recordStatus = Status.ACTIVE;

    @JsonProperty("idempotencyKey")
    @JsonAlias({"idempotency_key", "claveIdempotencia"})
    private String idempotencyKey;

    private Long version;

    /** Fábrica validada de dominio para registrar una nueva alerta con invariantes protegidas. */
    public static Alert create(String reporterUserId, String organizationId, String emergencyType,
                               Location location, List<Evidence> evidence, String status,
                               String priority, String idempotencyKey) {
        Alert alert = Alert.builder()
                .reporterUserId(reporterUserId)
                .organizationId(organizationId)
                .municipalityId(organizationId)
                .emergencyType(emergencyType)
                .location(location)
                .evidence(evidence)
                .status(status != null && !status.isBlank() ? status : AlertConstants.DEFAULT_STATUS)
                .priority(priority)
                .idempotencyKey(idempotencyKey)
                .recordStatus(Status.ACTIVE)
                .build();
        alert.validateCreationInvariants();
        return alert;
    }

    /** Construye el payload parcial utilizado por la actualización de alertas. */
    public static Alert forUpdate(String emergencyType, Location location, List<Evidence> evidence,
                                  String status, String priority) {
        return Alert.builder()
                .emergencyType(emergencyType)
                .location(location)
                .evidence(evidence)
                .status(status)
                .priority(priority)
                .build();
    }

    /** Reconstruye una alerta desde persistencia sin alterar registros históricos. */
    public static Alert rehydrate(String id, String reporterUserId, String organizationId, String municipalityId,
                                  String ubigeo, String code, String emergencyType, Location location,
                                  List<Evidence> evidence, String status, String priority, Instant createdAt,
                                  Instant updatedAt, String incidentId, String idempotencyKey,
                                  Long version, Status recordStatus) {
        return Alert.builder()
                .id(id)
                .reporterUserId(reporterUserId)
                .organizationId(organizationId)
                .municipalityId(municipalityId)
                .ubigeo(ubigeo)
                .code(code)
                .emergencyType(emergencyType)
                .location(location)
                .evidence(evidence)
                .status(status)
                .priority(priority)
                .createdAt(createdAt)
                .updatedAt(updatedAt)
                .incidentId(incidentId)
                .idempotencyKey(idempotencyKey)
                .version(version)
                .recordStatus(recordStatus != null ? recordStatus : Status.ACTIVE)
                .build();
    }

    /** Verifica los campos obligatorios e invariantes antes de crear una nueva alerta. */
    public void validateCreationInvariants() {
        if (reporterUserId == null || reporterUserId.isBlank()) {
            throw new ValidationException("El identificador del ciudadano emisor es obligatorio");
        }
        if (emergencyType == null || emergencyType.isBlank()) {
            throw new ValidationException("El tipo de emergencia es obligatorio");
        }
        try {
            EmergencyType.fromValue(emergencyType);
        } catch (IllegalArgumentException ex) {
            throw new ValidationException("Tipo de emergencia inválido");
        }
        if (location == null) {
            throw new ValidationException("La ubicación es obligatoria");
        }
        location.validateCoordinates();
    }

    /** Adds only new evidence and assigns its origin to this alert. */
    public boolean addEvidence(List<Evidence> incoming) {
        if (evidence == null) evidence = new ArrayList<>();
        if (incoming == null) return true;
        List<Evidence> additions = new ArrayList<>();
        for (Evidence item : incoming) {
            if (item == null) continue;
            boolean exists = evidence.stream().filter(Objects::nonNull).anyMatch(existing ->
                    (item.getUrl() != null && !item.getUrl().isBlank() && item.getUrl().equalsIgnoreCase(existing.getUrl()))
                    || (item.getPublicId() != null && !item.getPublicId().isBlank() && item.getPublicId().equals(existing.getPublicId()))
                    || (item.getContent() != null && !item.getContent().isBlank() && item.getContent().equals(existing.getContent())));
            if (!exists) {
                item.assignOrigin(id, Instant.now());
                additions.add(item);
            }
        }
        if (additions.isEmpty()) return false;
        evidence.addAll(additions);
        return true;
    }

    /** Inicializa código, marcas temporales, estado por defecto y clave de idempotencia de un registro nuevo. */
    public void initializeNewRecord(String generatedCode, String resolvedIdempotencyKey, Instant now) {
        if (this.code == null || this.code.isBlank()) {
            this.code = generatedCode;
        }
        this.municipalityId = this.organizationId;
        this.ubigeo = null;
        if (this.createdAt == null) {
            this.createdAt = now;
        }
        this.updatedAt = now;
        if (this.status == null || this.status.isBlank()) {
            this.status = AlertConstants.DEFAULT_STATUS;
        }
        if (this.recordStatus == null) {
            this.recordStatus = Status.ACTIVE;
        }
        if (this.evidence != null) {
            this.evidence.stream().filter(Objects::nonNull).forEach(item -> item.ensureCreatedAt(now));
        }
        this.idempotencyKey = resolvedIdempotencyKey;
    }

    /** Asigna la identidad autenticada y la organización derivada del contexto confiable. */
    public void assignTrustedContext(String trustedReporterUserId, String trustedOrganizationId) {
        this.reporterUserId = trustedReporterUserId;
        this.organizationId = trustedOrganizationId;
        this.municipalityId = trustedOrganizationId;
    }

    /** Registra la clave de idempotencia normalizada. */
    public void assignIdempotencyKey(String key) {
        this.idempotencyKey = key;
    }

    /** Asocia el identificador de incidente obtenido desde la consulta de incidentes. */
    public void assignIncidentId(String linkedIncidentId) {
        this.incidentId = linkedIncidentId;
    }

    /** Incorpora los datos devueltos por el servicio de incidentes e indica si modificó la alerta. */
    public boolean applyLinkedIncident(String linkedIncidentId, String linkedMunicipalityId, String linkedUbigeo) {
        boolean modified = false;
        if (linkedIncidentId != null && !linkedIncidentId.isBlank() && !linkedIncidentId.equals(this.incidentId)) {
            this.incidentId = linkedIncidentId;
            modified = true;
        }
        if (linkedMunicipalityId != null && !linkedMunicipalityId.isBlank()) {
            if (!linkedMunicipalityId.equals(this.municipalityId)) {
                this.municipalityId = linkedMunicipalityId;
                modified = true;
            }
            if (this.organizationId == null || this.organizationId.isBlank()) {
                this.organizationId = linkedMunicipalityId;
                modified = true;
            }
            if (linkedUbigeo != null && !linkedUbigeo.equals(this.ubigeo)) {
                this.ubigeo = linkedUbigeo;
                modified = true;
            }
        }
        return modified;
    }

    /** Aplica únicamente los campos mutables permitidos en una actualización administrativa. */
    public void applyUpdate(Alert changes, Instant now) {
        if (changes != null) {
            if (changes.emergencyType != null) this.emergencyType = changes.emergencyType;
            if (changes.location != null) this.location = changes.location;
            if (changes.status != null) this.status = changes.status;
            if (changes.priority != null) this.priority = changes.priority;
            if (changes.evidence != null) this.evidence = changes.evidence;
            if (changes.recordStatus != null) this.recordStatus = changes.recordStatus;
        }
        this.updatedAt = now;
    }

    /** Actualiza la marca temporal de modificación. */
    public void touchUpdatedAt(Instant now) {
        this.updatedAt = now;
    }

    /** Enforces terminal states while keeping the existing serialized status representation. */
    public void cancel() {
        AlertStatus current = AlertStatus.fromValue(status).orElse(null);
        if (current == AlertStatus.CANCELLED) throw new ConflictException("La alerta ya está cancelada");
        if (current != null && current.isResolved()) throw new ConflictException("No se puede cancelar una alerta ya resuelta");
        status = AlertStatus.CANCELLED.value();
        updatedAt = Instant.now();
    }
}
