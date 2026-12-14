import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";
import { PENALTY_LEVEL, penaltyWarningMessage } from "@/src/utils/penalty";
import type { PenaltyState } from "@/src/types";

type PenaltyWarningBannerProps = {
  penalty: PenaltyState;
};

export function PenaltyWarningBanner({ penalty }: PenaltyWarningBannerProps) {
  if (penalty.level <= PENALTY_LEVEL.NONE) {
    return null;
  }

  const copy = penaltyWarningMessage(penalty);
  const isBlock = penalty.level >= PENALTY_LEVEL.TEMPORARY_BLOCK;

  return (
    <View
      style={[
        styles.root,
        isBlock ? styles.rootDanger : styles.rootWarning,
      ]}
    >
      <Ionicons
        color={isBlock ? Theme.colors.danger : Theme.colors.warning}
        name={isBlock ? "ban" : "warning"}
        size={18}
      />
      <View style={styles.copy}>
        <AppText style={styles.title} variant="bodyStrong">
          {copy.title}
        </AppText>
        <AppText style={styles.body} tone="secondary" variant="caption">
          {copy.body}
        </AppText>
        {penalty.reason ? (
          <AppText style={styles.reason} tone="muted" variant="caption">
            Motivo: {penalty.reason}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: "flex-start",
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    flexDirection: "row",
    gap: Theme.spacing.sm,
    marginBottom: Theme.layout.sectionGap,
    padding: Theme.spacing.md,
  },
  rootWarning: {
    backgroundColor: Theme.colors.warningSoft,
    borderColor: Theme.colors.warningSoft,
  },
  rootDanger: {
    backgroundColor: Theme.colors.dangerSoft,
    borderColor: Theme.colors.emergencyRing,
  },
  copy: {
    flex: 1,
    gap: 4,
  },
  title: {
    color: Theme.colors.accentText,
  },
  body: {
    lineHeight: 18,
  },
  reason: {
    lineHeight: 18,
    marginTop: 2,
  },
});
