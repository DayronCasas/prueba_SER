import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common";
import { ChatTextContent } from "@/src/components/ui/chat/chat-text-content";
import { ChatVideoMessage } from "@/src/components/ui/chat/chat-video-message";
import { formatMessageTime, getSenderInitial, isCitizenMessage } from "@/src/components/ui/chat/chat-utils";
import type { ChatMessageUI } from "@/src/types";
import { Theme } from "@/src/constants/theme";

const AVATAR_SIZE = 32;
const BUBBLE_TAIL = 4;

type ChatMessageBubbleProps = {
  item: ChatMessageUI;
  onRetryImage: (id: string, uri: string) => void;
  onRetryText: (id: string, text: string) => void;
  onRetryVideo: (id: string, uri: string) => void;
};

function Avatar({ initial, variant }: { initial: string; variant: "agent" | "user" }) {
  const isUser = variant === "user";

  return (
    <View style={[styles.avatar, isUser ? styles.avatarUser : styles.avatarAgent]}>
      {isUser ? (
        <Ionicons color={Theme.colors.textOnDark} name="person" size={15} />
      ) : (
        <AppText style={styles.avatarText} variant="caption">
          {initial}
        </AppText>
      )}
    </View>
  );
}

export function ChatMessageBubble({
  item,
  onRetryImage,
  onRetryText,
  onRetryVideo,
}: ChatMessageBubbleProps) {
  const isUser = isCitizenMessage(item.senderRole);
  const isSystem = item.messageType === "SISTEMA";
  const isText = item.messageType === "TEXTO";
  const isMedia = item.messageType === "IMAGEN" || item.messageType === "VIDEO";
  const timeLabel = formatMessageTime(item.sentAt);

  if (isSystem) {
    return (
      <View style={styles.systemWrap}>
        <View style={styles.systemPill}>
          <Ionicons color={Theme.colors.textTertiary} name="information-circle-outline" size={14} />
          <AppText tone="muted" variant="caption">
            {item.content}
          </AppText>
        </View>
      </View>
    );
  }

  const bubbleContent = (
    <>
      {item.messageType === "IMAGEN" ? (
        <View style={styles.mediaWrap}>
          <Image
            contentFit="cover"
            source={{ uri: item.localUri || item.content }}
            style={[styles.image, item.isLoading && styles.mediaLoading]}
          />
          {item.isLoading ? (
            <View style={styles.overlayCenter}>
              <ActivityIndicator color={Theme.colors.textOnDark} size="large" />
            </View>
          ) : null}
          {item.isError ? (
            <Pressable
              accessibilityLabel="Reintentar envío de la imagen"
              accessibilityRole="button"
              onPress={() => onRetryImage(item.id, item.localUri ?? item.content)}
              style={styles.overlayError}
            >
              <View style={styles.retryButton}>
                <Ionicons color={Theme.colors.textOnDark} name="refresh" size={14} />
                <AppText tone="light" variant="caption">
                  Reintentar
                </AppText>
              </View>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {isText ? (
        <ChatTextContent
          content={item.content}
          isLoading={item.isLoading}
          isUser={isUser}
          onRetry={() => onRetryText(item.id, item.content)}
          showError={item.isError}
          timeLabel={timeLabel}
        />
      ) : null}

      {item.messageType === "VIDEO" ? (
        <ChatVideoMessage item={item} onRetry={onRetryVideo} />
      ) : null}

      {!isText ? (
        <View style={[styles.metaRow, isUser && isMedia && styles.metaRowMedia]}>
          {item.isLoading ? (
            <ActivityIndicator
              color={isUser ? Theme.colors.textOnDarkSecondary : Theme.colors.textTertiary}
              size={10}
            />
          ) : null}
          <AppText style={isUser && !isMedia ? styles.timeUser : styles.timeAgent}>{timeLabel}</AppText>
        </View>
      ) : null}
    </>
  );

  if (isUser) {
    return (
      <View style={styles.wrapUser}>
        <View style={styles.rowUser}>
          <View
            style={[
              styles.bubble,
              isText && styles.bubbleText,
              !isMedia && styles.bubbleUser,
              isMedia && styles.bubbleUserMedia,
            ]}
          >
            {bubbleContent}
          </View>
          <Avatar initial="T" variant="user" />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.wrapAgent}>
      <View style={styles.rowAgent}>
        <Avatar initial={getSenderInitial(item.senderName)} variant="agent" />
        <View style={styles.columnAgent}>
          <AppText numberOfLines={1} style={styles.senderName} tone="muted" variant="caption">
            {item.senderName || "Entidad de respuesta"}
          </AppText>
          <View style={[styles.bubble, isText && styles.bubbleText, styles.bubbleAgent]}>
            {bubbleContent}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapUser: {
    alignItems: "flex-end",
    marginBottom: 4,
  },
  wrapAgent: {
    alignItems: "flex-start",
    marginBottom: 4,
  },
  rowUser: {
    alignItems: "flex-end",
    flexDirection: "row",
    gap: 6,
    maxWidth: "88%",
  },
  rowAgent: {
    alignItems: "flex-end",
    flexDirection: "row",
    gap: 6,
    maxWidth: "88%",
  },
  columnAgent: {
    flex: 1,
    gap: 3,
    minWidth: 0,
  },
  avatar: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    height: AVATAR_SIZE,
    justifyContent: "center",
    width: AVATAR_SIZE,
  },
  avatarAgent: {
    backgroundColor: Theme.colors.primarySoft,
  },
  avatarUser: {
    backgroundColor: Theme.colors.primary,
  },
  avatarText: {
    color: Theme.colors.primary,
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 12,
  },
  senderName: {
    marginLeft: 4,
  },
  bubble: {
    borderCurve: "continuous",
    borderRadius: 12,
    maxWidth: "100%",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  bubbleText: {
    minWidth: 76,
    paddingBottom: 6,
    paddingHorizontal: 12,
    paddingTop: 7,
  },
  bubbleUser: {
    backgroundColor: Theme.colors.primary,
    borderBottomRightRadius: BUBBLE_TAIL,
  },
  bubbleUserMedia: {
    backgroundColor: "transparent",
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  bubbleAgent: {
    backgroundColor: Theme.colors.surface,
    borderBottomLeftRadius: BUBBLE_TAIL,
    borderColor: Theme.colors.border,
    borderWidth: StyleSheet.hairlineWidth,
    ...Theme.elevation.sm,
  },
  metaRow: {
    alignItems: "center",
    alignSelf: "flex-end",
    flexDirection: "row",
    gap: 6,
    marginTop: 4,
    paddingRight: 2,
  },
  metaRowMedia: {
    alignSelf: "flex-end",
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    borderWidth: StyleSheet.hairlineWidth,
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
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
  mediaWrap: {
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    overflow: "hidden",
    position: "relative",
  },
  image: {
    backgroundColor: Theme.colors.surfaceMuted,
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    height: 180,
    width: 210,
  },
  mediaLoading: {
    opacity: 0.55,
  },
  overlayCenter: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  overlayError: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    backgroundColor: Theme.colors.scrim,
    justifyContent: "center",
  },
  retryButton: {
    alignItems: "center",
    backgroundColor: Theme.colors.danger,
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  systemWrap: {
    alignItems: "center",
    marginVertical: Theme.spacing.xs,
  },
  systemPill: {
    alignItems: "center",
    backgroundColor: Theme.colors.surfaceSoft,
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    flexDirection: "row",
    gap: 6,
    maxWidth: "92%",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
});
