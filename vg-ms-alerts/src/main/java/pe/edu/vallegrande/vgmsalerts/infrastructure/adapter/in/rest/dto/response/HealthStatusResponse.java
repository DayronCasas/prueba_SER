package pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.in.rest.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/** DTO tipado para respuestas de estado y conectividad del servicio. */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class HealthStatusResponse {
    private String status;
    private String service;
    private String version;
    private Long pendingAlerts;
    private String message;
    private LocalDateTime timestamp;
}
