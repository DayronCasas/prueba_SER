import { useCallback, useEffect, useState } from "react";

import { useToast } from "@/src/components/common";
import type { ProfileFormValues } from "@/src/components/ui/profile/profile-edit-sheet";
import { useAuth } from "@/src/hooks/use-auth";
import {
  AlertService,
  deleteAccountRequest,
  loginRequest,
  profileRequest,
  toLoadError,
  updateProfileRequest,
} from "@/src/services/api";
import type { LoadError, UserProfileResponse } from "@/src/types";
import { confirmUserAction } from "@/src/utils/alert-dialog";

function toFormValues(profile: UserProfileResponse | null): ProfileFormValues {
  return {
    firstNames: profile?.firstName ?? "",
    lastNames: profile?.lastName ?? "",
    phone: profile?.phone ?? "",
    email: profile?.email ?? "",
  };
}

/** Perfil del ciudadano: datos y estadísticas, edición, eliminación de cuenta y cierre de sesión. */
export function useProfileAccount() {
  const { logout, token } = useAuth();
  const { showToast } = useToast();
  const [profile, setProfile] = useState<UserProfileResponse | null>(null);
  const [stats, setStats] = useState({ total: 0, active: 0, attended: 0 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<LoadError | null>(null);
  const [editVisible, setEditVisible] = useState(false);
  const [deleteVisible, setDeleteVisible] = useState(false);
  const [formValues, setFormValues] = useState<ProfileFormValues>(toFormValues(null));
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadProfile = useCallback(async () => {
    if (!token) return;
    setError(null);
    try {
      const [response, alerts] = await Promise.all([
        profileRequest(token),
        AlertService.getAllAlerts(token).catch(() => []),
      ]);
      setProfile(response);
      setStats({
        total: alerts.length,
        active: alerts.filter((a) => a.status === "ACTIVA" || a.status === "PENDIENTE").length,
        attended: alerts.filter((a) => a.status === "RESUELTA").length,
      });
    } catch (requestError) {
      setError(toLoadError(requestError));
    }
  }, [token]);

  useEffect(() => {
    loadProfile().finally(() => setLoading(false));
  }, [loadProfile]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadProfile();
    setRefreshing(false);
  };

  const confirmRefresh = () => {
    confirmUserAction(
      "Actualizar perfil",
      "¿Deseas recargar tus datos y estadísticas?",
      handleRefresh,
      { confirmText: "Actualizar", cancelText: "Cancelar" },
    );
  };

  const openEdit = () => {
    setFormValues(toFormValues(profile));
    setEditVisible(true);
  };

  const handleSaveProfile = () => {
    confirmUserAction(
      "Guardar cambios",
      "¿Confirmas que deseas actualizar tu perfil con estos datos?",
      async () => {
        if (!token) return;
        setSaving(true);
        try {
          const updated = await updateProfileRequest(
            {
              firstName: formValues.firstNames.trim(),
              lastName: formValues.lastNames.trim(),
              phone: formValues.phone.trim() || undefined,
              email: formValues.email.trim() || undefined,
            },
            token,
          );
          setProfile(updated);
          setEditVisible(false);
          showToast({
            message: "Tus datos se actualizaron correctamente.",
            title: "Perfil actualizado",
            type: "success",
          });
        } catch (requestError) {
          showToast({
            message: requestError instanceof Error ? requestError.message : "No se pudo guardar.",
            title: "Error al guardar",
            type: "error",
          });
        } finally {
          setSaving(false);
        }
      },
      { confirmText: "Guardar", cancelText: "Cancelar" },
    );
  };

  const confirmOpenDelete = () => {
    confirmUserAction(
      "Eliminar cuenta",
      "Esta acción desactiva tu cuenta de forma permanente. ¿Deseas continuar?",
      () => setDeleteVisible(true),
      { confirmText: "Continuar", cancelText: "Cancelar" },
    );
  };

  const handleDeleteAccount = async (password: string) => {
    if (!token || !profile?.dni) return;
    setDeleting(true);
    try {
      // The backend only deletes with a fresh login (auth_time < 5 min): sign in again with the typed password.
      const fresh = await loginRequest({ dni: profile.dni, password });
      await deleteAccountRequest(fresh.token);
      setDeleteVisible(false);
      showToast({ message: "Tu cuenta fue desactivada.", title: "Cuenta eliminada", type: "success" });
      await logout();
    } catch (requestError) {
      showToast({
        message: requestError instanceof Error ? requestError.message : "No se pudo eliminar la cuenta.",
        title: "Error",
        type: "error",
      });
    } finally {
      setDeleting(false);
    }
  };

  const confirmLogout = () => {
    confirmUserAction(
      "Cerrar sesión",
      "¿Estás seguro de que deseas salir de tu cuenta?",
      () => {
        showToast({ message: "Sesión cerrada.", title: "Hasta pronto", type: "success" });
        logout();
      },
      { confirmText: "Salir", cancelText: "Cancelar" },
    );
  };

  return {
    profile,
    stats,
    loading,
    refreshing,
    error,
    handleRefresh,
    confirmRefresh,
    edit: {
      visible: editVisible,
      values: formValues,
      saving,
      open: openEdit,
      close: () => setEditVisible(false),
      change: setFormValues,
      save: handleSaveProfile,
    },
    remove: {
      visible: deleteVisible,
      deleting,
      open: confirmOpenDelete,
      close: () => setDeleteVisible(false),
      confirm: handleDeleteAccount,
    },
    confirmLogout,
  };
}
