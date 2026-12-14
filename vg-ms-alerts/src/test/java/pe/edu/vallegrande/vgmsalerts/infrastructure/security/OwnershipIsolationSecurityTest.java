package pe.edu.vallegrande.vgmsalerts.infrastructure.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import pe.edu.vallegrande.vgmsalerts.application.usecase.AlertService;
import pe.edu.vallegrande.vgmsalerts.domain.exception.ResourceNotFoundException;
import pe.edu.vallegrande.vgmsalerts.domain.exception.UnauthorizedException;
import pe.edu.vallegrande.vgmsalerts.domain.model.Alert;
import pe.edu.vallegrande.vgmsalerts.domain.model.Evidence;
import pe.edu.vallegrande.vgmsalerts.domain.model.Location;
import pe.edu.vallegrande.vgmsalerts.domain.port.out.AuditLogRepositoryPort;
import pe.edu.vallegrande.vgmsalerts.domain.port.out.IncidentClientPort;
import reactor.core.publisher.Mono;
import reactor.test.StepVerifier;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class OwnershipIsolationSecurityTest {

    private TenantIsolationSecurityTest.InMemoryAlertRepository repository;
    private IncidentClientPort incidentClientPort;
    private AuditLogRepositoryPort auditLogRepositoryPort;
    private AlertService alertService;

    private Alert alertOwner1;

    @BeforeEach
    void setUp() {
        repository = new TenantIsolationSecurityTest.InMemoryAlertRepository();
        incidentClientPort = mock(IncidentClientPort.class);
        auditLogRepositoryPort = mock(AuditLogRepositoryPort.class);
        when(auditLogRepositoryPort.record(any())).thenAnswer(inv -> Mono.just(inv.getArgument(0)));
        alertService = new AlertService(repository, incidentClientPort, auditLogRepositoryPort);

        // Alert owned by citizen-user-1
        Evidence initialEvidence = Evidence.builder()
                .type("FOTO")
                .url("https://cdn.example.com/initial.jpg")
                .publicId("ev-init-01")
                .sourceAlertId("alert-owner1-01")
                .build();
        alertOwner1 = Alert.builder()
                .id("alert-owner1-01")
                .reporterUserId("citizen-user-1")
                .organizationId("org-muni-01")
                .municipalityId("org-muni-01")
                .status("PENDIENTE")
                .priority("MEDIA")
                .emergencyType("SALUD")
                .location(new Location(-12.0464, -77.0428, "Calle 1", "Ref 1"))
                .createdAt(Instant.now())
                .evidence(new ArrayList<>(List.of(initialEvidence)))
                .build();

        repository.saveSync(alertOwner1);
    }

    @Test
    @DisplayName("SEC-024-B: User-2 cannot read alert owned by User-1")
    void user2CannotReadAlertOwnedByUser1() {
        StepVerifier.create(alertService.getAlertById(
                        "alert-owner1-01",
                        "citizen-user-2",
                        "org-muni-01",
                        List.of("CIUDADANO")))
                .expectError(ResourceNotFoundException.class)
                .verify();

        Alert intact = repository.findByIdSync("alert-owner1-01");
        assertEquals("citizen-user-1", intact.getReporterUserId());
        assertEquals("PENDIENTE", intact.getStatus());
    }

    @Test
    @DisplayName("SEC-024-B: User-2 cannot cancel alert owned by User-1 and state remains intact")
    void user2CannotCancelAlertOwnedByUser1() {
        StepVerifier.create(alertService.cancelAlert(
                        "alert-owner1-01",
                        "citizen-user-2",
                        "org-muni-01"))
                .expectError(ResourceNotFoundException.class)
                .verify();

        // Verify status remains PENDIENTE and was not cancelled
        Alert intact = repository.findByIdSync("alert-owner1-01");
        assertEquals("PENDIENTE", intact.getStatus());
        assertEquals("citizen-user-1", intact.getReporterUserId());
    }

    @Test
    @DisplayName("SEC-024-B: User-2 cannot add evidence to alert owned by User-1 and evidence remains intact")
    void user2CannotAddEvidenceToAlertOwnedByUser1() {
        Evidence unauthorizedEvidence = Evidence.builder()
                .type("FOTO")
                .url("https://cdn.example.com/malicious.jpg")
                .build();

        StepVerifier.create(alertService.addEvidence(
                        "alert-owner1-01",
                        "citizen-user-2",
                        "org-muni-01",
                        List.of(unauthorizedEvidence),
                        "valid-jwt-token"))
                .expectError(ResourceNotFoundException.class)
                .verify();

        // Verify evidence count remains 1 and no unauthorized evidence was appended
        Alert intact = repository.findByIdSync("alert-owner1-01");
        assertEquals(1, intact.getEvidence().size());
        assertEquals("https://cdn.example.com/initial.jpg", intact.getEvidence().get(0).getUrl());
    }
}
