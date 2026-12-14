import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ToastProvider } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";
import { AuthProvider, NotificationsProvider, PenaltyProvider } from "@/src/store";
import { useAppFonts } from "@/src/hooks/use-app-fonts";

SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  const { loaded, error } = useAppFonts();
  // En web/VPS las fuentes a veces no cargan (red, CDN); no bloquear toda la app.
  const fontsReady = loaded || !!error;

  useEffect(() => {
    if (fontsReady) {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [fontsReady]);

  if (!fontsReady) {
    return (
      <View style={styles.boot}>
        <ActivityIndicator color={Theme.colors.accent} size="large" />
        <StatusBar style="light" translucent backgroundColor="transparent" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={styles.root}>
        <AuthProvider>
          <PenaltyProvider>
            <ToastProvider>
              <NotificationsProvider>
                <StatusBar style="auto" translucent backgroundColor="transparent" />
                <Stack
                  screenOptions={{
                    contentStyle: { backgroundColor: Theme.colors.authDeep },
                    headerShown: false,
                  }}
                />
              </NotificationsProvider>
            </ToastProvider>
          </PenaltyProvider>
        </AuthProvider>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: Theme.colors.authDeep,
    flex: 1,
  },
  boot: {
    alignItems: "center",
    backgroundColor: Theme.colors.authDeep,
    flex: 1,
    justifyContent: "center",
  },
});
