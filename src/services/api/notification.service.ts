import { API_PATHS } from "@/src/constants/config";
import type { NotificationEventDto } from "@/src/types";
import {
  optionalNumber,
  optionalObject,
  optionalString,
  parseList,
  requireObject,
  requireString,
} from "@/src/utils/contract";
import { apiRequest, ignoreBody, openEventStream } from "./api-client";

const basePath = API_PATHS.notifications;

function parseNotification(payload: unknown): NotificationEventDto {
  const data = requireObject(payload, "notificación");
  const metadata = optionalObject(data, "metadata");
  return {
    id: optionalString(data, "id") ?? "",
    type: requireString(data, "type"),
    title: optionalString(data, "title") ?? "",
    message: optionalString(data, "message"),
    incidentId: optionalString(data, "incidentId"),
    trackingCode: optionalString(data, "trackingCode"),
    roomType: optionalString(data, "roomType"),
    metadata: metadata && {
      estimatedMinutes: optionalNumber(metadata, "estimatedMinutes"),
      distanceKm: optionalNumber(metadata, "distanceKm"),
      unitIdentifier: optionalString(metadata, "unitIdentifier"),
    },
    read: data.read === true,
    createdAt: optionalString(data, "createdAt"),
  };
}

export const NotificationService = {
  getNotifications: (token: string): Promise<NotificationEventDto[]> =>
    apiRequest(basePath, (payload) => parseList(payload, parseNotification, "notificaciones"), {
      method: "GET",
      token,
    }),

  markAsRead: (id: string, token: string): Promise<void> =>
    apiRequest(`${basePath}/${id}/read`, ignoreBody, { method: "PATCH", token, body: JSON.stringify({}) }),

  markAllAsRead: (token: string): Promise<void> =>
    apiRequest(`${basePath}/read-all`, ignoreBody, { method: "PATCH", token }),

  registerDevicePush: (
    token: string,
    pushToken: string,
    platform: "ANDROID" | "IOS" | "WEB" | "UNKNOWN",
    deviceName?: string,
  ): Promise<void> =>
    apiRequest(`${basePath}/devices`, ignoreBody, {
      method: "POST",
      token,
      body: JSON.stringify({ token: pushToken, platform, deviceName }),
    }),

  unregisterDevicePush: (token: string, pushToken: string): Promise<void> =>
    apiRequest(`${basePath}/devices?token=${encodeURIComponent(pushToken)}`, ignoreBody, {
      method: "DELETE",
      token,
    }),

  /** Notificaciones en vivo; devuelve la función que cierra el stream. */
  listenToLiveNotifications: (token: string, onEvent: (notification: NotificationEventDto) => void) =>
    openEventStream(`${basePath}/stream`, {
      token,
      event: "notification-event",
      parse: parseNotification,
      onEvent,
    }),
};
