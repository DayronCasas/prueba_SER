/**
 * Permite inyectar `EXPO_PUBLIC_BASE_PATH` en el build Docker cuando la app
 * se sirve bajo un subpath (ej. https://lab.vallegrande.edu.pe/mobile-seguro-app).
 *
 * Si el dominio apunta a la raíz `/`, dejar vacío o no definir la variable.
 */
const appJson = require("./app.json");
const brandColors = require("./src/constants/brand-colors.json");

let basePath = (process.env.EXPO_PUBLIC_BASE_PATH ?? "").trim();
basePath = basePath.replace(/\/$/, "");
if (basePath && !basePath.startsWith("/")) {
  basePath = `/${basePath}`;
}

module.exports = {
  expo: {
    ...appJson.expo,
    plugins: [
      ...(appJson.expo.plugins || []),
      [
        "expo-splash-screen",
        {
          image: "./assets/images/splash.png",
          imageWidth: 200,
          resizeMode: "contain",
          backgroundColor: brandColors.navy,
          dark: { backgroundColor: brandColors.navy },
        },
      ],
      [
        "expo-audio",
        {
          microphonePermission: "Cañete Seguro usa el micrófono para grabar audios y videos como evidencia de la emergencia.",
        },
      ],
      [
        "expo-image-picker",
        {
          cameraPermission: "Cañete Seguro usa la cámara para tu selfie de registro y para fotos o videos de la emergencia.",
          photosPermission: "Cañete Seguro accede a tus fotos para adjuntarlas como evidencia de la emergencia.",
          microphonePermission: "Cañete Seguro usa el micrófono para grabar audios y videos como evidencia de la emergencia.",
        },
      ],
      "expo-video",
      "expo-asset",
      "expo-notifications"
    ],
    
    ios: {
      ...appJson.expo.ios,
      bundleIdentifier: "pe.edu.vallegrande.caneteseguro",
    },
    android: {
      package: "pe.edu.vallegrande.caneteseguro",
      // Almacenamiento: expo-image-picker declara lo que necesita en Android <= 12; el selector de fotos de Android 13+ no pide permisos.
      permissions: ["CAMERA", "POST_NOTIFICATIONS"],
    },
    experiments: {
      ...appJson.expo.experiments,
      baseUrl: basePath,
    },
    extra: {
      eas: {
        projectId: "43cd322d-2c3e-4811-aaee-6185f98ad18e"
      }
    },
  }
};
