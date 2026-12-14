# prueba_SER

Repositorio de presentación para el proyecto Cañete Seguro.

## Backend completo: `vg-ms-alerts`

El directorio `vg-ms-alerts/` contiene el microservicio completo y sus archivos versionados: código, pruebas, Docker, documentación y configuración de CI. La configuración personal `.env` no se incluye; usa `.env.example` como referencia.

OWASP y seguridad: revisa `vg-ms-alerts/src/main/java/pe/edu/vallegrande/vgmsalerts/application/usecase/AlertQueryService.java`, `.../infrastructure/security/SecurityConfig.java` y `.../infrastructure/adapter/in/rest/mapper/AlertDtoMapper.java`.

## Mobile

El directorio `mobile/` contiene por ahora los archivos comentados que sirven para presentar el manejo de sesión y el envío del token. El proyecto mobile completo se subirá al repositorio y rama que indique el usuario.
