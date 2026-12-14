package pe.edu.vallegrande.vgmsalerts.domain.exception;

/**
 * Excepción de dominio lanzada cuando falla el registro persistente de auditoría.
 */
public class AuditFailureException extends RuntimeException {

    public AuditFailureException(String message, Throwable cause) {
        super(message, cause);
    }
}
