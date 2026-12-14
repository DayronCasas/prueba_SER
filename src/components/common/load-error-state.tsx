import { EmptyState } from "@/src/components/common/empty-state";
import { Theme } from "@/src/constants/theme";
import type { LoadError } from "@/src/types";

type LoadErrorStateProps = {
  error: LoadError;
  onRetry: () => void;
};

/** Fallo al cargar datos remotos: distingue sin conexión de otros errores y permite reintentar. */
export function LoadErrorState({ error, onRetry }: LoadErrorStateProps) {
  return (
    <EmptyState
      actionLabel="Reintentar"
      description={error.message}
      icon={error.isOffline ? "cloud-offline-outline" : "warning-outline"}
      iconBg={Theme.colors.dangerSoft}
      iconColor={Theme.colors.danger}
      onAction={onRetry}
      title={error.isOffline ? "Sin conexión" : "No se pudo cargar"}
    />
  );
}
