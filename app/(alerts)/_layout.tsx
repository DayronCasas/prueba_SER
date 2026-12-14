import { Redirect, Stack } from "expo-router";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";
import { useAuth } from "@/src/hooks/use-auth";
import { usePenalty } from "@/src/hooks/use-penalty";

export default function AlertFlowLayout() {
  const { isAuthenticated, isLoading } = useAuth();
  const { initialSyncDone, accessAllowed } = usePenalty();

  // Mientras se restaura la sesión guardada no se redirige: un deep link o recarga conserva su pantalla.
  // Demostración frontend: oculta el flujo de alertas si no hay sesión; el backend mantiene la autorización real.
  if (!isAuthenticated && !isLoading) {
    return <Redirect href="/" />;
  }

  if (isLoading || !initialSyncDone) {
    return (
      <View style={styles.boot}>
        <ActivityIndicator color={Theme.colors.primary} size="large" />
        <AppText tone="secondary" variant="body">
          Verificando estado de tu cuenta...
        </AppText>
      </View>
    );
  }

  if (!accessAllowed) {
    return (
      <View style={styles.boot}>
        <ActivityIndicator color={Theme.colors.primary} size="large" />
        <AppText tone="secondary" variant="body">
          Tu cuenta tiene una restricción activa...
        </AppText>
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Theme.colors.background },
      }}
    />
  );
}

const styles = StyleSheet.create({
  boot: {
    alignItems: "center",
    backgroundColor: Theme.colors.background,
    flex: 1,
    gap: Theme.spacing.md,
    justifyContent: "center",
    paddingHorizontal: Theme.spacing.lg,
  },
});
