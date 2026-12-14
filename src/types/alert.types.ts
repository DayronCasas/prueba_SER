/** Contrato de vg-ms-alertas (JSON en inglés). */
export interface AlertLocation {
  latitude: number;
  longitude: number;
  address?: string;
  reference?: string;
}

export interface Evidence {
  type: string;
  content: string;
  description?: string;
  createdAt?: string;
}

/** Datos que la app envía al crear una alerta. */
export interface AlertRequest {
  reporterUserId: string;
  emergencyType: string;
  location: AlertLocation;
  evidence: Evidence[];
  status: string;
  priority: string;
}

export interface CitizenAlert extends Omit<AlertRequest, "location"> {
  id: string;
  location?: AlertLocation;
  createdAt?: string;
  updatedAt?: string;
  incidentId?: string;
}

/** Respuesta al crear una alerta: el incidente que la atiende y, si el backend la incluye, la alerta. */
export interface CreatedAlert {
  alert?: CitizenAlert;
  incidentId?: string;
}
