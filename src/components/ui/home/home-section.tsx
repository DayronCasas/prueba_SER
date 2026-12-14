import { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";

type HomeSectionProps = {
  children: ReactNode;
  title: string;
};

export function HomeSection({ title, children }: HomeSectionProps) {
  return (
    <View style={styles.root}>
      <AppText variant="titleSm">{title}</AppText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: Theme.spacing.md,
    marginBottom: Theme.layout.sectionGap,
  },
});
