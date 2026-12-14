package pe.edu.vallegrande.vgmsalerts.infrastructure.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import pe.edu.vallegrande.vgmsalerts.domain.port.out.DatabaseSchemaRepositoryPort;
import reactor.core.publisher.Mono;

/**
 * Expone la inicialización reactiva de esquemas e índices MongoDB al ciclo de vida de Spring.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class MongoSchemaInitializer {

    private final DatabaseSchemaRepositoryPort databaseSchemaRepositoryPort;

    @EventListener(ApplicationReadyEvent.class)
    public Mono<Void> onApplicationReady() {
        return databaseSchemaRepositoryPort.initializeIndexes()
                .doOnError(ex -> log.warn("[MONGO INIT] Error during MongoDB initialization: {}",
                        ex.getClass().getSimpleName()));
    }
}
