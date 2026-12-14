package pe.edu.vallegrande.vgmsalerts.domain.vo;

import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Constantes de dominio y consulta compartidas para roles, tipos de entidad, auditoría y paginación.
 */
public final class AlertConstants {

    private AlertConstants() {
    }

    public static final String ROLE_SUPER_ADMIN = "SUPER_ADMIN";
    public static final String ROLE_PREFIX_SUPER_ADMIN = "ROLE_SUPER_ADMIN";
    public static final String ROLE_OPERADOR_ENTIDAD = "OPERADOR_ENTIDAD";
    public static final String ROLE_ANALISTA = "ANALISTA";
    public static final String ROLE_ENTIDAD_ADMIN = "ENTIDAD_ADMIN";
    public static final String ROLE_MUNICIPALIDAD_ADMIN = "MUNICIPALIDAD_ADMIN";

    public static final Set<String> STAFF_ROLES = Set.of(
            ROLE_OPERADOR_ENTIDAD, ROLE_ANALISTA, ROLE_ENTIDAD_ADMIN, ROLE_MUNICIPALIDAD_ADMIN);
    public static final Set<String> OPERATOR_ROLES = Set.of(ROLE_OPERADOR_ENTIDAD, ROLE_ANALISTA);
    public static final Set<String> MUNICIPAL_STAFF_ROLES = Set.of(ROLE_MUNICIPALIDAD_ADMIN, ROLE_ANALISTA);
    public static final Set<String> MUTATION_OPERATOR_ROLES = Set.of(
            ROLE_OPERADOR_ENTIDAD, ROLE_MUNICIPALIDAD_ADMIN, ROLE_ENTIDAD_ADMIN);

    public static final String ENTITY_POLICIA = "POLICIA";
    public static final String ENTITY_POLICIA_NACIONAL = "POLICIA_NACIONAL";
    public static final String ENTITY_SERENAZGO = "SERENAZGO";
    public static final String ENTITY_BOMBEROS = "BOMBEROS";
    public static final String ENTITY_HOSPITAL = "HOSPITAL";
    public static final String ENTITY_AMBULANCIA = "AMBULANCIA";
    public static final String ENTITY_SAMU = "SAMU";
    public static final String ENTITY_DEFENSA_CIVIL = "DEFENSA_CIVIL";

    private static final List<String> POLICE_EMERGENCY_TYPES = List.of(
            EmergencyType.ROBBERY.getValue(),
            "VANDALISMO",
            "SOSPECHOSO",
            EmergencyType.PANIC.getValue(),
            EmergencyType.SECURITY.getValue(),
            EmergencyType.VIOLENCE.getValue(),
            EmergencyType.GENDER_VIOLENCE.getValue(),
            EmergencyType.TRAFFIC_ACCIDENT.getValue(),
            EmergencyType.OTHER.getValue());

    private static final List<String> FIRE_EMERGENCY_TYPES = List.of(
            EmergencyType.FIRE.getValue(),
            EmergencyType.TRAFFIC_ACCIDENT.getValue(),
            "RESCATE",
            EmergencyType.NATURAL_DISASTER.getValue(),
            EmergencyType.EXPLOSION.getValue());

    private static final List<String> MEDICAL_EMERGENCY_TYPES = List.of(
            EmergencyType.HEALTH.getValue(),
            EmergencyType.MEDICAL.getValue(),
            EmergencyType.MEDICAL_EMERGENCY.getValue(),
            EmergencyType.TRAFFIC_ACCIDENT.getValue());

    private static final List<String> CIVIL_DEFENSE_EMERGENCY_TYPES = List.of(
            EmergencyType.NATURAL_DISASTER.getValue(),
            EmergencyType.FIRE.getValue());

    public static final Map<String, List<String>> ENTITY_EMERGENCY_TYPES = Map.of(
            ENTITY_POLICIA, POLICE_EMERGENCY_TYPES,
            ENTITY_POLICIA_NACIONAL, POLICE_EMERGENCY_TYPES,
            ENTITY_SERENAZGO, POLICE_EMERGENCY_TYPES,
            ENTITY_BOMBEROS, FIRE_EMERGENCY_TYPES,
            ENTITY_HOSPITAL, MEDICAL_EMERGENCY_TYPES,
            ENTITY_AMBULANCIA, MEDICAL_EMERGENCY_TYPES,
            ENTITY_SAMU, MEDICAL_EMERGENCY_TYPES,
            ENTITY_DEFENSA_CIVIL, CIVIL_DEFENSE_EMERGENCY_TYPES);

