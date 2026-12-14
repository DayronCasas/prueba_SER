import type { RegisterRequest } from "@/src/types";

export type RegisterForm = RegisterRequest & { confirmPassword: string };

export type FormErrors = Partial<Record<keyof RegisterRequest | "confirmPassword" | "selfie", string>>;

export const initialForm: RegisterForm = {
  dni: "",
  password: "",
  confirmPassword: "",
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  profilePhotoUrl: "",
  profilePhotoPublicId: "",
};

export function validateStep1(form: RegisterForm): FormErrors {
  const errors: FormErrors = {};
  if (!form.dni.trim()) {
    errors.dni = "El DNI es obligatorio.";
  } else if (!/^\d{8}$/.test(form.dni.trim())) {
    errors.dni = "El DNI debe tener exactamente 8 dígitos.";
  }
  return errors;
}

export function validateStep2(form: RegisterForm): FormErrors {
  const errors: FormErrors = {};
  if (!form.firstName.trim()) errors.firstName = "El nombre es obligatorio.";
  if (!form.lastName.trim()) errors.lastName = "El apellido es obligatorio.";
  if (form.phone && !/^\d{9}$/.test(form.phone.trim())) {
    errors.phone = "El teléfono debe tener 9 dígitos.";
  }
  if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = "Ingresa un correo válido.";
  }
  return errors;
}

export function validateStep3(form: RegisterForm): FormErrors {
  const errors: FormErrors = {};
  if (!form.password) {
    errors.password = "La contraseña es obligatoria.";
  } else if (form.password.length < 6) {
    errors.password = "La contraseña debe tener al menos 6 caracteres.";
  }
  if (!form.confirmPassword) {
    errors.confirmPassword = "Confirma tu contraseña.";
  } else if (form.password !== form.confirmPassword) {
    errors.confirmPassword = "Las contraseñas no coinciden.";
  }
  return errors;
}

export type LoginFormErrors = { dni?: string; password?: string };

export function validateLoginForm(dni: string, password: string): LoginFormErrors {
  const errors: LoginFormErrors = {};
  if (!dni.trim()) {
    errors.dni = "El DNI es obligatorio.";
  } else if (!/^\d{8}$/.test(dni.trim())) {
    errors.dni = "El DNI debe tener exactamente 8 dígitos.";
  }
  if (!password) {
    errors.password = "La contraseña es obligatoria.";
  } else if (password.length < 6) {
    errors.password = "La contraseña debe tener al menos 6 caracteres.";
  }
  return errors;
}

// Reglas de texto libre que se persisten en el backend (descripción de alertas y mensajes de chat).

/** Solo letras, números y puntuación básica (sin emojis ni símbolos especiales). */
export const ALLOWED_CHARS_REGEX = /^[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ0-9\s.,;:!?()'\-]+$/;

/** Palabras bloqueadas: evita contenido inapropiado en evidencias y chat. */
export const BLOCKED_WORDS = [
  "mierda", "puta", "puto", "coño", "joder", "hostia", "cabrón", "cabron",
  "imbécil", "imbecil", "idiota", "estúpido", "estupido", "pendejo", "culero",
  "chingada", "chingar", "verga", "polla", "maricón", "maricon", "marica",
  "hdp", "ctm", "stfu", "wtf", "fuck", "shit", "bitch", "asshole", "bastard",
];

export function hasBlockedWord(text: string): boolean {
  const lower = text.toLowerCase();
  return BLOCKED_WORDS.some((word) => lower.includes(word));
}

/**
 * Descripción opcional de una alerta (al crearla y al editarla).
 * Devuelve null si es válida o el mensaje de error para el formulario.
 */
export function validateDescription(text: string): string | null {
  const trimmed = text.trim();

  // Opcional — si está vacío no hay nada que validar
  if (trimmed.length === 0) {
    return null;
  }

  // Sin saltos de línea
  if (/\n|\r/.test(trimmed)) {
    return "La descripción no puede contener saltos de línea.";
  }

  // Sin exceso de espacios consecutivos (solo un espacio entre palabras)
  if (/\s{2,}/.test(trimmed)) {
    return "La descripción contiene demasiados espacios consecutivos.";
  }

  if (!ALLOWED_CHARS_REGEX.test(trimmed)) {
    return "La descripción contiene caracteres no permitidos (símbolos especiales, emojis, etc.).";
  }

  // Debe tener al menos una palabra real (mínimo 2 letras seguidas)
  if (!/[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ]{2,}/.test(trimmed)) {
    return "La descripción debe contener texto descriptivo, no solo números o símbolos.";
  }

  // No puede ser solo números (ej: "4645687881")
  if (/^[\d\s]+$/.test(trimmed)) {
    return "La descripción debe contener texto, no solo números.";
  }

  // No puede ser solo puntuación (ej: ".. -- ,,")
  if (/^[^a-zA-ZáéíóúÁÉÍÓÚüÜñÑ0-9]+$/.test(trimmed)) {
    return "La descripción no puede contener solo símbolos o puntuación.";
  }

  if (hasBlockedWord(trimmed)) {
    return "La descripción contiene lenguaje inapropiado. Por favor, usa un lenguaje respetuoso.";
  }

  return null;
}
