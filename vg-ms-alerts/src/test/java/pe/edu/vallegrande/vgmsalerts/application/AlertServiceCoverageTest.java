package pe.edu.vallegrande.vgmsalerts.application;

import org.junit.jupiter.api.*;
import pe.edu.vallegrande.vgmsalerts.application.usecase.AlertService;
import pe.edu.vallegrande.vgmsalerts.domain.exception.*;
import pe.edu.vallegrande.vgmsalerts.domain.model.*;
import pe.edu.vallegrande.vgmsalerts.domain.port.out.*;
import reactor.core.publisher.*;
import reactor.test.StepVerifier;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class AlertServiceCoverageTest {
    AlertRepositoryPort repository; IncidentClientPort incidents; AuditLogRepositoryPort audit; AlertService service; Alert item;
    @BeforeEach void setup() {
        repository=mock(AlertRepositoryPort.class); incidents=mock(IncidentClientPort.class); audit=mock(AuditLogRepositoryPort.class);
        service=new AlertService(repository,incidents,audit);
        item=Alert.builder()
                .id("a1").reporterUserId("owner").organizationId("org").municipalityId("org")
                .emergencyType("INCENDIO").status("PENDIENTE").priority("ALTA")
                .location(new Location(-12.0,-76.0)).build();
        lenient().when(audit.record(any())).thenAnswer(i -> Mono.just(i.getArgument(0)));
        lenient().when(incidents.findIncidentsByAlertId(anyString(),any())).thenReturn(Flux.empty());
        lenient().when(repository.findByOrganizationId(anyString())).thenReturn(Flux.just(item));
        lenient().when(repository.findByReporterUserId(anyString())).thenReturn(Flux.just(item));
        lenient().when(repository.findByOrganizationIdAndReporterUserId(anyString(),anyString())).thenReturn(Flux.just(item));
        lenient().when(repository.findByEmergencyType(anyString())).thenReturn(Flux.just(item));
        lenient().when(repository.findByOrganizationIdAndEmergencyType(anyString(),anyString())).thenReturn(Flux.just(item));
        lenient().when(repository.findByStatus(anyString())).thenReturn(Flux.just(item));
        lenient().when(repository.findByOrganizationIdAndStatus(anyString(),anyString())).thenReturn(Flux.just(item));
        lenient().when(repository.findByPriority(anyString())).thenReturn(Flux.just(item));
        lenient().when(repository.findByOrganizationIdAndPriority(anyString(),anyString())).thenReturn(Flux.just(item));
        lenient().when(repository.countByStatus(anyString())).thenReturn(Mono.just(1L));
        lenient().when(repository.countByOrganizationIdAndStatus(anyString(),anyString())).thenReturn(Mono.just(1L));
        lenient().when(repository.findById(anyString())).thenReturn(Mono.just(item));
        lenient().when(repository.findByIdAndOrganizationId(anyString(),anyString())).thenReturn(Mono.just(item));
        lenient().when(repository.save(any())).thenAnswer(i -> Mono.just(i.getArgument(0)));
        lenient().when(repository.deleteByIdAndOrganizationId(anyString(),anyString())).thenReturn(Mono.empty());
    }
    @Test @DisplayName("Lecturas limitan usuario, organización y roles") void listByRole() {
        assertEquals(1,service.getAlerts("owner",null,null,List.of("USER"),"token").collectList().block().size());
        StepVerifier.create(service.getAlerts(null,null,null,List.of("USER"),"token")).expectError(UnauthorizedException.class).verify();
        StepVerifier.create(service.getAlerts("owner",null,null,List.of("SUPER_ADMIN"),"token")).expectError(UnauthorizedException.class).verify();
        assertEquals(1,service.getAlerts("owner",null,"org",List.of("USER"),"token").collectList().block().size());
        assertTrue(service.getAlerts("other",null,"org",List.of("USER"),"token").collectList().block().isEmpty());
        StepVerifier.create(service.getAlerts(null,null,"org",List.of("USER"),"token")).expectError(UnauthorizedException.class).verify();
        assertEquals(1,service.getAlerts("staff","BOMBEROS","org",List.of("OPERADOR_ENTIDAD"),"token").collectList().block().size());
        assertTrue(service.getAlerts("staff","HOSPITAL","org",List.of("OPERADOR_ENTIDAD"),"token").collectList().block().isEmpty());
        assertEquals(1,service.getAlerts("staff",null,"org",List.of("MUNICIPALIDAD_ADMIN"),"token").collectList().block().size());
        assertEquals(1,service.getAlerts("staff",null,"org",List.of("SUPER_ADMIN"),"token").collectList().block().size());
    }
    @Test @DisplayName("Consultas individuales verifican propiedad y ámbito") void accessControl() {
        assertNotNull(service.getAlertById("a1","owner",null,List.of("USER")).block());
        assertNotNull(service.getAlertById("a1","staff","org",List.of("ANALISTA")).block());
        assertNotNull(service.getAlertById("a1",null,null,List.of("SUPER_ADMIN")).block());
        StepVerifier.create(service.getAlertById("a1",null,null,List.of("USER"))).expectError(AuthenticationException.class).verify();
        StepVerifier.create(service.getAlertById("a1","staff",null,List.of("ANALISTA"))).expectError(UnauthorizedException.class).verify();
        StepVerifier.create(service.getAlertById("a1","other","org",List.of("USER"))).expectError(ResourceNotFoundException.class).verify();
        StepVerifier.create(service.getAlertById("a1","owner","other",List.of("USER"))).expectError(ResourceNotFoundException.class).verify();
        assertEquals("owner",service.getAlertReporterUserId("a1","org").block());
        StepVerifier.create(service.getAlertReporterUserId("../bad","org")).expectError(ValidationException.class).verify();
        StepVerifier.create(service.getAlertReporterUserId("a1"," ")).expectError(UnauthorizedException.class).verify();
        when(repository.findByIdAndOrganizationId("missing","org")).thenReturn(Mono.empty());
        StepVerifier.create(service.getAlertReporterUserId("missing","org")).expectError(ResourceNotFoundException.class).verify();
        assertEquals(1,service.getAlertsByUser("owner","owner",null,List.of("USER"),"token").collectList().block().size());
        assertEquals(1,service.getAlertsByUser("owner","admin","org",List.of("SUPER_ADMIN"),"token").collectList().block().size());
        StepVerifier.create(service.getAlertsByUser("owner","other","org",List.of("USER"),"token")).expectError(UnauthorizedException.class).verify();
    }
    @Test @DisplayName("Filtros por tipo y estado respetan entidad y organización") void typeAndStatus() {
        var admin=List.of("SUPER_ADMIN"); var staff=List.of("OPERADOR_ENTIDAD"); var user=List.of("USER");
        assertEquals(1,service.getAlertsByType("INCENDIO","owner",null,null,user).collectList().block().size());
        assertEquals(1,service.getAlertsByType("INCENDIO",null,null,null,admin).collectList().block().size());
        assertEquals(1,service.getAlertsByType("INCENDIO","staff","BOMBEROS","org",staff).collectList().block().size());
        assertTrue(service.getAlertsByType("INCENDIO","staff","HOSPITAL","org",staff).collectList().block().isEmpty());
        assertEquals(1,service.getAlertsByType("INCENDIO","owner",null,"org",staff).collectList().block().size());
        assertTrue(service.getAlertsByType("INCENDIO","other",null,"org",user).collectList().block().isEmpty());
        StepVerifier.create(service.getAlertsByType("INCENDIO",null,null,null,user)).expectError(UnauthorizedException.class).verify();
        StepVerifier.create(service.getAlertsByType("INCENDIO","staff",null,null,staff)).expectError(UnauthorizedException.class).verify();
        assertEquals(1,service.getAlertsByStatus("PENDIENTE","owner",null,null,user).collectList().block().size());
        assertEquals(1,service.getAlertsByStatus("PENDIENTE",null,null,null,admin).collectList().block().size());
        assertEquals(1,service.getAlertsByStatus("PENDIENTE","staff","BOMBEROS","org",staff).collectList().block().size());
        assertTrue(service.getAlertsByStatus("PENDIENTE","staff","HOSPITAL","org",staff).collectList().block().isEmpty());
        assertEquals(1,service.getAlertsByStatus("PENDIENTE","owner",null,"org",staff).collectList().block().size());
        assertTrue(service.getAlertsByStatus("PENDIENTE","other",null,"org",user).collectList().block().isEmpty());
        StepVerifier.create(service.getAlertsByStatus("PENDIENTE",null,null,null,user)).expectError(UnauthorizedException.class).verify();
        StepVerifier.create(service.getAlertsByStatus("PENDIENTE","staff",null,null,staff)).expectError(UnauthorizedException.class).verify();
    }
    @Test @DisplayName("Prioridades y conteos filtran por ámbito y tipo") void priorityAndCounts() {
        var admin=List.of("SUPER_ADMIN"); var staff=List.of("OPERADOR_ENTIDAD"); var muni=List.of("MUNICIPALIDAD_ADMIN");
        assertEquals(1,service.getAlertsByPriority("ALTA",null,null,admin).collectList().block().size());
        assertEquals(1,service.getAlertsByPriority("ALTA",null,"org",muni).collectList().block().size());
        assertEquals(1,service.getAlertsByPriority("ALTA","BOMBEROS","org",staff).collectList().block().size());
        assertTrue(service.getAlertsByPriority("ALTA",null,"org",staff).collectList().block().isEmpty());
        StepVerifier.create(service.getAlertsByPriority("ALTA",null,null,staff)).expectError(UnauthorizedException.class).verify();
        assertEquals(1L,service.countAlertsByStatus("PENDIENTE",null,null,admin).block());
        assertEquals(1L,service.countAlertsByStatus("PENDIENTE",null,"org",staff).block());
        assertEquals(1L,service.countAlertsByStatus("PENDIENTE","BOMBEROS","org",staff).block());
        assertEquals(0L,service.countAlertsByStatus("PENDIENTE","HOSPITAL","org",staff).block());
        StepVerifier.create(service.countAlertsByStatus("PENDIENTE",null,null,staff)).expectError(UnauthorizedException.class).verify();
        assertEquals(1,service.getAlertsByEntityType("BOMBEROS","org",staff,"token").collectList().block().size());
        assertTrue(service.getAlertsByEntityType("HOSPITAL","org",staff,"token").collectList().block().isEmpty());
        StepVerifier.create(service.getAlertsByEntityType("BOMBEROS",null,staff,"token")).expectError(UnauthorizedException.class).verify();
        StepVerifier.create(service.getAlertsByEntityType("BOMBEROS","org",List.of("USER"),"token")).expectError(UnauthorizedException.class).verify();
    }
    @Test @DisplayName("Actualización preserva identidad y eliminación exige administrador") void mutations() {
        var change=Alert.builder().emergencyType("SALUD").priority("BAJA").status("EN_PROCESO")
                .location(new Location(-11.0,-75.0)).reporterUserId("attacker").organizationId("other").build();
        var result=service.updateAlert("a1",change,"staff","org",List.of("OPERADOR_ENTIDAD")).block();
        assertEquals("owner",result.getReporterUserId()); assertEquals("org",result.getOrganizationId()); assertEquals("SALUD",result.getEmergencyType());
        StepVerifier.create(service.updateAlert("a1",change,null,"org",List.of("USER"))).expectError(AuthenticationException.class).verify();
        StepVerifier.create(service.updateAlert("a1",change,"staff",null,List.of("USER"))).expectError(UnauthorizedException.class).verify();
        StepVerifier.create(service.deleteAlert("a1","admin","org",List.of("SUPER_ADMIN"))).verifyComplete(); verify(repository).deleteByIdAndOrganizationId("a1","org");
    }
    @Test @DisplayName("Creación y evidencia rechazan datos y credenciales ausentes") void creationAndEvidenceValidation() {
        StepVerifier.create(service.createAlert(null,"token")).expectError(AuthenticationException.class).verify();
        StepVerifier.create(service.createAlert(item,null)).expectError(AuthenticationException.class).verify();
        StepVerifier.create(service.createAlert(item.toBuilder().location(null).build(),"token")).expectError(ValidationException.class).verify();
        StepVerifier.create(service.createAlert(item.toBuilder().emergencyType("NO_VALIDO").build(),"token")).expectError(ValidationException.class).verify();
        StepVerifier.create(service.createAlert(item.toBuilder().organizationId(null).build(),"token")).expectError(UnauthorizedException.class).verify();
        StepVerifier.create(service.addEvidence("a1","owner","org",List.of(),null)).expectError(AuthenticationException.class).verify();
        StepVerifier.create(service.addEvidence("a1",null,"org",List.of(),"token")).expectError(AuthenticationException.class).verify();
        StepVerifier.create(service.addEvidence("a1","owner",null,List.of(),"token")).expectError(UnauthorizedException.class).verify();
        StepVerifier.create(service.cancelAlert("a1",null,"org")).expectError(AuthenticationException.class).verify();
        StepVerifier.create(service.cancelAlert("a1","owner",null)).expectError(UnauthorizedException.class).verify();
    }
    @Test @DisplayName("Incident sync degrades gracefully on transport errors while Unauthorized and AuditFailure propagate") void incidentFailure() {
        when(repository.findByOrganizationIdAndIdempotencyKey(anyString(),anyString())).thenReturn(Mono.empty());
        when(incidents.processNewAlert(any(),any())).thenReturn(Mono.error(new IllegalStateException("offline")));
        StepVerifier.create(service.createAlert(item,"token")).expectNextCount(1).verifyComplete();
        item.assignIdempotencyKey("key2");
        when(incidents.processNewAlert(any(),any())).thenReturn(Mono.error(new UnauthorizedException("denied")));
        StepVerifier.create(service.createAlert(item,"token")).expectError(UnauthorizedException.class).verify();
        when(incidents.findIncidentsByAlertId(anyString(),any())).thenReturn(Flux.error(new IllegalStateException("offline")));
        StepVerifier.create(service.getAlerts("owner",null,"org",List.of("USER"),"token")).expectNextCount(1).verifyComplete();
        when(incidents.processNewAlert(any(),any())).thenReturn(Mono.just(new IncidentClientPort.LinkedIncident("inc-1","org","150501")));
        doReturn(Mono.error(new IllegalStateException("audit-down"))).when(audit).record(any());
        item.assignIdempotencyKey("key3");
        StepVerifier.create(service.createAlert(item,"token")).expectError(AuditFailureException.class).verify();
    }
}
