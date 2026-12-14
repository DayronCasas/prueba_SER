import { StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";

type ProfileSectionHeaderProps = {
  title: string;
};

export function ProfileSectionHeader({ title }: ProfileSectionHeaderProps) {
  return (
    <View style={styles.root}>
      <AppText style={styles.title} tone="muted" variant="caption">
        {title}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    marginBottom: Theme.spacing.sm,
    marginTop: Theme.spacing.xs,
  },
  title: {
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
});
