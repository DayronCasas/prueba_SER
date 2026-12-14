# prueba_SER

Fragmentos del backend `vg-ms-alerts` y de la aplicación mobile con comentarios para explicar la seguridad en la exposición.

## Backend: OWASP API Security

- `vg-ms-alerts/.../AlertQueryService.java`: API1/BOLA, valida propietario y organización antes de devolver una alerta.
- `vg-ms-alerts/.../SecurityConfig.java`: API5, aplica roles por endpoint; API2, valida el JWT, el emisor y la audiencia.
- `vg-ms-alerts/.../AlertDtoMapper.java`: API3, toma identidad y organización del contexto autenticado y no del JSON enviado.

## Mobile: manejo de sesión

- `mobile/src/services/api/api-client.ts`: adjunta el JWT como Bearer en las solicitudes.
- `mobile/src/store/auth.store.tsx`: persiste y elimina la sesión local.
- `mobile/src/utils/storage.ts`: usa Expo SecureStore en iOS/Android y AsyncStorage en web.
- `mobile/app/(alerts)/_layout.tsx`: redirige si no hay sesión; la autorización real se valida en el backend.

Este repositorio contiene únicamente los archivos comentados para la presentación; no es una copia completa ni ejecutable de ambos proyectos.
