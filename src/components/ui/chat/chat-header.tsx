import { StyleSheet, View } from "react-native";

import { AppText, IconButton } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";

type ChatHeaderProps = {
  messageCount: number;
  onBack?: () => void;
};

export function ChatHeader({ messageCount, onBack }: ChatHeaderProps) {
  return (
    <View style={styles.root}>
      {onBack ? (
        <IconButton accessibilityLabel="Volver" icon="arrow-back" onPress={onBack} variant="ghost" />
      ) : (
        <View style={styles.backSpacer} />
      )}

      <View style={styles.copy}>
        <AppText numberOfLines={1} variant="bodyStrong">
          Chat del incidente
        </AppText>
        <View style={styles.metaRow}>
          <View style={styles.liveDot} />
          <AppText tone="muted" variant="caption">
            Canal seguro
            {messageCount > 0 ? ` · ${messageCount} mensaje${messageCount === 1 ? "" : "s"}` : ""}
          </AppText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: "center",
    backgroundColor: Theme.colors.surface,
    borderBottomColor: Theme.colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: Theme.spacing.xs,
    paddingHorizontal: Theme.spacing.sm,
    paddingVertical: Theme.spacing.sm,
  },
  backSpacer: {
    width: Theme.touch.minTarget,
  },
  copy: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  metaRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
  },
  liveDot: {
    backgroundColor: Theme.colors.success,
    borderRadius: Theme.radius.full,
    height: 7,
    width: 7,
  },
});
