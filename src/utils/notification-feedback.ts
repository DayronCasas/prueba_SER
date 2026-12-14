import { Ionicons } from "@expo/vector-icons";
import { router, type Href } from "expo-router";

import { Theme } from "@/src/constants/theme";

declare global {
  interface Window {
    /** Nombre anterior de AudioContext en Safari. */
    webkitAudioContext?: typeof AudioContext;
  }
}

/** Campana corta con Web Audio (en web no hay sonido nativo de notificación). */
export function playWebAudioChime(): void {
  if (typeof window === "undefined") return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => undefined);
    }
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(784, now);
    osc.frequency.setValueAtTime(1046.5, now + 0.15);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);
  } catch {
    // Ignore browser autoplay block
  }
}

/** Icono, colores y tipo de toast según el tipo de evento. */
export function resolveNotificationVisual(type: string): {
  accent: string;
  badgeBg: string;
  icon: keyof typeof Ionicons.glyphMap;
  toastType: "info" | "success" | "warning";
} {
  switch (type) {
    case "INCIDENT_CHAT_MESSAGE":
      return { accent: Theme.tones.blue.fg, badgeBg: Theme.tones.blue.bg, icon: "chatbubbles", toastType: "info" };
    case "INCIDENT_TAKEN":
      return { accent: Theme.tones.sky.fg, badgeBg: Theme.tones.sky.bg, icon: "shield-checkmark", toastType: "info" };
    case "UNIT_DISPATCHED":
      return { accent: Theme.tones.green.fg, badgeBg: Theme.tones.green.bg, icon: "car-sport", toastType: "success" };
    case "UNIT_STATUS_UPDATED":
      return { accent: Theme.tones.amber.fg, badgeBg: Theme.tones.amber.bg, icon: "navigate", toastType: "warning" };
    case "INCIDENT_CLOSED":
      return { accent: Theme.tones.lime.fg, badgeBg: Theme.tones.lime.bg, icon: "checkmark-done-circle", toastType: "success" };
    default:
      return { accent: Theme.tones.blue.fg, badgeBg: Theme.tones.blue.bg, icon: "notifications", toastType: "info" };
  }
}

/** Al tocar una notificación: chat del incidente o bandeja de notificaciones. */
export function navigateFromNotification(data: { type?: string; incidentId?: string }) {
  if (data.type === "INCIDENT_CHAT_MESSAGE" && data.incidentId) {
    router.push({ pathname: "/chat", params: { incidentId: data.incidentId } } as Href);
    return;
  }
  router.push("/notifications" as Href);
}
