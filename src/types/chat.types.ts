// Contrato de vg-ms-communication.

export type MessageType = "TEXTO" | "IMAGEN" | "AUDIO" | "VIDEO" | "SISTEMA";

export interface ChatMessageResponse {
  id: string;
  incidentId: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  messageType: MessageType;
  content: string;
  sentAt: string;
}

export interface ChatMessageRequest {
  messageType: MessageType;
  content: string;
  /** Solo para mensajes multimedia que se vinculan a una alerta. */
  alertId?: string;
}

/** Mensaje en pantalla: puede estar enviándose o haber fallado. */
export interface ChatMessageUI extends ChatMessageResponse {
  isLoading?: boolean;
  isError?: boolean;
  localUri?: string;
}
