import { Ionicons } from "@expo/vector-icons";
import { Redirect, Tabs } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, Platform, StyleSheet, useWindowDimensions, View } from "react-native";

import { AppText, TabBarButton } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";
import { useTabLayoutInsets } from "@/src/hooks/use-tab-layout-insets";
import { useAuth } from "@/src/hooks/use-auth";
import { usePenaltyRefreshOnFocus } from "@/src/hooks/use-penalty-refresh-on-focus";
import { usePenalty } from "@/src/hooks/use-penalty";

import { useEvidenceSync } from "@/src/hooks/use-evidence-sync";

export default function TabsLayout() {
  const { isAuthenticated, isLoading } = useAuth();
  const { initialSyncDone, accessAllowed } = usePenalty();
  const { tabBarHeight, bottomInset } = useTabLayoutInsets();
  const { width } = useWindowDimensions();
  const isNarrow = width < 360;

  useEvidenceSync();
  usePenaltyRefreshOnFocus();

  // Mientras se restaura la sesión guardada no se redirige: un deep link o recarga conserva su pantalla.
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
    <>
      <StatusBar style="dark" translucent backgroundColor="transparent" />
      <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: Theme.colors.background },
        tabBarActiveTintColor: Theme.colors.primary,
        tabBarInactiveTintColor: Theme.colors.textTertiary,
        tabBarHideOnKeyboard: Platform.OS === "android",
        tabBarButton: (props) => <TabBarButton {...props} />,
        tabBarIconStyle: { marginTop: Platform.OS === "ios" ? 2 : 0 },
        tabBarLabelStyle: {
          fontFamily: Theme.fonts.bodySemiBold,
          fontSize: isNarrow ? 11 : 12,
          marginTop: 2,
        },
        tabBarStyle: {
          backgroundColor: Theme.colors.surface,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: Theme.colors.border,
          elevation: 16,
          height: tabBarHeight,
          marginHorizontal: Theme.spacing.md,
          marginBottom: Math.max(bottomInset - 4, 8),
          borderRadius: Theme.radius.xl,
          paddingBottom: Platform.OS === "ios" ? 8 : 6,
          paddingTop: 8,
          position: "absolute",
          shadowColor: Theme.colors.shadow,
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.1,
          shadowRadius: 20,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          tabBarAccessibilityLabel: "Inicio",
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons color={color} name={focused ? "home" : "home-outline"} size={size} />
          ),
          title: "Inicio",
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          tabBarAccessibilityLabel: "Historial",
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons color={color} name={focused ? "time" : "time-outline"} size={size} />
          ),
          title: "Historial",
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          tabBarAccessibilityLabel: "Explorar",
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons color={color} name={focused ? "map" : "map-outline"} size={size} />
          ),
          title: "Explorar",
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarAccessibilityLabel: "Perfil",
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons color={color} name={focused ? "person" : "person-outline"} size={size} />
          ),
          title: "Perfil",
        }}
      />
    </Tabs>
    </>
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
