import { StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common/app-text";
import { Theme } from "@/src/constants/theme";

type SectionHeaderProps = {
  title: string;
  caption?: string;
  accentColor?: string;
};

export function SectionHeader({ title, caption, accentColor = Theme.colors.primary }: SectionHeaderProps) {
  return (
    <View style={styles.row}>
      <View style={styles.titleBlock}>
        <View style={[styles.accentBar, { backgroundColor: accentColor }]} />
        <AppText variant="titleSm">{title}</AppText>
      </View>
      {caption ? (
        <View style={styles.captionPill}>
          <AppText tone="muted" variant="caption">
            {caption}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  titleBlock: {
    alignItems: "center",
    flexDirection: "row",
    flex: 1,
    gap: Theme.spacing.sm,
  },
  accentBar: {
    borderRadius: 2,
    height: 22,
    width: 4,
  },
  captionPill: {
    backgroundColor: Theme.colors.surfaceMuted,
    borderRadius: Theme.radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
});
