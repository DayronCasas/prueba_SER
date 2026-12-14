import type { Href } from "expo-router";
import { Redirect, router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { PenaltyBlockedScreen } from "@/src/components/ui/penalty/penalty-blocked-screen";
import { Theme } from "@/src/constants/theme";
import { useAuth } from "@/src/hooks/use-auth";
import { LoginScreen } from "@/src/screens/auth/login-screen";
import { OnboardingScreen } from "@/src/screens/auth/onboarding-screen";
import type { AccountBlockInfo } from "@/src/types";
import { consumePendingAccountBlock } from "@/src/utils/account-block-storage";
import { hasCompletedOnboarding, setOnboardingCompleted } from "@/src/utils/onboarding-storage";

const HOME_ROUTE = "/home" as Href;
const REGISTER_ROUTE = "/register" as Href;

export default function LoginRoute() {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [onboardingReady, setOnboardingReady] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [pendingBlock, setPendingBlock] = useState<AccountBlockInfo | null>(null);

  useEffect(() => {
    let mounted = true;

    void consumePendingAccountBlock().then((info) => {
      if (mounted && info) {
        setPendingBlock(info);
      }
    });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    const finish = (completed: boolean) => {
      if (!mounted) return;
      setShowOnboarding(!completed);
      setOnboardingReady(true);
    };

    const timeout = setTimeout(() => finish(false), 5000);

    hasCompletedOnboarding()
      .then((completed) => {
        clearTimeout(timeout);
        finish(completed);
      })
      .catch(() => {
        clearTimeout(timeout);
        finish(false);
      });

    return () => {
      mounted = false;
      clearTimeout(timeout);
    };
  }, []);

  const handleOnboardingComplete = useCallback(async () => {
    await setOnboardingCompleted();
    setShowOnboarding(false);
  }, []);

  if (!onboardingReady || isAuthLoading) {
    return (
      <View style={styles.loading}>
        <StatusBar style="light" translucent backgroundColor="transparent" />
        <ActivityIndicator color={Theme.colors.accent} size="large" />
      </View>
    );
  }

  if (isAuthenticated) {
    return <Redirect href={HOME_ROUTE} />;
  }

  if (pendingBlock) {
    return (
      <>
        <StatusBar style="light" translucent backgroundColor="transparent" />
        <PenaltyBlockedScreen
          authError={pendingBlock}
          onAction={() => setPendingBlock(null)}
          visible
        />
      </>
    );
  }

  if (showOnboarding) {
    return <OnboardingScreen onComplete={handleOnboardingComplete} />;
  }

  return <LoginScreen onCreateAccount={() => router.push(REGISTER_ROUTE)} />;
}

const styles = StyleSheet.create({
  loading: {
    alignItems: "center",
    backgroundColor: Theme.colors.authDeep,
    flex: 1,
    justifyContent: "center",
  },
});
