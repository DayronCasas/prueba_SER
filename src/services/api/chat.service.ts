import { API_PATHS } from "@/src/constants/config";
import type { ChatMessageRequest, ChatMessageResponse, MessageType } from "@/src/types";
import { optionalString, parseList, requireObject, requireString } from "@/src/utils/contract";
import { apiRequest, openEventStream } from "./api-client";

/** El backend responde SYSTEM; los tipos que la app no dibuja se muestran como texto. */
const MESSAGE_TYPES: Record<string, MessageType> = {
  TEXTO: "TEXTO",
  IMAGEN: "IMAGEN",
  AUDIO: "AUDIO",
  VIDEO: "VIDEO",
  SISTEMA: "SISTEMA",
  SYSTEM: "SISTEMA",
};

function parseMessage(payload: unknown): ChatMessageResponse {
  const data = requireObject(payload, "mensaje");
  return {
    id: requireString(data, "id"),
    incidentId: optionalString(data, "incidentId") ?? "",
    senderId: optionalString(data, "senderId") ?? "",
    senderName: optionalString(data, "senderName") ?? "",
    senderRole: optionalString(data, "senderRole") ?? "",
    messageType: MESSAGE_TYPES[optionalString(data, "messageType") ?? ""] ?? "TEXTO",
    content: optionalString(data, "content") ?? "",
    sentAt: optionalString(data, "sentAt") ?? "",
  };
}

const chatPath = (incidentId: string) => `${API_PATHS.incident}/${incidentId}/chat`;

export const ChatService = {
  getHistory: (incidentId: string, token: string): Promise<ChatMessageResponse[]> =>
    apiRequest(chatPath(incidentId), (payload) => parseList(payload, parseMessage, "mensajes"), {
      method: "GET",
      token,
    }),

  sendMessage: (incidentId: string, request: ChatMessageRequest, token: string): Promise<ChatMessageResponse> =>
    apiRequest(chatPath(incidentId), parseMessage, { method: "POST", token, body: JSON.stringify(request) }),

  /** Mensajes en vivo; devuelve la función que cierra el stream. */
  listenToLiveMessages: (incidentId: string, token: string, onEvent: (message: ChatMessageResponse) => void) =>
    openEventStream(`${chatPath(incidentId)}/stream`, { token, event: "message", parse: parseMessage, onEvent }),
};
