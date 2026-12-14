import { router } from "expo-router";
import { useEffect, useState } from "react";

import { useAuth } from "@/src/hooks/use-auth";
import { ApiError } from "@/src/services/api";
import type { AccountBlockInfo } from "@/src/types";
import { parseAccountAccessError } from "@/src/utils/penalty";
import { type LoginFormErrors, validateLoginForm } from "@/src/utils/validators";
import {
  getBiometricCapabilities,
  getBiometricSavedDni,
  hasSavedBiometricSession,
} from "@/src/utils/biometric-auth";
import { savePendingRegistration } from "@/src/utils/pending-registration-storage";

/** Ingreso con DNI y contraseña o biometría; deriva cuentas pendientes y muestra castigos. */
export function useLoginForm() {
  const { login, loginWithBiometrics } = useAuth();
  const [dni, setDni] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<LoginFormErrors>({});
  const [feedback, setFeedback] = useState("");
  const [penaltyBlock, setPenaltyBlock] = useState<AccountBlockInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricLabel, setBiometricLabel] = useState("Huella digital");
  const [biometricLoading, setBiometricLoading] = useState(false);
  const [savedBioDni, setSavedBioDni] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [hasSession, capabilities, savedDni] = await Promise.all([
          hasSavedBiometricSession(),
          getBiometricCapabilities(),
          getBiometricSavedDni(),
        ]);
        if (mounted) {
          const isReady = hasSession && capabilities.hasHardware && capabilities.isEnrolled;
          setBiometricAvailable(isReady);
          setBiometricLabel(capabilities.biometricLabel);
          if (savedDni) {
            setSavedBioDni(savedDni);
            setDni((prev) => prev || savedDni);
          }
        }
      } catch {
        // En caso de error, la biometría queda inactiva
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const isDniMatchingSaved = !dni.trim() || (savedBioDni && dni.trim() === savedBioDni);
  const showBiometricButton = biometricAvailable && isDniMatchingSaved;
  const isDifferentAccount =
    biometricAvailable &&
    Boolean(savedBioDni) &&
    dni.trim().length === 8 &&
    dni.trim() !== savedBioDni;

  const handleBiometricLogin = async () => {
    setFeedback("");
    setPenaltyBlock(null);
    setBiometricLoading(true);
    if (savedBioDni) {
      setDni(savedBioDni);
    }
    try {
      const result = await loginWithBiometrics();
      if (!result.success && result.error && result.error !== "Autenticación cancelada.") {
        setFeedback(result.error);
      }
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Error al autenticar con biometría.");
    } finally {
      setBiometricLoading(false);
    }
  };

  const handleLogin = async () => {
    setFeedback("");
    setPenaltyBlock(null);

    const validationErrors = validateLoginForm(dni, password);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});

    try {
      setLoading(true);
      await login({ dni: dni.trim(), password });
    } catch (error) {
      if (error instanceof ApiError && (error.code === "CUENTA_PENDIENTE" || error.code === "CUENTA_RECHAZADA")) {
        await savePendingRegistration(dni.trim(), password);
        router.push("/register-pending");
        return;
      }
      const message =
        error instanceof Error ? error.message : "No se pudo iniciar sesión.";
      const penaltyError = parseAccountAccessError(message);
      if (penaltyError) {
        setPenaltyBlock(penaltyError);
      } else {
        setFeedback(message);
      }
    } finally {
      setLoading(false);
    }
  };

  return {
    dni,
    setDni,
    password,
    setPassword,
    errors,
    setErrors,
    feedback,
    penaltyBlock,
    setPenaltyBlock,
    loading,
    biometricLabel,
    biometricLoading,
    savedBioDni,
    showBiometricButton,
    isDifferentAccount,
    handleBiometricLogin,
    handleLogin,
  };
}
