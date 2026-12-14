// Contratos de vg-ms-auth y vg-ms-usuarios.

export interface AuthResponse {
  token: string;
  roles?: string[];
  role?: string;
}

export interface LoginRequest {
  dni: string;
  password: string;
}

export interface RegisterRequest {
  dni: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  email?: string;
  profilePhotoUrl: string;
  profilePhotoPublicId: string;
}

export interface RegistrationStatusResponse {
  status: string;
  message: string;
  rejectionReason?: string;
}

export interface UserProfileResponse {
  id: string;
  dni: string;
  firstName: string;
  lastName: string;
  phone?: string;
  email?: string;
  profilePhotoUrl?: string;
  createdAt?: string;
}

export interface UpdateProfileRequest {
  firstName: string;
  lastName: string;
  phone?: string;
  email?: string;
}
