/** Firma que emite el backend para subir directo a Cloudinary. */
export interface CloudinarySignature {
  signature: string;
  timestamp: number;
  cloudName: string;
  apiKey: string;
  folder: string;
}

/** Campos que la app usa de la respuesta de subida de Cloudinary. */
export interface CloudinaryUploadResponse {
  secure_url: string;
  public_id: string;
}

/** Evidencia que se vincula a la alerta (vg-ms-alertas, JSON en inglés). */
export interface EvidencePayload {
  type: string;
  /** URL de Cloudinary. */
  content: string;
  description?: string;
  publicId?: string;
}

export interface LocalEvidence {
  uri: string;
  type: string;
}

export interface PendingEvidenceItem {
  alertId: string;
  files: LocalEvidence[];
  attempts: number;
}
