package pe.edu.vallegrande.vgmsalerts.domain;
import org.junit.jupiter.api.*;
import pe.edu.vallegrande.vgmsalerts.domain.exception.ValidationException;
import pe.edu.vallegrande.vgmsalerts.domain.model.Alert;
import pe.edu.vallegrande.vgmsalerts.domain.model.Location;
import pe.edu.vallegrande.vgmsalerts.domain.vo.*;
import static org.junit.jupiter.api.Assertions.*;
class AlertValuesTest {
    @Test @DisplayName("Los tipos y prioridades aceptan código y etiqueta") void values() {
        for (EmergencyType v: EmergencyType.values()) { assertEquals(v, EmergencyType.fromValue(v.name().toLowerCase())); assertEquals(v,EmergencyType.fromValue(v.getValue())); }
        for (AlertPriority v: AlertPriority.values()) { assertEquals(v, AlertPriority.fromValue(v.name().toLowerCase())); assertEquals(v,AlertPriority.fromValue(v.getValue())); }
        assertNull(EmergencyType.fromValue(null)); assertNull(AlertPriority.fromValue(null));
        assertThrows(IllegalArgumentException.class,() -> EmergencyType.fromValue("otro-invalido")); assertThrows(IllegalArgumentException.class,() -> AlertPriority.fromValue("invalido"));
    }

    @Test @DisplayName("La creación de alertas y ubicaciones protege sus invariantes obligatorias")
    void alertAndLocationCreationInvariants() {
        Location loc = Location.create(-13.07, -76.38, "Av. Benavides", "Plaza");
        Alert valid = Alert.create("u1", "org1", "INCENDIO", loc, null, null, "ALTA", "key-1");
        assertEquals("PENDIENTE", valid.getStatus());
        assertEquals("org1", valid.getMunicipalityId());
        assertThrows(ValidationException.class, () -> new Location(null, -76.0));
        assertThrows(ValidationException.class, () -> new Location(-91.0, -76.0));
        assertThrows(ValidationException.class, () -> new Location(-13.0, 181.0));
        assertThrows(ValidationException.class, () -> new Location(Double.NaN, -76.0));
        assertThrows(ValidationException.class, () -> Alert.create(" ", "org1", "INCENDIO", loc, null, null, null, null));
        assertThrows(ValidationException.class, () -> Alert.create("u1", "org1", " ", loc, null, null, null, null));
        assertThrows(ValidationException.class, () -> Alert.create("u1", "org1", "INVALIDO", loc, null, null, null, null));
        assertThrows(ValidationException.class, () -> Alert.create("u1", "org1", "INCENDIO", null, null, null, null, null));
    }
}
