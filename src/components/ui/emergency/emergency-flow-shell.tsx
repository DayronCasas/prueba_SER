import { StatusBar } from "expo-status-bar";
import { ReactNode } from "react";
import {
  FlatList,
  FlatListProps,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { IconButton } from "@/src/components/common";
import { EmergencyStepBar } from "@/src/components/ui/emergency/emergency-step-bar";
import { Theme } from "@/src/constants/theme";

type EmergencyFlowShellProps<Item> = {
  children: ReactNode;
  contentStyle?: ViewStyle;
  currentStep: 1 | 2 | 3;
  footer?: ReactNode;
  /** Lista dinámica debajo de `children`: toda la pantalla se desplaza en una sola FlatList. */
  list?: Pick<FlatListProps<Item>, "data" | "keyExtractor" | "ListFooterComponent" | "renderItem">;
  onBack?: () => void;
  onRefresh?: () => void;
  refreshing?: boolean;
  scrollable?: boolean;
  showSteps?: boolean;
};

export function EmergencyFlowShell<Item>({
  children,
  contentStyle,
  currentStep,
  footer,
  list,
  onBack,
  onRefresh,
  refreshing,
  scrollable = true,
  showSteps = true,
}: EmergencyFlowShellProps<Item>) {
  const insets = useSafeAreaInsets();

  const padding = {
    alignSelf: "center" as const,
    maxWidth: Theme.layout.contentMaxWidth,
    paddingBottom: footer ? 112 : Theme.spacing.xl,
    paddingHorizontal: Theme.layout.screenGutter,
    paddingTop: insets.top + Theme.spacing.sm,
    width: "100%" as const,
  };

  const scrollProps = {
    contentContainerStyle: [padding, contentStyle],
    refreshControl: onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} /> : undefined,
    showsVerticalScrollIndicator: false,
    style: styles.scroll,
  };

  const body = (
    <>
      {onBack ? (
        <View style={styles.topBar}>
          <IconButton accessibilityLabel="Volver" icon="arrow-back" onPress={onBack} />
        </View>
      ) : (
        <View style={styles.topSpacer} />
      )}
      {showSteps ? <EmergencyStepBar current={currentStep} /> : null}
      {children}
    </>
  );

  return (
    <View style={styles.root}>
      <StatusBar style="dark" translucent backgroundColor="transparent" />
      <View pointerEvents="none" style={[styles.statusFill, { height: insets.top }]} />

      {list ? (
        // Sin recorte de vistas (activo por defecto en Android): el pie puede tener un mapa nativo.
        <FlatList {...list} {...scrollProps} ListHeaderComponent={body} removeClippedSubviews={false} />
      ) : scrollable ? (
        <ScrollView {...scrollProps}>{body}</ScrollView>
      ) : (
        <View style={[styles.static, padding, contentStyle]}>{body}</View>
      )}

      {footer ? (
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, Theme.spacing.md) }]}>
          {footer}
        </View>
      ) : null}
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
  topBar: {
    marginBottom: Theme.spacing.sm,
  },
  topSpacer: {
    height: Theme.spacing.xs,
  },
  footer: {
    backgroundColor: Theme.colors.surface,
    borderTopColor: Theme.colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Theme.layout.screenGutter,
    paddingTop: Theme.spacing.md,
    ...Theme.elevation.sm,
  },
});
