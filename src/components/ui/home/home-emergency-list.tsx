import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";

import { AppText, PressableScale } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";

type EmergencyLine = {
  accent: string;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  number: string;
};

type HomeEmergencyListProps = {
  lines: EmergencyLine[];
  onCall: (number: string, label: string) => void;
};

export function HomeEmergencyList({ lines, onCall }: HomeEmergencyListProps) {
  return (
    <View style={styles.root}>
      {lines.map((line, index) => (
        <PressableScale
          accessibilityHint="Abre el marcador telefónico"
          accessibilityLabel={`Llamar a ${line.label}, ${line.number}`}
          key={line.number}
          onPress={() => onCall(line.number, line.label)}
          style={[styles.row, index < lines.length - 1 && styles.rowBorder]}
        >
          <View style={[styles.icon, { backgroundColor: `${line.accent}12` }]}>
            <Ionicons color={line.accent} name={line.icon} size={20} />
          </View>
          <View style={styles.copy}>
            <AppText variant="bodyStrong">{line.label}</AppText>
            <AppText style={[styles.number, { color: line.accent }]} variant="caption">
              {line.number}
            </AppText>
          </View>
          <View style={styles.callAction}>
            <Ionicons color={Theme.colors.primary} name="call-outline" size={18} />
          </View>
        </PressableScale>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderRadius: Theme.radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: Theme.spacing.md,
    minHeight: Theme.accessibility.touchComfort,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
  },
  rowBorder: {
    borderBottomColor: Theme.colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  icon: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: 12,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  number: {
    fontFamily: Theme.fonts.bodyExtraBold,
    fontSize: 15,
    letterSpacing: 0.4,
  },
  callAction: {
    alignItems: "center",
    backgroundColor: Theme.colors.primarySoft,
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
});
