import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useState } from "react";

import { useAuth } from "@/src/hooks/use-auth";
import { uploadRegistrationSelfie } from "@/src/services/api";
import { savePendingRegistration } from "@/src/utils/pending-registration-storage";
import {
  type FormErrors,
  initialForm,
  type RegisterForm,
  validateStep1,
  validateStep2,
  validateStep3,
} from "@/src/utils/validators";

/** Registro en 4 pasos (identidad, datos, acceso, selfie) con subida de la selfie y alta de la cuenta. */
export function useRegisterForm(onBackToLogin: () => void) {
  const { register } = useAuth();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);
  const [selfieUri, setSelfieUri] = useState<string | null>(null);
  const [scrollResetKey, setScrollResetKey] = useState(0);

  const updateField = (field: keyof RegisterForm) => (value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const goToStep = (nextStep: number) => {
    setStep(nextStep);
    setScrollResetKey((k) => k + 1);
  };

  const handleNext = () => {
    setFeedback("");
    let validationErrors: FormErrors = {};

    if (step === 1) validationErrors = validateStep1(form);
    if (step === 2) validationErrors = validateStep2(form);
    if (step === 3) validationErrors = validateStep3(form);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    goToStep(step + 1);
  };

  const handleBack = () => {
    if (step === 1) {
      onBackToLogin();
    } else {
      setErrors({});
      goToStep(step - 1);
    }
  };

  const captureSelfie = async () => {
    setFeedback("");
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      setErrors({ selfie: "Necesitamos acceso a la cámara para la prueba facial." });
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      cameraType: ImagePicker.CameraType.front,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (result.canceled || !result.assets[0]?.uri) {
      return;
    }

    // Native needs the file:// uri: a data: uri becomes a Blob that RN FormData cannot send ("Network request failed").
    setSelfieUri(result.assets[0].uri);
    setErrors((prev) => ({ ...prev, selfie: undefined }));
  };

  const handleRegister = async () => {
    setFeedback("");
    if (!selfieUri) {
      setErrors({ selfie: "Toma una selfie con la cámara frontal para continuar." });
      return;
    }
    setErrors({});

    try {
      setLoading(true);
      const uploaded = await uploadRegistrationSelfie(selfieUri);
      const profilePhotoUrl = String(uploaded.secure_url ?? "");
      const profilePhotoPublicId = String(uploaded.public_id ?? "");
      if (!profilePhotoUrl || !profilePhotoPublicId) {
        throw new Error("No se pudo guardar la foto de verificación.");
      }

      await register({
        dni: form.dni.trim(),
        password: form.password,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone?.trim() || undefined,
        email: form.email?.trim() || undefined,
        profilePhotoUrl,
        profilePhotoPublicId,
      });
      await savePendingRegistration(form.dni.trim(), form.password);
      router.replace("/register-pending");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "No se pudo crear la cuenta.";
      setFeedback(message);
    } finally {
      setLoading(false);
    }
  };

  return {
    step,
    form,
    errors,
    feedback,
    loading,
    selfieUri,
    scrollResetKey,
    updateField,
    handleNext,
    handleBack,
    captureSelfie,
    handleRegister,
  };
}
