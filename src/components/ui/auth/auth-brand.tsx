import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";

type AuthBrandProps = {
  tagline?: string;
  tone?: "light" | "dark";
  compact?: boolean;
};

export function AuthBrand({ tagline, tone = "light", compact }: AuthBrandProps) {
  const isLight = tone === "light";

  return (
    <View style={[styles.root, compact && styles.compact]}>
      <LinearGradient
        colors={[Theme.colors.primary, Theme.colors.primaryLight]}
        end={{ x: 1, y: 1 }}
        start={{ x: 0, y: 0 }}
        style={[styles.mark, compact && styles.markCompact]}
      >
        <Ionicons color={Theme.colors.textOnDark} name="shield-checkmark" size={compact ? 18 : 20} />
      </LinearGradient>
      <View style={styles.copy}>
        <AppText
          style={styles.brandName}
          tone={isLight ? "light" : "default"}
          variant={compact ? "caption" : "titleSm"}
        >
          Cañete Seguro
        </AppText>
        {tagline ? (
          <AppText tone={isLight ? "lightMuted" : "muted"} variant="caption">
            {tagline}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: "center",
    flexDirection: "row",
    gap: Theme.spacing.sm,
  },
  compact: { gap: 10 },
  mark: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: 12,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  markCompact: { height: 38, width: 38 },
  copy: { gap: 2 },
  brandName: {
    fontFamily: Theme.fonts.display,
    letterSpacing: -0.2,
  },
});
