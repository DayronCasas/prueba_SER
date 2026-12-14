# Cañete Seguro — app ciudadana

App móvil (Expo SDK 54, React Native 0.81, Expo Router) para que el ciudadano reporte emergencias, siga la atención en tiempo real y converse con la central. Todo el tráfico pasa por el API Gateway de Cañete Seguro.

## Requisitos

- Node.js 20.19 o superior (la imagen Docker usa Node 22) y npm.
- Android: Android Studio con un emulador o un dispositivo con depuración USB.
- iOS: macOS con Xcode (solo para `npm run ios`).
- Builds en la nube: [EAS CLI](https://docs.expo.dev/build/setup/) (`npm i -g eas-cli`) y una sesión en el proyecto de Expo.

## Configuración

1. Instala las dependencias: `npm install`.
2. Copia `.env.example` a `.env.local` y completa los valores. `.env` y `.env.local` no se versionan.

| Variable | Uso |
| --- | --- |
| `EXPO_PUBLIC_API_URL` | URL del API Gateway. Sin valor se usa producción (`https://lab.vallegrande.edu.pe/canete-seguro`). Solo se acepta HTTPS, salvo un gateway en la red local (`http://192.168.x.x:9000`, `http://10.x.x.x`, `localhost`). |
| `GOOGLE_MAPS_API_KEY` | Clave de Google Maps para el mapa nativo de Android. No va en el código: se lee al generar la configuración (`app.config.js`). |
| `EXPO_PUBLIC_BASE_PATH` | Opcional, solo web: subruta donde se publica la app (ej. `/mobile-seguro-app`). |

Para probar con el gateway en tu computadora usa la IP LAN (el celular no resuelve `localhost`). Los builds de depuración permiten HTTP; los builds de release (APK de `preview`/`production`) solo HTTPS.

## Ejecutar

| Comando | Qué hace |
| --- | --- |
| `npm start` | Servidor de desarrollo de Expo (Expo Go o development build). |
| `npm run android` / `npm run ios` | Compila y abre la app nativa en el emulador o dispositivo. |
| `npm run web` | Versión web en el navegador. |

## Verificar

| Comando | Qué hace |
| --- | --- |
| `npm run typecheck` | Chequeo de tipos (`tsc --noEmit`, modo estricto). |
| `npm run lint` | ESLint con la configuración de Expo. |
| `npm test` | Pruebas con Jest (`jest-expo`). Los archivos viven en carpetas `__tests__/`. |

## Compilar

### Android / iOS con EAS

Perfiles de `eas.json`:

| Perfil | Resultado | API |
| --- | --- | --- |
| `development` | Development build (cliente de desarrollo). | Variables del entorno `development` de EAS. |
| `preview` | APK interno. | Producción (HTTPS). |
| `preview-local` | APK interno contra un gateway propio. | `EXPO_PUBLIC_API_URL` del entorno `development` de EAS. |
| `production` | Build de tienda con versión autoincremental. | Producción (HTTPS). |

Antes del primer build registra la clave de Maps (y, para `preview-local`, la URL del gateway) como variables de EAS:

```bash
eas env:create --name GOOGLE_MAPS_API_KEY --value <clave> --visibility secret --environment production --environment preview --environment development
eas env:create --name EXPO_PUBLIC_API_URL --value https://<tu-gateway> --environment development
eas build --profile preview --platform android
```

### Web (Docker + nginx)

```bash
npm run build:web        # genera dist/
docker build -t <usuario>/canete-seguro-mobile:<tag> .
```

El `Dockerfile` acepta `EXPO_PUBLIC_API_URL` y `EXPO_PUBLIC_BASE_PATH` como `--build-arg`.

## Estructura

| Carpeta | Contenido |
| --- | --- |
| `app/` | Rutas de Expo Router; cada archivo solo monta su pantalla. |
| `src/screens/` | Pantallas (composición y estado de presentación). |
| `src/components/common/` | Componentes reutilizables; se importan desde su `index.ts`. |
| `src/components/ui/` | Componentes propios de cada módulo (`auth/`, `chat/`, `emergency/`, `history/`, `home/`, `location-map/`, `penalty/`, `profile/`). |
| `src/hooks/` | Un hook por archivo (`use-{nombre}.ts`): flujos de pantalla y acceso al estado global. |
| `src/store/` | Estado global (`{nombre}.store.ts(x)`): sesión, castigos, notificaciones y chat abierto. |
| `src/services/api/` | `api-client.ts` y un `{entidad}.service.ts` por recurso; se importan desde su `index.ts`. |
| `src/types/` | Contratos y tipos de dominio (`{entidad}.types.ts`), exportados desde su `index.ts`. |
| `src/constants/` | Paleta (`colors.ts`; `brand-colors.json` tiene los colores que también usa `app.config.js`), tema (`theme.ts`), configuración de la API (`config.ts`) y catálogos. |
| `src/utils/` | Utilidades: `storage.ts` (almacenamiento seguro), `validators.ts` (formularios), `contract.ts` (datos externos). |
| `assets/` | Imágenes (`images/icon.png`, `images/splash.png`) y sonidos. |

Los archivos usan kebab-case y los nombres del código están en inglés. Solo quedan en español los valores externos:

- Los valores del backend (ej. `SEGURIDAD`, `TEXTO`, `EN_RUTA`) y los nombres antiguos de los campos de castigo, que se leen como respaldo.
- Las claves de almacenamiento ya usadas en los dispositivos. La cola de evidencias y el bloqueo de cuenta se guardan con campos en inglés, pero también se leen los campos en español de la versión anterior.

Los controles táctiles miden al menos 44 pt (`Theme.touch.minTarget` es 48) y declaran su `accessibilityRole`.

Todo el tráfico HTTP y SSE pasa por `api-client.ts`:

- `apiRequest`: API Gateway, con token, límite de tiempo y cierre de sesión ante un 401.
- `openEventStream`: SSE del gateway, con el mismo token y reconexión automática.
- `externalRequest`: servicios de terceros (Cloudinary, mapas), con límite de tiempo y sin token.

Cada petición recibe una función que valida la respuesta. Si falta un campo obligatorio, se lanza un `ApiError` con código `INVALID_RESPONSE`. Las pantallas muestran los errores de carga con `LoadErrorState`, que distingue la falta de conexión y permite reintentar.
