import { API_PATHS, UPLOAD_TIMEOUT_MS } from "@/src/constants/config";
import type { CloudinarySignature, CloudinaryUploadResponse, EvidencePayload } from "@/src/types";
import { requireNumber, requireObject, requireString, unwrapData } from "@/src/utils/contract";
import { apiRequest, externalRequest, ignoreBody, readLocalFile } from "./api-client";

declare global {
  interface FormData {
    /** React Native envía archivos con este objeto; los tipos del DOM no lo incluyen. */
    append(name: string, file: { uri: string; name: string; type: string }): void;
  }
}

export function parseSignature(payload: unknown): CloudinarySignature {
  const data = requireObject(unwrapData(payload), "firma");
  return {
    signature: requireString(data, "signature"),
    timestamp: requireNumber(data, "timestamp"),
    cloudName: requireString(data, "cloudName"),
    apiKey: requireString(data, "apiKey"),
    folder: requireString(data, "folder"),
  };
}

function parseUpload(payload: unknown): CloudinaryUploadResponse {
  const data = requireObject(payload, "archivo subido");
  return { secure_url: requireString(data, "secure_url"), public_id: requireString(data, "public_id") };
}

async function appendCloudinaryFile(data: FormData, uri: string, filename: string, mime: string) {
  const isWebBlobUri =
    uri.startsWith("blob:") ||
    uri.startsWith("data:") ||
    uri.startsWith("http://") ||
    uri.startsWith("https://");

  if (typeof File !== "undefined" && isWebBlobUri) {
    const blob = await readLocalFile(uri);
    data.append("file", new File([blob], filename, { type: blob.type || mime }));
    return;
  }

  const fileUri = uri.startsWith("file://") ? uri : `file://${uri}`;
  data.append("file", { uri: fileUri, type: mime, name: filename });
}

export const EvidenceService = {
  /** Firma del backend para subir directo a Cloudinary. */
  getCloudinarySignature: (token: string): Promise<CloudinarySignature> =>
    apiRequest(`${API_PATHS.cloudinary}/signature`, parseSignature, { method: "GET", token }),

  /** Sube el archivo a Cloudinary sin pasar por el backend. */
  uploadToCloudinary: async (
    uri: string,
    type: string,
    signatureData: CloudinarySignature,
  ): Promise<CloudinaryUploadResponse> => {
    const data = new FormData();
    const isAudio = type === "AUDIO";
    const isVideo = type === "VIDEO";
    const ext = isAudio ? "m4a" : isVideo ? "mp4" : "jpg";
    const mime = isAudio ? "audio/m4a" : isVideo ? "video/mp4" : "image/jpeg";
    const filename = `upload_${Date.now()}.${ext}`;

    await appendCloudinaryFile(data, uri, filename, mime);

    data.append("signature", signatureData.signature);
    data.append("timestamp", String(signatureData.timestamp));
    data.append("api_key", signatureData.apiKey);
    data.append("folder", signatureData.folder);

    const resourceType = isAudio || isVideo ? "video" : "image";
    const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${signatureData.cloudName}/${resourceType}/upload`;

    // No fijar Content-Type: el runtime debe incluir el boundary del multipart.
    return externalRequest(cloudinaryUrl, parseUpload, { method: "POST", body: data }, UPLOAD_TIMEOUT_MS);
  },

  /** Vincula las URL finales a la alerta. */
  linkEvidenceToAlert: (alertId: string, evidence: EvidencePayload[], token: string): Promise<void> =>
    apiRequest(`${API_PATHS.alerts}/${alertId}/evidence`, ignoreBody, {
      method: "PATCH",
      token,
      body: JSON.stringify({ evidence }),
    }),
};
