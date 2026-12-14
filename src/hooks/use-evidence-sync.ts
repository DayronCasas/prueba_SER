import { useCallback, useEffect, useRef } from "react";

import { useAuth } from "@/src/hooks/use-auth";
import { EvidenceService } from "@/src/services/api";
import type { EvidencePayload, PendingEvidenceItem } from "@/src/types";
import { loadPendingEvidence, savePendingEvidence } from "@/src/utils/evidence-queue";
import { isDeviceOnline } from "@/src/utils/network-status";

const SYNC_INTERVAL_MS = 15_000;
const MAX_ATTEMPTS = 5;

async function uploadItem(item: PendingEvidenceItem, token: string) {
  const signatureData = await EvidenceService.getCloudinarySignature(token);
  const uploadedEvidence: EvidencePayload[] = [];

  for (const file of item.files) {
    const uploaded = await EvidenceService.uploadToCloudinary(file.uri, file.type, signatureData);
    uploadedEvidence.push({
      type: file.type,
      content: uploaded.secure_url,
      publicId: uploaded.public_id,
      description: "Evidencia subida en segundo plano",
    });
  }

  await EvidenceService.linkEvidenceToAlert(item.alertId, uploadedEvidence, token);
}

/** Sube en segundo plano las evidencias en cola cuando hay sesión y red. */
export function useEvidenceSync() {
  const { token } = useAuth();
  const processing = useRef(false);

  const processQueue = useCallback(async () => {
    if (!token || processing.current) return;
    if (!(await isDeviceOnline())) return;

    try {
      processing.current = true;
      const queue = await loadPendingEvidence();
      if (queue.length === 0) return;

      const nextQueue: PendingEvidenceItem[] = [];
      for (const item of queue) {
        try {
          await uploadItem(item, token);
        } catch (error) {
          console.error("Error procesando item de la cola:", error);
          const attempts = item.attempts + 1;
          if (attempts < MAX_ATTEMPTS) nextQueue.push({ ...item, attempts });
        }
      }

      await savePendingEvidence(nextQueue);
    } catch (error) {
      console.error("Error crítico leyendo la cola de evidencias:", error);
    } finally {
      processing.current = false;
    }
  }, [token]);

  useEffect(() => {
    const interval = setInterval(processQueue, SYNC_INTERVAL_MS);
    processQueue();
    return () => clearInterval(interval);
  }, [processQueue]);

  return { processQueue };
}
