import { StatusBar } from "expo-status-bar";
import { ReactNode } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabLayoutInsets } from "@/src/hooks/use-tab-layout-insets";
import { Theme } from "@/src/constants/theme";

type CivicScreenProps = {
  children: ReactNode;
  scrollable?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  contentStyle?: ViewStyle;
};

/** Shell limpio — fondo continuo bajo la barra de estado en iOS */
export function CivicScreen({
  children,
  scrollable = true,
  refreshing,
  onRefresh,
  contentStyle,
}: CivicScreenProps) {
  const insets = useSafeAreaInsets();
  const { scrollBottomInset } = useTabLayoutInsets();

  const padding = {
    alignSelf: "center" as const,
    maxWidth: Theme.layout.contentMaxWidth,
    paddingBottom: scrollBottomInset,
    paddingHorizontal: Theme.layout.screenGutter,
    paddingTop: insets.top + Theme.spacing.md,
    width: "100%" as const,
  };

  return (
    <View style={styles.root}>
      <StatusBar style="dark" translucent backgroundColor="transparent" />
      <View pointerEvents="none" style={[styles.statusFill, { height: insets.top }]} />

      {scrollable ? (
        <ScrollView
          contentContainerStyle={[padding, contentStyle]}
          refreshControl={
            onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} /> : undefined
          }
          showsVerticalScrollIndicator={false}
          style={styles.scroll}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.static, padding, contentStyle]}>{children}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: Theme.colors.background,
    flex: 1,
  },
  statusFill: {
    backgroundColor: Theme.colors.background,
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
    zIndex: 1,
  },
  scroll: {
    flex: 1,
  },
  static: {
    flex: 1,
  },
});
