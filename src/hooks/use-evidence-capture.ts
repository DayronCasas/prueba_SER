import { AudioModule, RecordingPresets, useAudioRecorder } from "expo-audio";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";

import { useAlertFeedback } from "@/src/hooks/use-alert-feedback";
import type { LocalEvidence } from "@/src/types";

/** Evidencias opcionales de una alerta: audio grabado y fotos/videos de la galería. */
export function useEvidenceCapture() {
  const alertFeedback = useAlertFeedback();
  const [localEvidence, setLocalEvidence] = useState<LocalEvidence[]>([]);
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [isRecordingUi, setIsRecordingUI] = useState(false);

  const startRecording = async () => {
    try {
      const permission = await AudioModule.requestRecordingPermissionsAsync();
      if (permission.status !== "granted") {
        alertFeedback.notifyWarning("Permiso denegado", "Necesitamos acceso al micrófono.");
        return;
      }

      await AudioModule.setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
        shouldPlayInBackground: false,
        shouldRouteThroughEarpiece: false,
        interruptionMode: "doNotMix",
      });

      try {
        await recorder.prepareToRecordAsync();
      } catch {
        // El grabador ya estaba preparado: se graba directamente.
      }

      recorder.record();
      setIsRecordingUI(true);
    } catch (err) {
      console.error("Error al iniciar grabación:", err);
      alertFeedback.notifyWarning("Error", "No se pudo iniciar la grabación.");
    }
  };

  const stopRecording = async () => {
    try {
      await recorder.stop();
      setIsRecordingUI(false);

      const uri = recorder.uri;
      if (uri) {
        setLocalEvidence((prev) => [...prev, { uri, type: "AUDIO" }]);
      }
    } catch (error) {
      console.error("Error al detener grabación:", error);
    }
  };

  const pickMedia = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      alertFeedback.notifyWarning("Permiso denegado", "Necesitamos acceso a tus fotos para adjuntar evidencia.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images", "videos"],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const asset = result.assets[0];
      setLocalEvidence((prev) => [...prev, { uri: asset.uri, type: asset.type === "video" ? "VIDEO" : "FOTO" }]);
    }
  };

  return {
    localEvidence,
    isRecording: isRecordingUi,
    toggleRecording: isRecordingUi ? stopRecording : startRecording,
    pickMedia,
  };
}
