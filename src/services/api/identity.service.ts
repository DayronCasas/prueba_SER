import { API_PATHS } from "@/src/constants/config";
import type { CloudinarySignature, CloudinaryUploadResponse } from "@/src/types";
import { ApiError, apiRequest } from "./api-client";
import { EvidenceService, parseSignature } from "./evidence.service";

async function getRegistrationSignature(): Promise<CloudinarySignature> {
  try {
    return await apiRequest(`${API_PATHS.cloudinary}/signature-registration`, parseSignature, { method: "GET" });
  } catch (error) {
    if (error instanceof ApiError && error.status > 0) {
      throw new ApiError("No se pudo obtener la firma para subir la selfie.", error.status);
    }
    throw error;
  }
}

export async function uploadRegistrationSelfie(uri: string): Promise<CloudinaryUploadResponse> {
  const signature = await getRegistrationSignature();
  return EvidenceService.uploadToCloudinary(uri, "IMAGE", signature);
}
