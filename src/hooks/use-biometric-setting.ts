import { useEffect, useState } from "react";

import { useToast } from "@/src/components/common";
import { useAuth } from "@/src/hooks/use-auth";
import { confirmUserAction } from "@/src/utils/alert-dialog";
import {
  authenticateWithBiometrics,
  getBiometricCapabilities,
  getBiometricSavedDni,
  isBiometricsEnabled,
  setBiometricsEnabled,
} from "@/src/utils/biometric-auth";

/** Ingreso con huella/rostro en este teléfono: activar, desactivar o transferir desde otra cuenta. */
export function useBiometricSetting(profileDni?: string) {
  const { syncBiometricSession } = useAuth();
  const { showToast } = useToast();
  const [bioEnabled, setBioEnabled] = useState(false);
  const [biometricLabel, setBiometricLabel] = useState("Huella digital");
  const [bioSupported, setBioSupported] = useState(false);
  const [savedBioDni, setSavedBioDni] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [enabled, caps, savedDni] = await Promise.all([
          isBiometricsEnabled(),
          getBiometricCapabilities(),
          getBiometricSavedDni(),
        ]);
        if (mounted) {
          setBioEnabled(enabled);
          setBiometricLabel(caps.biometricLabel);
          setBioSupported(caps.hasHardware);
          setSavedBioDni(savedDni);
        }
      } catch {
        // En caso de error, mantener valores por defecto
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const isLinkedToCurrent = Boolean(
    bioEnabled && savedBioDni && profileDni && savedBioDni === profileDni,
  );
  const isAnotherAccountLinked = Boolean(
    bioEnabled && savedBioDni && profileDni && savedBioDni !== profileDni,
  );

  const handleToggleBiometrics = async () => {
    // Caso 1: Esta cuenta actual tiene la huella vinculada -> permite desactivarla
    if (isLinkedToCurrent) {
      confirmUserAction(
        "Desactivar biometría",
        `¿Deseas desactivar el inicio de sesión con ${biometricLabel.toLowerCase()} para tu cuenta?`,
        async () => {
          await setBiometricsEnabled(false);
          setBioEnabled(false);
          setSavedBioDni(null);
          showToast({
            message: `El ingreso con ${biometricLabel.toLowerCase()} fue desactivado.`,
            title: "Seguridad actualizada",
            type: "info",
          });
        },
        { confirmText: "Desactivar", cancelText: "Cancelar" },
      );
      return;
    }

    const caps = await getBiometricCapabilities();
    if (!caps.hasHardware) {
      showToast({
        message: "Este dispositivo no cuenta con sensor biométrico.",
        title: "No compatible",
        type: "error",
      });
      return;
    }
    if (!caps.isEnrolled) {
      showToast({
        message: "No tienes huellas registradas en los ajustes de seguridad de tu celular.",
        title: "Huella no configurada",
        type: "error",
      });
      return;
    }

    // Caso 2: Otra cuenta distinta ya tiene la huella vinculada a este celular
    if (isAnotherAccountLinked) {
      confirmUserAction(
        "Dispositivo ya vinculado",
        `Este teléfono ya tiene el ingreso con huella activo para la cuenta con DNI ${savedBioDni}.\n\nPara transferir la vinculación a tu cuenta (${profileDni}), el propietario del teléfono debe autorizar el cambio con su ${biometricLabel.toLowerCase()}.`,
        async () => {
          const result = await authenticateWithBiometrics({
            promptMessage: `El propietario debe confirmar con su ${biometricLabel.toLowerCase()} para transferir el acceso`,
          });
          if (result.success) {
            await setBiometricsEnabled(true);
            if (profileDni) {
              await syncBiometricSession(profileDni);
              setSavedBioDni(profileDni);
            }
            setBioEnabled(true);
            showToast({
              message: `¡Vinculación transferida! Ahora tu cuenta accede con ${biometricLabel.toLowerCase()}.`,
              title: "Dispositivo transferido",
              type: "success",
            });
          } else if (result.error && result.error !== "Autenticación cancelada.") {
            showToast({
              message: result.error,
              title: "No autorizado",
              type: "error",
            });
          }
        },
        { confirmText: "Autorizar con huella", cancelText: "Cancelar" },
      );
      return;
    }

    // Caso 3: No hay ninguna cuenta vinculada actualmente -> activación inicial
    confirmUserAction(
      `Activar ${biometricLabel}`,
      `Se solicitará validar tu ${biometricLabel.toLowerCase()} para activar el acceso rápido en este teléfono.`,
      async () => {
        const result = await authenticateWithBiometrics({
          promptMessage: `Confirma tu ${biometricLabel.toLowerCase()} para activar el acceso rápido`,
        });
        if (result.success) {
          await setBiometricsEnabled(true);
          if (profileDni) {
            await syncBiometricSession(profileDni);
            setSavedBioDni(profileDni);
          }
          setBioEnabled(true);
          showToast({
            message: `¡Listo! Ahora puedes ingresar con tu ${biometricLabel.toLowerCase()}.`,
            title: "Activación exitosa",
            type: "success",
          });
        } else if (result.error && result.error !== "Autenticación cancelada.") {
          showToast({
            message: result.error,
            title: "No se pudo activar",
            type: "error",
          });
        }
      },
      { confirmText: "Continuar", cancelText: "Cancelar" },
    );
  };

  return {
    biometricLabel,
    bioSupported,
    savedBioDni,
    isLinkedToCurrent,
    isAnotherAccountLinked,
    handleToggleBiometrics,
  };
}
