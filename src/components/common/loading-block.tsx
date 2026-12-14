import { StyleSheet, View, ViewStyle } from "react-native";

import { Theme } from "@/src/constants/theme";

type LoadingBlockProps = {
  rows?: number;
  style?: ViewStyle;
  height?: number;
};

/** Skeleton progresivo — progressive-loading (>300ms) */
export function LoadingBlock({ rows = 3, style, height }: LoadingBlockProps) {
  return (
    <View
      accessibilityLabel="Cargando contenido"
      accessibilityRole="progressbar"
      style={[styles.wrap, style, height ? { minHeight: height } : null]}
    >
      {Array.from({ length: rows }).map((_, index) => (
        <View key={index} style={styles.row}>
          <View style={[styles.avatar, index % 2 === 1 && styles.avatarSm]} />
          <View style={styles.lines}>
            <View style={[styles.line, styles.lineTitle, index % 2 === 0 ? styles.lineWide : styles.lineMid]} />
            <View style={[styles.line, styles.lineSub, styles.lineNarrow]} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    gap: Theme.spacing.md,
    padding: Theme.spacing.md,
  },
  row: { alignItems: "center", flexDirection: "row", gap: Theme.spacing.sm },
  avatar: {
    backgroundColor: Theme.colors.surfaceMuted,
    borderRadius: 12,
    height: 44,
    width: 44,
  },
  avatarSm: { height: 36, width: 36 },
  lines: { flex: 1, gap: 8 },
  line: {
    backgroundColor: Theme.colors.surfaceMuted,
    borderRadius: 6,
    height: 10,
  },
  lineTitle: { height: 12 },
  lineSub: { opacity: 0.7 },
  lineWide: { width: "72%" },
  lineMid: { width: "58%" },
  lineNarrow: { width: "42%" },
});
