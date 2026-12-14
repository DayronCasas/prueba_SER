let activeChatIncidentId: string | null = null;

/** Chat abierto en pantalla: sus mensajes nuevos no muestran aviso. */
export function setActiveChatIncidentId(incidentId: string | null): void {
  activeChatIncidentId = incidentId;
}

export function getActiveChatIncidentId(): string | null {
  return activeChatIncidentId;
}
