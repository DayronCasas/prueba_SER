import { ReactNode } from "react";
import { StyleSheet, View, ViewStyle } from "react-native";

import { AppText } from "@/src/components/common/app-text";
import { Theme } from "@/src/constants/theme";

type SectionBlockProps = {
  title: string;
  caption?: string;
  children: ReactNode;
  style?: ViewStyle;
  gap?: keyof typeof Theme.spacing;
  /** Titular en serif editorial */
  display?: boolean;
};

export function SectionBlock({
  title,
  caption,
  children,
  style,
  gap = "sm",
  display = false,
}: SectionBlockProps) {
  return (
    <View style={[styles.block, style]}>
      <View style={styles.header}>
        {caption ? (
          <AppText style={styles.caption} variant="overline">
            {caption}
          </AppText>
        ) : null}
        <View style={styles.titleRow}>
          <View style={styles.marker} />
          <AppText variant={display ? "displaySm" : "titleSm"}>{title}</AppText>
        </View>
      </View>
      <View style={[styles.body, { gap: Theme.spacing[gap] }]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: Theme.layout.blockGap,
    marginBottom: Theme.layout.sectionGap,
  },
  header: {
    gap: Theme.spacing.xs,
  },
  caption: {
    color: Theme.colors.textTertiary,
    letterSpacing: 1.2,
  },
  titleRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: Theme.spacing.sm,
  },
  marker: {
    backgroundColor: Theme.colors.primary,
    borderRadius: 2,
    height: 18,
    width: 3,
  },
  body: {},
});