    public static final String DEFAULT_STATUS = "PENDIENTE";
    public static final String DEFAULT_PRIORITY = "MEDIA";
    public static final String CODE_PREFIX = "ALR-";
    public static final int SHORT_CODE_LENGTH = 5;
    public static final long IDEMPOTENCY_WINDOW_SECONDS = 120L;
    public static final String ALERT_ID_PATTERN = "^[a-zA-Z0-9_-]{1,64}$";
    public static final String EMERGENCY_TYPE_PATTERN =
            "^(?i)(ACCIDENTE_TRANSITO|INCENDIO|SALUD|ROBO|VIOLENCIA|SEGURIDAD|DESASTRE_NATURAL|EMERGENCIA_MEDICA|EXPLOSION|PANICO|MEDICA|VIOLENCIA_GENERO|OTRO)$";
    public static final String ALERT_STATUS_PATTERN =
            "^(?i)(PENDIENTE|EN_PROCESO|ATENDIDA|DESCARTADA|CANCELADA|RESUELTA|PENDING|IN_PROCESS|ATTENDED|DISCARDED|CANCELLED)$";
    public static final String PRIORITY_PATTERN = "^(?i)(BAJA|MEDIA|ALTA|CRITICA)$";
    public static final String EVIDENCE_URL_PATTERN = "(?i)^https?://\\S+$";

    public static final int MAX_ID_LENGTH = 50;
    public static final int MAX_TYPE_LENGTH = 50;
    public static final int MAX_STATUS_LENGTH = 30;
    public static final int MAX_PRIORITY_LENGTH = 20;
    public static final int MAX_EVIDENCE_ITEMS = 10;
    public static final int MAX_IDEMPOTENCY_KEY_LENGTH = 100;
    public static final int MAX_PUBLIC_ID_LENGTH = 100;
    public static final int MAX_TEXT_LENGTH = 255;
    public static final int MAX_LONG_TEXT_LENGTH = 500;
    public static final String MIN_LATITUDE_VALUE = "-90.0";
    public static final String MAX_LATITUDE_VALUE = "90.0";
    public static final String MIN_LONGITUDE_VALUE = "-180.0";
    public static final String MAX_LONGITUDE_VALUE = "180.0";

    public static final String DEFAULT_AUDIT_ACTOR = "anonymous";
    public static final String DEFAULT_AUDIT_ACTION = "ALERT_MUTATION";
    public static final String DEFAULT_AUDIT_OPERATION = "ALERT_OPERATION";
    public static final String AUDIT_UNKNOWN_STATUS = "UNKNOWN";
    public static final String AUDIT_COMPLETED_STATUS = "COMPLETED";
    public static final String AUDIT_SUCCESS = "SUCCESS";
    public static final String AUDIT_FAILED = "FAILED";
    public static final String ACTION_ALERT_CREATED = "ALERT_CREATED";
    public static final String ACTION_ALERT_UPDATED = "ALERT_UPDATED";
    public static final String ACTION_ALERT_DELETED = "ALERT_DELETED";
    public static final String ACTION_ALERT_CANCELLED = "ALERT_CANCELLED";
    public static final String ACTION_ALERT_EVIDENCE_ADDED = "ALERT_EVIDENCE_ADDED";

    public static final String SERVICE_NAME = "vg-ms-alertas";
    public static final String SERVICE_VERSION = "1.0.0";
    public static final String HEALTH_STATUS_UP = "UP";

    public static final int MAX_FILTER_LIMIT = 200;
    public static final int DEFAULT_PAGE = 0;
    public static final int DEFAULT_PAGE_SIZE = 50;
    public static final int MAX_PAGE_SIZE = 100;
    public static final String DEFAULT_PAGE_PARAM = "0";
    public static final String DEFAULT_PAGE_SIZE_PARAM = "50";
}
