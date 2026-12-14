import * as ImagePicker from "expo-image-picker";
import { useCallback, useEffect, useState } from "react";
import { Alert } from "react-native";

import { useAuth } from "@/src/hooks/use-auth";
import { ChatService, EvidenceService, toLoadError } from "@/src/services/api";
import { setActiveChatIncidentId } from "@/src/store/active-chat.store";
import type { ChatMessageResponse, ChatMessageUI, LoadError } from "@/src/types";

/** Agrega un mensaje en vivo; si es el eco de uno propio aún sin confirmar, lo reemplaza. */
function addIncoming(messages: ChatMessageUI[], incoming: ChatMessageResponse): ChatMessageUI[] {
  if (messages.some((message) => message.id === incoming.id)) return messages;

  const isEcho = (message: ChatMessageUI) =>
    message.id.startsWith("temp_") && message.content === incoming.content;

  return messages.some(isEcho)
    ? messages.map((message) => (isEcho(message) ? incoming : message))
    : [...messages, incoming];
}

/**
 * Chat de un incidente: historial, mensajes en vivo (SSE) y envío optimista de texto,
 * fotos y videos (subidos a Cloudinary antes de enviarse). `onMessageAdded` avisa a la
 * pantalla para desplazarse al final.
 */
export function useIncidentChat(incidentId: string, alertId: string, onMessageAdded: () => void) {
  const { token } = useAuth();
  const [messages, setMessages] = useState<ChatMessageUI[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<LoadError | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setActiveChatIncidentId(incidentId || null);
    return () => {
      setActiveChatIncidentId(null);
    };
  }, [incidentId]);

  const uploadText = useCallback(
    async (tempId: string, text: string) => {
      if (!token) return;
      setMessages((prev) =>
        prev.map((message) =>
          message.id === tempId ? { ...message, isLoading: true, isError: false } : message,
        ),
      );

      try {
        const serverMessage = await ChatService.sendMessage(
          incidentId,
          { messageType: "TEXTO", content: text },
          token,
        );

        setMessages((prev) => {
          const sseAlreadyAdded = prev.some((message) => message.id === serverMessage.id);
          if (sseAlreadyAdded) {
            return prev.filter((message) => message.id !== tempId);
          }
          return prev.map((message) => (message.id === tempId ? serverMessage : message));
        });
      } catch (err) {
        console.error("Error al enviar texto:", err);
        setMessages((prev) =>
          prev.map((message) =>
            message.id === tempId ? { ...message, isLoading: false, isError: true } : message,
          ),
        );
      }
    },
    [incidentId, token],
  );

  const uploadMedia = useCallback(
    async (tempId: string, localUri: string, messageType: "IMAGEN" | "VIDEO") => {
      if (!token) return;
      try {
        const signatureData = await EvidenceService.getCloudinarySignature(token);
        const cloudinaryRes = await EvidenceService.uploadToCloudinary(
          localUri,
          messageType,
          signatureData,
        );

        const serverMessage = await ChatService.sendMessage(
          incidentId,
          {
            messageType,
            content: cloudinaryRes.secure_url,
            alertId,
          },
          token,
        );

        setMessages((prev) => {
          const sseAlreadyAdded = prev.some((message) => message.id === serverMessage.id);
          if (sseAlreadyAdded) {
            return prev.filter((message) => message.id !== tempId);
          }
          return prev.map((message) => (message.id === tempId ? serverMessage : message));
        });
      } catch (error) {
        console.error("Error al procesar multimedia:", error);
        setMessages((prev) =>
          prev.map((message) =>
            message.id === tempId ? { ...message, isLoading: false, isError: true } : message,
          ),
        );
      }
    },
    [alertId, incidentId, token],
  );

  useEffect(() => {
    if (!incidentId || !token) {
      setLoading(false);
      return;
    }

    let active = true;
    let closeStream: (() => void) | undefined;
    setLoading(true);
    setError(null);

    ChatService.getHistory(incidentId, token)
      .then((history) => {
        if (!active) return;
        // Al reintentar se conservan los mensajes propios que aún no se envían.
        setMessages((prev) => [...history, ...prev.filter((message) => message.id.startsWith("temp_"))]);
        closeStream = ChatService.listenToLiveMessages(incidentId, token, (incoming) =>
          setMessages((prev) => addIncoming(prev, incoming)),
        );
      })
      .catch((requestError: unknown) => {
        if (active) setError(toLoadError(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      closeStream?.();
    };
  }, [attempt, incidentId, token]);

  const sendText = async (text: string) => {
    if (!token) return;
    const tempId = `temp_txt_${Date.now()}`;
    const optimisticMessage: ChatMessageUI = {
      id: tempId,
      incidentId,
      senderId: "yo",
      senderName: "Yo",
      senderRole: "CIUDADANO",
      messageType: "TEXTO",
      content: text,
      sentAt: new Date().toISOString(),
      isLoading: true,
      isError: false,
    };

    setMessages((prev) => [...prev, optimisticMessage]);
    onMessageAdded();
    await uploadText(tempId, text);
  };

  const handlePickerResult = async (result: ImagePicker.ImagePickerResult) => {
    if (!result.canceled && result.assets?.[0]) {
      const asset = result.assets[0];
      const localUri = asset.uri;
      const isVideo = asset.type === "video" || localUri.endsWith(".mp4");
      const messageType = isVideo ? "VIDEO" : "IMAGEN";
      const tempId = `temp_media_${Date.now()}`;

      const optimisticMessage: ChatMessageUI = {
        id: tempId,
        incidentId,
        senderId: "yo",
        senderName: "Yo",
        senderRole: "CIUDADANO",
        messageType,
        content: localUri,
        localUri,
        sentAt: new Date().toISOString(),
        isLoading: true,
        isError: false,
      };

      setMessages((prev) => [...prev, optimisticMessage]);
      onMessageAdded();
      await uploadMedia(tempId, localUri, messageType);
    }
  };

  const handleCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permiso denegado", "Necesitamos acceso a tu cámara.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images", "videos"],
      quality: 0.7,
      videoMaxDuration: 30,
      allowsEditing: false,
    });

    await handlePickerResult(result);
  };

  const handleGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permiso denegado", "Necesitamos acceso a tus fotos.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images", "videos"],
      quality: 0.7,
      allowsEditing: false,
    });

    await handlePickerResult(result);
  };

  return {
    messages,
    loading,
    error,
    reload: () => setAttempt((current) => current + 1),
    sendText,
    handleCamera,
    handleGallery,
    retryText: uploadText,
    retryMedia: uploadMedia,
  };
}
