import { useContext } from "react";

import { NotificationsContext } from "@/src/store/notifications.store";

/** Bandeja de notificaciones, su estado de carga y el último evento de un incidente. */
export function useNotificationInbox() {
  const context = useContext(NotificationsContext);
  if (!context) throw new Error("useNotificationInbox debe usarse dentro de NotificationsProvider.");
  return context;
}
