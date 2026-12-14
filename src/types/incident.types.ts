// Contrato de vg-ms-incidentes: solo los campos que usa el seguimiento del ciudadano.

export interface IncidentLocation {
  lat: number;
  lng: number;
}

export interface CitizenDispatchedUnit {
  resourceId: string;
  identifier?: string;
  currentStatus: string;
  distanceKm?: number;
  estimatedMinutes?: number;
  originLocation?: IncidentLocation;
}

export interface CitizenAssignedOperator {
  id?: string;
  fullName?: string;
}

export interface Incident {
  id: string;
  trackingCode?: string;
  currentStatus?: string;
  assignedOperator?: CitizenAssignedOperator;
  assignedUnits: CitizenDispatchedUnit[];
  location?: IncidentLocation;
  /** Texto para el ciudadano; el backend envía un objeto { type, additionalDescription }. */
  finalResolution?: string;
}
