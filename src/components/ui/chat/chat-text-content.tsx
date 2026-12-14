import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

import { AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";

const TIME_GHOST = "00:00 am";

type ChatTextContentProps = {
  content: string;
  isLoading?: boolean;
  isUser: boolean;
  onRetry?: () => void;
  showError?: boolean;
  timeLabel: string;
};

/** Patrón WhatsApp: reserva espacio invisible para la hora en la última línea. */
export function ChatTextContent({
  content,
  isLoading,
  isUser,
  onRetry,
  showError,
  timeLabel,
}: ChatTextContentProps) {
  return (
    <View style={styles.textBubbleInner}>
      <AppText
        style={[styles.messageText, isUser ? styles.messageTextUser : undefined, isLoading && styles.loadingText]}
      >
        {content}
        <Text style={styles.timeGhost}>{`  ${TIME_GHOST}  `}</Text>
      </AppText>

      <View style={styles.timeAnchor}>
        {isLoading ? (
          <ActivityIndicator
            color={isUser ? Theme.colors.textOnDarkSecondary : Theme.colors.textTertiary}
            size={10}
          />
        ) : null}
        <AppText style={isUser ? styles.timeUser : styles.timeAgent}>{timeLabel}</AppText>
      </View>

      {showError && onRetry ? (
        <Pressable accessibilityRole="button" onPress={onRetry} style={styles.retryInline}>
          <Ionicons color={Theme.colors.danger} name="refresh" size={12} />
          <AppText tone="danger" variant="caption">
            Toca para reintentar
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  textBubbleInner: {
    position: "relative",
  },
  messageText: {
    color: Theme.colors.text,
    fontFamily: Theme.fonts.body,
    fontSize: Theme.accessibility.minBodySize,
    lineHeight: 22,
  },
  messageTextUser: {
    color: Theme.colors.textOnDark,
  },
  loadingText: {
    opacity: 0.75,
  },
  timeGhost: {
    color: "transparent",
    fontFamily: Theme.fonts.bodyMedium,
    fontSize: 11,
    lineHeight: 11,
  },
  timeAnchor: {
    alignItems: "center",
    bottom: 0,
    flexDirection: "row",
    gap: 4,
    position: "absolute",
    right: 0,
  },
  timeUser: {
    color: Theme.colors.textOnDarkSecondary,
    fontFamily: Theme.fonts.bodyMedium,
    fontSize: 11,
    lineHeight: 14,
  },
  timeAgent: {
    color: Theme.colors.textTertiary,
    fontFamily: Theme.fonts.bodyMedium,
    fontSize: 11,
    lineHeight: 14,
  },
  retryInline: {
    alignItems: "center",
    flexDirection: "row",
    gap: 4,
    minHeight: Theme.touch.minTarget,
  },
});
