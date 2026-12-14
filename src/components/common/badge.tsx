import { StyleSheet, Text, View } from "react-native";

import { Theme } from "@/src/constants/theme";

interface BadgeProps {
  text: string;
  bgColor: string;
  textColor: string;
}

export function Badge({ text, bgColor, textColor }: BadgeProps) {
  return (
    <View style={[styles.badge, { backgroundColor: bgColor }]}>
      <Text style={[styles.text, { color: textColor }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: Theme.radius.full,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  text: {
    fontFamily: Theme.fonts.bodySemiBold,
    fontSize: 13,
  },
});