import { useAudioPlayer } from "expo-audio";
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Haptics from "expo-haptics";
import * as Notifications from "expo-notifications";
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import { Platform } from "react-native";

import { useToast } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";
import { useAuth } from "@/src/hooks/use-auth";
import { NotificationService, toLoadError } from "@/src/services/api";
import { getActiveChatIncidentId } from "@/src/store/active-chat.store";
import type { LoadError, NotificationEventDto } from "@/src/types";
import { optionalString } from "@/src/utils/contract";
import {
  navigateFromNotification,
  playWebAudioChime,
  resolveNotificationVisual,
} from "@/src/utils/notification-feedback";

const NOTIFICATION_SOUND = require("@/assets/sounds/notification.wav");

// Show system notification only when app is backgrounded/inactive; foreground uses our interactive AppToast
if (Platform.OS !== "web") {
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });
  } catch {
    // Safe fallback if native module is unavailable
  }
}

type NotificationsContextValue = {
  notifications: NotificationEventDto[];
  unreadCount: number;
  loading: boolean;
  error: LoadError | null;
  lastIncidentEvent: NotificationEventDto | null;
  refreshNotifications: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
};

/** Se consume con `useNotificationInbox`. */
export const NotificationsContext = createContext<NotificationsContextValue | null>(null);

export function NotificationsProvider({ children }: PropsWithChildren) {
  const { isAuthenticated, token } = useAuth();
  const { showToast } = useToast();
  const player = useAudioPlayer(NOTIFICATION_SOUND);

  const [notifications, setNotifications] = useState<NotificationEventDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<LoadError | null>(null);
  const [lastIncidentEvent, setLastIncidentEvent] = useState<NotificationEventDto | null>(null);

  const registeredPushTokenRef = useRef<string | null>(null);
  const lastAuthTokenRef = useRef<string | null>(null);

  const triggerFeedback = useCallback(() => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    }
    try {
      player.seekTo(0);
      player.play();
    } catch {
      if (Platform.OS === "web") {
        playWebAudioChime();
      }
    }
  }, [player]);

  const refreshNotifications = useCallback(async () => {
    setError(null);
    if (!token) {
      setNotifications([]);
      return;
    }
    setLoading(true);
    try {
      const items = await NotificationService.getNotifications(token);
      setNotifications(items.slice(0, 50));
    } catch (requestError) {
      setError(toLoadError(requestError));
    } finally {
      setLoading(false);
    }
  }, [token]);

  const markAsRead = useCallback(
    async (id: string) => {
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
      if (!token) return;
      try {
        await NotificationService.markAsRead(id, token);
      } catch {
        // Optimistic state preserved
      }
    },
    [token],
  );

  const markAllAsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    if (!token) return;
    try {
      await NotificationService.markAllAsRead(token);
    } catch {
      // Optimistic state preserved
    }
  }, [token]);

  // 1. Initial fetch & logout cleanup
  useEffect(() => {
    if (isAuthenticated && token) {
      lastAuthTokenRef.current = token;
      refreshNotifications();
      return;
    }

    // Unregister push token cleanly on logout if we still have previous auth token
    const prevAuth = lastAuthTokenRef.current;
    const pushToken = registeredPushTokenRef.current;
    if (prevAuth && pushToken) {
      NotificationService.unregisterDevicePush(prevAuth, pushToken).catch(() => undefined);
      registeredPushTokenRef.current = null;
    }
    lastAuthTokenRef.current = null;
    setNotifications([]);
    setError(null);
    setLastIncidentEvent(null);
  }, [isAuthenticated, token, refreshNotifications]);

  // 2. Expo Push Token registration + background tap deep-linking
  useEffect(() => {
    if (!isAuthenticated || !token || Platform.OS === "web") return;

    let cancelled = false;
    (async () => {
      try {
        if (Platform.OS === "android") {
          await Notifications.setNotificationChannelAsync("emergencies", {
            name: "Alertas de Emergencia",
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            sound: "default",
            lightColor: Theme.colors.emergency,
          });
        }

        if (!Device.isDevice) {
          return;
        }

        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;
        if (existingStatus !== "granted") {
          const { status } = await Notifications.requestPermissionsAsync();
          finalStatus = status;
        }
        if (finalStatus !== "granted" || cancelled) {
          return;
        }

        const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
        if (!projectId) {
          return;
        }

        const tokenResponse = await Notifications.getExpoPushTokenAsync({ projectId });
        const expoPushToken = tokenResponse?.data;
        if (!expoPushToken || cancelled) {
          return;
        }

        const platform = Platform.OS === "ios" ? "IOS" : "ANDROID";
        await NotificationService.registerDevicePush(
          token,
          expoPushToken,
          platform,
          Device.modelName || undefined,
        );
        registeredPushTokenRef.current = expoPushToken;
      } catch {
        // Non-blocking: SSE foreground notifications continue working even in Expo Go / emulator
      }
    })();

    const responseSub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data ?? {};
      navigateFromNotification({
        type: optionalString(data, "type"),
        incidentId: optionalString(data, "incidentId"),
      });
    });

    return () => {
      cancelled = true;
      responseSub.remove();
    };
  }, [isAuthenticated, token]);

  // 3. Live SSE stream (the API client reconnects it)
  useEffect(() => {
    if (!isAuthenticated || !token) return;

    return NotificationService.listenToLiveNotifications(token, (data) => {
      if (data.type === "ENTITY_CHAT_MESSAGE") return;
      if (data.type === "INCIDENT_CHAT_MESSAGE" && data.roomType?.toUpperCase() === "TACTICAL") return;

      const received: NotificationEventDto = {
        ...data,
        createdAt: data.createdAt || new Date().toISOString(),
      };

      const isChat = received.type === "INCIDENT_CHAT_MESSAGE";
      const activeChatId = getActiveChatIncidentId();
      const suppressToast = isChat && Boolean(activeChatId) && activeChatId === received.incidentId;

      setNotifications((prev) =>
        [
          { ...received, read: suppressToast ? true : received.read },
          ...prev.filter((item) => item.id !== received.id),
        ].slice(0, 50),
      );

      if (!isChat) {
        setLastIncidentEvent(received);
      }

      if (suppressToast) {
        if (received.id) {
          NotificationService.markAsRead(received.id, token).catch(() => undefined);
        }
        return;
      }

      const visual = resolveNotificationVisual(received.type);
      const etaMinutes = received.metadata?.estimatedMinutes;
      const etaSuffix =
        etaMinutes !== undefined && received.type === "UNIT_DISPATCHED" ? ` · ETA ~${etaMinutes} min` : "";

      triggerFeedback();
      showToast({
        title: `${received.title || "Actualización de emergencia"}${etaSuffix}`,
        message: received.message,
        type: visual.toastType,
        duration: 5500,
        visual: {
          accent: visual.accent,
          badgeBg: visual.badgeBg,
          icon: visual.icon,
        },
        onPress: () => {
          if (received.id) {
            markAsRead(received.id);
          }
          navigateFromNotification(received);
        },
      });
    });
  }, [isAuthenticated, token, showToast, triggerFeedback, markAsRead]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const value = useMemo<NotificationsContextValue>(
    () => ({
      notifications,
      unreadCount,
      loading,
      error,
      lastIncidentEvent,
      refreshNotifications,
      markAsRead,
      markAllAsRead,
    }),
    [notifications, unreadCount, loading, error, lastIncidentEvent, refreshNotifications, markAsRead, markAllAsRead],
  );

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}
