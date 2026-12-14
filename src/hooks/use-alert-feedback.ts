import { useCallback, useMemo } from "react";

import { useToast } from "@/src/components/common";
import { ALERT_FEEDBACK_VISUALS, type AlertFeedbackAction } from "@/src/constants/alert-feedback-visuals";

type ToastType = "success" | "error" | "info" | "warning";

const ACTION_TYPE: Record<AlertFeedbackAction, ToastType> = {
  created: "success",
  updated: "info",
  cancelled: "info",
  createError: "error",
  updateError: "error",
  cancelError: "error",
  editExpired: "warning",
  warning: "warning",
};

/** Toasts Sileo con icono y color por acción */
export function useAlertFeedback() {
  const { showToast } = useToast();

  const showActionToast = useCallback(
    (
      action: AlertFeedbackAction,
      title: string,
      message?: string,
      duration = 4500,
    ) => {
      showToast({
        duration,
        message,
        title,
        type: ACTION_TYPE[action],
        visual: ALERT_FEEDBACK_VISUALS[action],
      });
    },
    [showToast],
  );

  const notifyCreated = useCallback(() => {
    showActionToast(
      "created",
      "Alerta enviada",
      "Tu reporte fue registrado. Las entidades están siendo notificadas.",
      5500,
    );
  }, [showActionToast]);

  const notifyUpdated = useCallback(() => {
    showActionToast(
      "updated",
      "Alerta actualizada",
      "Los cambios se guardaron correctamente.",
    );
  }, [showActionToast]);

  const notifyCancelled = useCallback(() => {
    showActionToast(
      "cancelled",
      "Alerta cancelada",
      "El reporte quedó marcado como cancelado.",
    );
  }, [showActionToast]);

  const notifyCreateError = useCallback(
    (message?: string) => {
      showActionToast(
        "createError",
        "No se pudo enviar la alerta",
        message ?? "Revisa tu conexión e intenta de nuevo.",
      );
    },
    [showActionToast],
  );

  const notifyUpdateError = useCallback(() => {
    showActionToast(
      "updateError",
      "No se pudo actualizar",
      "Intenta de nuevo en unos segundos.",
    );
  }, [showActionToast]);

  const notifyCancelError = useCallback(() => {
    showActionToast(
      "cancelError",
      "No se pudo cancelar",
      "Intenta de nuevo en unos segundos.",
    );
  }, [showActionToast]);

  const notifyEditExpired = useCallback(() => {
    showActionToast(
      "editExpired",
      "Tiempo de edición agotado",
      "Solo puedes editar durante el primer minuto tras enviarla.",
    );
  }, [showActionToast]);

  const notifyWarning = useCallback(
    (title: string, message?: string) => {
      showActionToast("warning", title, message);
    },
    [showActionToast],
  );

  return useMemo(
    () => ({
      notifyCancelled,
      notifyCreateError,
      notifyCreated,
      notifyCancelError,
      notifyEditExpired,
      notifyUpdateError,
      notifyUpdated,
      notifyWarning,
    }),
    [
      notifyCancelled,
      notifyCreateError,
      notifyCreated,
      notifyCancelError,
      notifyEditExpired,
      notifyUpdateError,
      notifyUpdated,
      notifyWarning,
    ],
  );
}
