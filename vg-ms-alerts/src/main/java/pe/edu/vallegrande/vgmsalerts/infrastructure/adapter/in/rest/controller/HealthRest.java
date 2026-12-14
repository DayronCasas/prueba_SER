package pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.in.rest.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import pe.edu.vallegrande.vgmsalerts.domain.port.in.AlertUseCase;
import pe.edu.vallegrande.vgmsalerts.domain.vo.AlertConstants;
import pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.in.rest.dto.response.HealthStatusResponse;
import reactor.core.publisher.Mono;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping({"/api/v1/health-checks", "/api/health"})
@RequiredArgsConstructor
@Tag(name = "Health", description = "Service health endpoints")
public class HealthRest {

    private final AlertUseCase alertUseCase;

    @GetMapping
    @Operation(summary = "Verify service status", description = "Verifies that the microservice is operating normally")
    public Mono<HealthStatusResponse> health() {
        return Mono.just(HealthStatusResponse.builder()
                .status(AlertConstants.HEALTH_STATUS_UP)
                .service(AlertConstants.SERVICE_NAME)
                .timestamp(LocalDateTime.now())
                .version(AlertConstants.SERVICE_VERSION)
                .build());
    }

    @GetMapping({"/databases", "/database"})
    @Operation(summary = "Verify database connection", description = "Verifies connectivity with data storage")
    public Mono<HealthStatusResponse> databaseHealth() {
        List<String> systemRoles = List.of(AlertConstants.ROLE_SUPER_ADMIN);

        return alertUseCase.countAlertsByStatus(AlertConstants.DEFAULT_STATUS, null, systemRoles)
                .map(count -> HealthStatusResponse.builder()
                        .status(AlertConstants.HEALTH_STATUS_UP)
                        .timestamp(LocalDateTime.now())
                        .pendingAlerts(count)
                        .build());
    }
}

