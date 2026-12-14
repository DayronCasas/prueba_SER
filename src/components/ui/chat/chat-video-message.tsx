import { Ionicons } from "@expo/vector-icons";
import { useVideoPlayer, VideoView } from "expo-video";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";
import type { ChatMessageUI } from "@/src/types";

type ChatVideoMessageProps = {
  item: ChatMessageUI;
  onRetry: (id: string, uri: string) => void;
};

export function ChatVideoMessage({ item, onRetry }: ChatVideoMessageProps) {
  const videoSource = item.localUri || item.content;

  const player = useVideoPlayer(videoSource, (instance) => {
    instance.loop = false;
    instance.muted = false;
  });

  return (
    <View style={styles.container}>
      <VideoView
        allowsFullscreen
        allowsPictureInPicture
        player={player}
        style={[styles.video, item.isLoading && styles.loading]}
      />

      {item.isLoading ? (
        <View style={styles.overlayCenter}>
          <ActivityIndicator color={Theme.colors.textOnDark} size="large" />
        </View>
      ) : null}

      {item.isError ? (
        <Pressable
          accessibilityLabel="Reintentar envío del video"
          accessibilityRole="button"
          onPress={() => onRetry(item.id, item.localUri ?? item.content)}
          style={styles.overlayError}
        >
          <View style={styles.retryButton}>
            <Ionicons color={Theme.colors.textOnDark} name="refresh" size={14} />
            <AppText tone="light" variant="caption">
              Reintentar video
            </AppText>
          </View>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    overflow: "hidden",
    position: "relative",
  },
  video: {
    backgroundColor: Theme.colors.authDeep,
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    height: 180,
    width: 210,
  },
  loading: {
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
});
