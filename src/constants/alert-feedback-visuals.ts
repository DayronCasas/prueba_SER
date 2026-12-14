import { Ionicons } from "@expo/vector-icons";

import { Theme } from "@/src/constants/theme";

export type AlertFeedbackAction =
  | "created"
  | "updated"
  | "cancelled"
  | "createError"
  | "updateError"
  | "cancelError"
  | "editExpired"
  | "warning";

type AlertFeedbackVisual = {
  accent: string;
  badgeBg: string;
  icon: keyof typeof Ionicons.glyphMap;
};

/** Iconos y colores distintos por acción sobre alertas */
export const ALERT_FEEDBACK_VISUALS: Record<AlertFeedbackAction, AlertFeedbackVisual> = {
  created: {
    icon: "checkmark-circle",
    accent: Theme.colors.success,
    badgeBg: Theme.colors.successSoft,
  },
  updated: {
    icon: "create-outline",
    accent: Theme.colors.primary,
    badgeBg: Theme.colors.primarySoft,
  },
  cancelled: {
    icon: "ban-outline",
    accent: Theme.colors.textTertiary,
    badgeBg: Theme.colors.surfaceNeutral,
  },
  createError: {
    icon: "alert-circle",
    accent: Theme.colors.emergency,
    badgeBg: Theme.colors.emergencySoft,
  },
  updateError: {
    icon: "sync-outline",
    accent: Theme.colors.danger,
    badgeBg: Theme.colors.dangerSoft,
  },
  cancelError: {
    icon: "close-circle",
    accent: Theme.colors.danger,
    badgeBg: Theme.colors.dangerSoft,
  },
  editExpired: {
    icon: "time-outline",
    accent: Theme.colors.warning,
    badgeBg: Theme.colors.warningSoft,
  },
  warning: {
    icon: "warning-outline",
    accent: Theme.colors.accentDark,
    badgeBg: Theme.colors.accentSoft,
  },
};
