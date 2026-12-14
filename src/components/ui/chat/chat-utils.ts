import type { ChatMessageUI } from "@/src/types";
import { ALLOWED_CHARS_REGEX, hasBlockedWord } from "@/src/utils/validators";

export type ChatListItem =
  | { type: "date"; id: string; label: string }
  | { type: "message"; id: string; message: ChatMessageUI };

export function validateChatText(text: string): string | null {
  const trimmed = text.trim();
  if (trimmed.length < 3) return "El mensaje debe tener al menos 3 caracteres.";
  if (!ALLOWED_CHARS_REGEX.test(trimmed)) return "El mensaje contiene caracteres no permitidos.";
  if (hasBlockedWord(trimmed)) return "El mensaje contiene lenguaje inapropiado. Por favor, usa un lenguaje respetuoso.";
  return null;
}

function parseDate(raw: string) {
  const normalized = raw.endsWith("Z") ? raw : `${raw}Z`;
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

export function formatMessageTime(raw: string) {
  return parseDate(raw).toLocaleTimeString("es-PE", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDateLabel(raw: string) {
  const date = parseDate(raw);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return "Hoy";
  if (date.toDateString() === yesterday.toDateString()) return "Ayer";

  return date.toLocaleDateString("es-PE", {
    day: "numeric",
    month: "short",
    year: date.getFullYear() !== today.getFullYear() ? "numeric" : undefined,
  });
}

export function buildChatList(messages: ChatMessageUI[]): ChatListItem[] {
  const items: ChatListItem[] = [];
  let lastDay = "";

  for (const message of messages) {
    const day = parseDate(message.sentAt).toDateString();
    if (day !== lastDay) {
      items.push({
        type: "date",
        id: `date-${day}`,
        label: formatDateLabel(message.sentAt),
      });
      lastDay = day;
    }
    items.push({ type: "message", id: message.id, message });
  }

  return items;
}

export function getSenderInitial(name?: string) {
  const trimmed = (name ?? "E").trim();
  return trimmed.charAt(0).toUpperCase() || "E";
}

export function isCitizenMessage(senderRoleValue: string) {
  return senderRoleValue === "CIUDADANO";
}
