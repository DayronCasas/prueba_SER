// Contrato de vg-ms-notifications (bandeja y eventos SSE).

export interface NotificationMetadata {
  estimatedMinutes?: number;
  distanceKm?: number;
  unitIdentifier?: string;
}

export interface NotificationEventDto {
  id: string;
  /** Ej. INCIDENT_TAKEN, UNIT_DISPATCHED, INCIDENT_CHAT_MESSAGE. */
  type: string;
  title: string;
  message?: string;
  incidentId?: string;
  trackingCode?: string;
  roomType?: string;
  metadata?: NotificationMetadata;
  read: boolean;
  createdAt?: string;
}
