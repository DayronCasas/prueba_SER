package pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.out.persistence.mongodb;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.bson.Document;
import org.springframework.beans.factory.config.BeanPostProcessor;
import org.springframework.context.annotation.Bean;
import org.springframework.core.io.ClassPathResource;
import org.springframework.data.mongodb.core.CollectionOptions;
import org.springframework.data.mongodb.core.ReactiveMongoTemplate;
import org.springframework.data.mongodb.core.convert.DefaultMongoTypeMapper;
import org.springframework.data.mongodb.core.convert.MappingMongoConverter;
import org.springframework.data.mongodb.core.index.IndexResolver;
import org.springframework.data.mongodb.core.validation.Validator;
import org.springframework.stereotype.Component;
import pe.edu.vallegrande.vgmsalerts.domain.port.out.DatabaseSchemaRepositoryPort;
import pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.out.persistence.mongodb.document.AlertDocument;
import pe.edu.vallegrande.vgmsalerts.infrastructure.adapter.out.persistence.mongodb.document.AuditLogDocument;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.time.Duration;

/**
 * MongoDB persistence hardening adapter for vg-ms-alerts.
 * Disables Spring Data _class type metadata, applies strict schema validation on {@code audit_logs},
 * and initializes document indexes on startup for {@code alerts} and {@code audit_logs}.
 * Legacy data cleanup is an explicit migration, never an implicit startup write.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class MongoSchemaPersistenceAdapter implements DatabaseSchemaRepositoryPort {

    public static final String AUDIT_LOGS_COLLECTION = "audit_logs";

    private final ReactiveMongoTemplate mongoTemplate;

    @Bean
    public static BeanPostProcessor noTypeKeyMongoConverter() {
        return new BeanPostProcessor() {
            @Override
            public Object postProcessAfterInitialization(Object bean, String beanName) {
                if (bean instanceof MappingMongoConverter converter) {
                    converter.setTypeMapper(new DefaultMongoTypeMapper(null));
                }
                return bean;
            }
        };
    }

    @Override
    public Mono<Void> initializeIndexes() {
        IndexResolver resolver = IndexResolver.create(mongoTemplate.getConverter().getMappingContext());
        return applyAuditLogsValidator()
                .then(ensureDocumentIndexes(resolver, AlertDocument.class))
                .then(ensureDocumentIndexes(resolver, AuditLogDocument.class))
                .timeout(Duration.ofSeconds(15))
                .doOnSuccess(v -> log.info("[MONGO INIT] MongoDB validators and indexes verified successfully"))
                .onErrorMap(ex -> new IllegalStateException(
                        "MongoDB initialization failed: " + ex.getClass().getSimpleName(), ex));
    }

    private Mono<Void> ensureDocumentIndexes(IndexResolver resolver, Class<?> documentClass) {
        var indexOps = mongoTemplate.indexOps(documentClass);
        return Flux.fromIterable(resolver.resolveIndexFor(documentClass))
                .flatMap(index -> {
                    Mono<String> ensured = indexOps.ensureIndex(index);
                    return (ensured != null ? ensured : Mono.<String>empty())
                            .doOnError(ex -> log.warn("[MONGO INIT] Unable to create index {}: {}",
                                    index.getIndexKeys(), ex.getMessage()));
                })
                .then();
    }

    private Mono<Void> applyAuditLogsValidator() {
        Mono<Boolean> existsMono = mongoTemplate.collectionExists(AUDIT_LOGS_COLLECTION);
        Document schema = loadSchema("mongo/audit_logs.schema.json");
        return existsMono.flatMap(exists -> {
            if (Boolean.TRUE.equals(exists)) {
                Mono<Document> cmd = mongoTemplate.executeCommand(new Document("collMod", AUDIT_LOGS_COLLECTION)
                        .append("validator", schema)
                        .append("validationLevel", "strict")
                        .append("validationAction", "error"));
                return cmd != null ? cmd.then() : Mono.empty();
            }
            Mono<?> created = mongoTemplate.createCollection(AUDIT_LOGS_COLLECTION, CollectionOptions.empty()
                    .validator(Validator.document(schema))
                    .strictValidation()
                    .failOnValidationError());
            return created != null ? created.then() : Mono.empty();
        });
    }

    static Document loadSchema(String classpathLocation) {
        try {
            String raw = new ClassPathResource(classpathLocation).getContentAsString(StandardCharsets.UTF_8);
            return Document.parse(raw);
        } catch (IOException ex) {
            throw new UncheckedIOException("Failed to load MongoDB JSON schema: " + classpathLocation, ex);
        }
    }
}
