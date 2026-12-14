import type { AccountBlockInfo, PenaltyApiResponse, PenaltyAuthErrorInfo, PenaltyState } from "@/src/types";

export const PENALTY_LEVEL = {
  NONE: 0,
  WARNING: 1,
  TEMPORARY_BLOCK: 2,
  PERMANENT_BLOCK: 3,
} as const;

export function penaltyLevelLabel(level: number): string {
  switch (level) {
    case PENALTY_LEVEL.WARNING:
      return "Aviso";
    case PENALTY_LEVEL.TEMPORARY_BLOCK:
      return "Bloqueo temporal";
    case PENALTY_LEVEL.PERMANENT_BLOCK:
      return "Bloqueo permanente";
    default:
      return "Sin castigo";
  }
}

/** Estado de castigo a partir de la respuesta del API. */
export function buildPenaltyStateFromApi(c: PenaltyApiResponse): PenaltyState {
  const level = c.penaltyLevel;
  const temporaryBlockActive =
    level === PENALTY_LEVEL.TEMPORARY_BLOCK &&
    !!c.temporaryBlockEndDate &&
    new Date(c.temporaryBlockEndDate) > new Date();
  const blockActive =
    c.blockActive ||
    c.permanentlySuspended ||
    level >= PENALTY_LEVEL.PERMANENT_BLOCK ||
    temporaryBlockActive;
  const accessAllowed = c.accessAllowed && !blockActive;

  return {
    level,
    levelLabel: c.levelLabel,
    reason: c.lastPenaltyReason?.trim() || null,
    blockEndDate: c.temporaryBlockEndDate,
    blockActive,
    accessAllowed,
    accumulatedWarnings: c.accumulatedWarnings,
  };
}

export function buildAccountBlockFromStatus(status: PenaltyState): AccountBlockInfo {
  const isPermanent = status.level === PENALTY_LEVEL.PERMANENT_BLOCK;
  const formattedDate = formatPenaltyDate(status.blockEndDate);

  return {
    kind: isPermanent ? "permanent" : "temporary",
    title: isPermanent ? "Cuenta bloqueada permanentemente" : "Cuenta bloqueada temporalmente",
    message: isPermanent
      ? "Tu acceso a Cañete Seguro fue suspendido de forma definitiva por incumplimiento de las normas de uso."
      : formattedDate
        ? `No puedes usar la aplicación hasta el ${formattedDate}.`
        : "Tu cuenta está bloqueada temporalmente por incumplimiento de las normas de uso.",
    reason: status.reason,
    endDate: status.blockEndDate,
  };
}

export function penaltyWarningMessage(status: PenaltyState): { title: string; body: string } {
  const warnings = status.accumulatedWarnings;
  const label = status.levelLabel.toLowerCase();

  switch (status.level) {
    case PENALTY_LEVEL.PERMANENT_BLOCK:
      return {
        title: "Cuenta bloqueada permanentemente",
        body:
          "Tu acceso a Cañete Seguro fue suspendido de forma definitiva. Contacta a la municipalidad si necesitas más información.",
      };
    case PENALTY_LEVEL.TEMPORARY_BLOCK: {
      const end = formatPenaltyDate(status.blockEndDate);
      return {
        title: "Bloqueo temporal activo",
        body: end
          ? `Tu cuenta está sancionada con ${label} hasta el ${end}. No podrás reportar emergencias mientras dure el bloqueo.`
          : `Tu cuenta está sancionada con ${label}. No podrás reportar emergencias mientras dure el bloqueo.`,
      };
    }
    case PENALTY_LEVEL.WARNING:
    default:
      return {
        title: `Advertencia por uso indebido (nivel ${status.level})`,
        body:
          warnings > 0
            ? `Recibiste un ${label}. Llevas ${warnings} advertencia(s) acumulada(s). Puedes seguir usando la app, pero un nuevo incumplimiento puede escalar tu sanción.`
            : `Recibiste un ${label}. Puedes seguir usando la app, pero un nuevo incumplimiento puede escalar tu sanción.`,
      };
  }
}

/** El nivel 2 se conserva al vencer el bloqueo (define la siguiente sanción): por sí solo no bloquea. */
export function shouldBlockAccess(status: PenaltyState): boolean {
  return status.blockActive || !status.accessAllowed;
}

export function shouldShowWarning(status: PenaltyState): boolean {
  return status.level === PENALTY_LEVEL.WARNING && status.accessAllowed;
}

export function penaltyWarningKey(status: PenaltyState): string {
  return `${status.accumulatedWarnings}:${status.reason ?? ""}:${status.level}`;
}

export function formatPenaltyDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const REASON_REGEX = /(?:Motivo:\s*)(.+)$/i;
const TEMPORARY_DATE_REGEX = /hasta\s+(.+?)(?:\.\s*Motivo:|$)/i;

export function parsePenaltyAuthError(message: string): PenaltyAuthErrorInfo | null {
  const text = message.trim();
  if (!text) return null;

  const isPermanent =
    /bloqueo permanente|nivel 3/i.test(text) || /cuenta.*bloqueada permanentemente/i.test(text);
  const isTemporary = /bloqueo temporal|nivel 2/i.test(text);

  if (!isPermanent && !isTemporary) return null;

  const reasonMatch = text.match(REASON_REGEX);
  const reason = reasonMatch?.[1]?.trim() || null;
  const dateMatch = text.match(TEMPORARY_DATE_REGEX);
  const endDate = isTemporary ? dateMatch?.[1]?.trim() || null : null;

  if (isPermanent) {
    return {
      kind: "permanent",
      title: "Cuenta bloqueada permanentemente",
      message:
        "Tu acceso a Cañete Seguro fue suspendido de forma definitiva por incumplimiento de las normas de uso.",
      reason,
      endDate: null,
    };
  }

  return {
    kind: "temporary",
    title: "Cuenta bloqueada temporalmente",
    message: endDate
      ? `No puedes usar la aplicación hasta el ${formatPenaltyDate(endDate) ?? endDate}.`
      : "Tu cuenta está bloqueada temporalmente por incumplimiento de las normas de uso.",
    reason,
    endDate,
  };
}

/** Interpreta errores 401/403 del perfil (castigo, cuenta inactiva, acceso revocado). */
export function parseAccountAccessError(message: string): AccountBlockInfo | null {
  const penalty = parsePenaltyAuthError(message);
  if (penalty) return penalty;

  const text = message.trim();
  if (!text) return null;

  if (/inhabilitada|inactiva/i.test(text)) {
    return {
      kind: "inactive-account",
      title: "Cuenta desactivada",
      message:
        "Un administrador desactivó tu cuenta. Ya no puedes usar Cañete Seguro hasta que la reactiven.",
      reason: null,
      endDate: null,
    };
  }

  if (/acceso.*deshabilitado|acceso denegado/i.test(text)) {
    return {
      kind: "access-revoked",
      title: "Acceso revocado",
      message:
        "Tu acceso a la aplicación fue revocado. Contacta a la municipalidad si necesitas ayuda.",
      reason: null,
      endDate: null,
    };
  }

  return null;
}

/** Respaldo cuando el perfil responde 403 pero el texto no coincide con patrones conocidos. */
export function fallbackAccountBlockFrom403(message: string): AccountBlockInfo {
  return {
    kind: "access-revoked",
    title: "Acceso restringido",
    message: message.trim() || "Ya no tienes acceso a Cañete Seguro.",
    reason: null,
    endDate: null,
  };
}
