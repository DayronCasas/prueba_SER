package pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.out.client.incident;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.ClientResponse;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.util.UriUtils;
import pe.edu.vallegrande.vgmsalerts.domain.exception.UnauthorizedException;
import pe.edu.vallegrande.vgmsalerts.domain.model.Alert;
import pe.edu.vallegrande.vgmsalerts.domain.model.Evidence;
import pe.edu.vallegrande.vgmsalerts.domain.port.out.IncidentClientPort;
import pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.in.rest.controller.AlertRest;
import pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.out.client.incident.dto.IncidentDto;
import pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.out.client.incident.dto.ProcessAlertRequestDto;
import pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.out.client.incident.mapper.IncidentClientMapper;
import pe.edu.vallegrande.vgmsalerts.infrastructure.exception.custom.ClientCommunicationException;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.regex.Pattern;

@Slf4j
@Component
@RequiredArgsConstructor
public class IncidentClientAdapter implements IncidentClientPort {

    private final WebClient incidentWebClient;
    private final IncidentClientMapper incidentClientMapper;

    private static final Pattern SAFE_ID_PATTERN = Pattern.compile("^[a-zA-Z0-9_-]{1,64}$");
    private static final String BEARER_PREFIX = "Bearer ";
    private static final String MSG_TOKEN_REQUIRED = "Token de autenticación requerido para comunicar con ms-incidentes";
    private static final String MSG_UNAUTHORIZED_INCIDENTS = "No autorizado en servicio de incidentes";
    private static final String MSG_EXTERNAL_COMM_ERROR = "Error de comunicación con el servicio externo";
    private static final int HTTP_STATUS_UNAUTHORIZED = HttpStatus.UNAUTHORIZED.value();
    private static final int HTTP_STATUS_FORBIDDEN = HttpStatus.FORBIDDEN.value();

    private static String validateAndEncodeAlertId(String alertId) {
        if (alertId == null || !SAFE_ID_PATTERN.matcher(alertId.trim()).matches()) {
            throw new IllegalArgumentException("Identificador de alerta inválido o con formato no admitido");
        }
        return UriUtils.encodePathSegment(alertId.trim(), StandardCharsets.UTF_8);
    }

    private static void applyBearerAuth(HttpHeaders headers, String token) {
        String rawToken = token.startsWith(BEARER_PREFIX) ? token.substring(BEARER_PREFIX.length()) : token;
        headers.setBearerAuth(rawToken);
    }

    private Mono<? extends Throwable> handleErrorStatus(String operation, String alertId, ClientResponse response) {
        int statusCode = response.statusCode().value();
        log.error("Error HTTP al comunicar con ms-incidentes [operación: {}, alertId: {}, status: {}]",
                operation, AlertRest.redact(alertId), statusCode);
        if (statusCode == HTTP_STATUS_UNAUTHORIZED || statusCode == HTTP_STATUS_FORBIDDEN) {
            return response.releaseBody()
                    .then(Mono.error(new UnauthorizedException(MSG_UNAUTHORIZED_INCIDENTS)));
        }
        return response.releaseBody()
                .then(Mono.error(new ClientCommunicationException(MSG_EXTERNAL_COMM_ERROR)));
    }

    private static boolean isUnexpectedError(Throwable error) {
        return !(error instanceof ClientCommunicationException) && !(error instanceof UnauthorizedException);
    }

    private static ClientCommunicationException wrapUnexpectedError(Throwable error) {
        return new ClientCommunicationException(MSG_EXTERNAL_COMM_ERROR, error);
    }

    @Override
    public Mono<LinkedIncident> processNewAlert(Alert alert, String token) {
        if (token == null || token.isBlank()) {
            return Mono.error(new UnauthorizedException(MSG_TOKEN_REQUIRED));
        }
        log.info("Sending alert to ms-incidentes: {}", AlertRest.redact(alert.getId()));

        ProcessAlertRequestDto body = incidentClientMapper.toIncidentPayload(alert);

        return incidentWebClient.post()
                .uri("/api/incidents/process-alert")
                .header(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .headers(headers -> applyBearerAuth(headers, token))
                .bodyValue(body)
                .retrieve()
                .onStatus(HttpStatusCode::isError,
                        response -> handleErrorStatus("processNewAlert", alert.getId(), response))
                .bodyToMono(IncidentDto.class)
                .map(dto -> new LinkedIncident(dto.getId(), dto.getMunicipalityId(), dto.getUbigeo()))
                .doOnSuccess(linkedIncident -> log.info("Incident created/linked"))
                .onErrorMap(IncidentClientAdapter::isUnexpectedError, IncidentClientAdapter::wrapUnexpectedError)
                .doOnError(e -> log.error("Fallo de llamada externa a ms-incidentes en operación 'processNewAlert' error={}",
                        e.getClass().getSimpleName()));
    }

    @Override
    public Flux<String> findIncidentsByAlertId(String alertId, String token) {
        if (token == null || token.isBlank()) {
            return Flux.error(new UnauthorizedException(MSG_TOKEN_REQUIRED));
        }
        String safeAlertId = validateAndEncodeAlertId(alertId);
        return incidentWebClient.get()
                .uri("/api/incidents/alert/{alertId}", safeAlertId)
                .headers(headers -> applyBearerAuth(headers, token))
                .retrieve()
                .onStatus(HttpStatusCode::isError,
                        response -> handleErrorStatus("findIncidentsByAlertId", alertId, response))
                .bodyToFlux(IncidentDto.class)
                .map(IncidentDto::getId)
                .onErrorMap(IncidentClientAdapter::isUnexpectedError, IncidentClientAdapter::wrapUnexpectedError)
                .doOnError(e -> log.error("Fallo de llamada externa a ms-incidentes en operación 'findIncidentsByAlertId' error={}",
                        e.getClass().getSimpleName()));
    }

    @Override
    public Mono<Void> registerLateEvidence(String alertId, List<Evidence> evidences, String token) {
        if (token == null || token.isBlank()) {
            return Mono.error(new UnauthorizedException(MSG_TOKEN_REQUIRED));
        }
        String safeAlertId = validateAndEncodeAlertId(alertId);
        return incidentWebClient.post()
                .uri("/api/incidents/alert/{alertId}/evidence", safeAlertId)
                .header(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .headers(headers -> applyBearerAuth(headers, token))
                .bodyValue(incidentClientMapper.toEvidenceDtoList(evidences))
                .retrieve()
                .onStatus(HttpStatusCode::isError,
                        response -> handleErrorStatus("registerLateEvidence", alertId, response))
                .bodyToFlux(IncidentDto.class)
                .onErrorMap(IncidentClientAdapter::isUnexpectedError, IncidentClientAdapter::wrapUnexpectedError)
                .doOnError(e -> log.error("Fallo de llamada externa a ms-incidentes en operación 'registerLateEvidence' error={}",
                        e.getClass().getSimpleName()))
                .then();
    }
}
