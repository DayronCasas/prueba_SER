import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { FlatList, Linking, Modal, Pressable, StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";

type EvidenceItem = {
  content: string;
  type: string;
};

type HistoryEvidenceSheetProps = {
  evidence: EvidenceItem[];
  visible: boolean;
  onClose: () => void;
};

/** Evidencia adjunta: imagen, nota de voz o video. */
function EvidenceCard({ ev }: { ev: EvidenceItem }) {
  const type = ev.type.toUpperCase();

  if (type === "FOTO" || type === "IMAGE" || type === "IMAGEN") {
    return (
      <View style={styles.mediaCard}>
        <View style={styles.mediaLabel}>
          <Ionicons color={Theme.colors.primary} name="image-outline" size={16} />
          <AppText tone="muted" variant="caption">
            Imagen
          </AppText>
        </View>
        <Image
          contentFit="cover"
          source={{ uri: ev.content }}
          style={styles.image}
        />
      </View>
    );
  }

  if (type === "AUDIO") {
    return (
      <Pressable
        accessibilityRole="link"
        onPress={() => Linking.openURL(ev.content)}
        style={({ pressed }) => [styles.audioRow, pressed && styles.pressed]}
      >
        <View style={styles.audioIcon}>
          <Ionicons color={Theme.colors.success} name="play" size={18} />
        </View>
        <View style={styles.audioCopy}>
          <AppText variant="bodyStrong">Nota de voz</AppText>
          <AppText tone="muted" variant="caption">
            Toca para reproducir
          </AppText>
        </View>
        <Ionicons color={Theme.colors.textTertiary} name="chevron-forward" size={18} />
      </Pressable>
    );
  }

  if (type === "VIDEO") {
    return (
      <View style={styles.videoRow}>
        <View style={styles.videoIcon}>
          <Ionicons color={Theme.colors.textOnDark} name="videocam" size={20} />
        </View>
        <View style={styles.audioCopy}>
          <AppText tone="light" variant="bodyStrong">
            Video adjunto
          </AppText>
          <AppText tone="light" variant="caption">
            Disponible en el chat del incidente
          </AppText>
        </View>
      </View>
    );
  }

  return null;
}

export function HistoryEvidenceSheet({ evidence, visible, onClose }: HistoryEvidenceSheetProps) {
  return (
    <Modal animationType="slide" onRequestClose={onClose} transparent visible={visible}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <View style={styles.headerCopy}>
              <AppText variant="titleSm">Evidencias adjuntas</AppText>
              <AppText tone="secondary" variant="caption">
                {evidence.length} {evidence.length === 1 ? "archivo" : "archivos"}
              </AppText>
            </View>
            <Pressable
              accessibilityLabel="Cerrar evidencias"
              accessibilityRole="button"
              onPress={onClose}
              style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}
            >
              <Ionicons color={Theme.colors.textSecondary} name="close" size={20} />
            </Pressable>
          </View>

          <FlatList
            contentContainerStyle={styles.scroll}
            data={evidence}
            keyExtractor={(ev, index) => `${ev.type}-${index}`}
            renderItem={({ item }) => <EvidenceCard ev={item} />}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    backgroundColor: Theme.colors.overlay,
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: Theme.colors.surface,
    borderTopLeftRadius: Theme.radius.xl,
    borderTopRightRadius: Theme.radius.xl,
    maxHeight: "88%",
    paddingBottom: Theme.spacing.lg,
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: Theme.spacing.sm,
  },
  handle: {
    alignSelf: "center",
    backgroundColor: Theme.colors.border,
    borderRadius: Theme.radius.full,
    height: 4,
    marginBottom: Theme.spacing.sm,
    width: 40,
  },
  header: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: Theme.spacing.sm,
    justifyContent: "space-between",
    marginBottom: Theme.spacing.md,
  },
  headerCopy: {
    flex: 1,
    gap: 4,
  },
  closeBtn: {
    alignItems: "center",
    backgroundColor: Theme.colors.surfaceSoft,
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    height: Theme.touch.minTarget,
    justifyContent: "center",
    width: Theme.touch.minTarget,
  },
  scroll: {
    gap: Theme.spacing.sm,
    paddingBottom: Theme.spacing.sm,
  },
  mediaCard: {
    backgroundColor: Theme.colors.surfaceSoft,
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    gap: Theme.spacing.xs,
    overflow: "hidden",
    padding: Theme.spacing.sm,
  },
  mediaLabel: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
  },
  image: {
    backgroundColor: Theme.colors.surfaceMuted,
    borderCurve: "continuous",
    borderRadius: Theme.radius.sm,
    height: 220,
    width: "100%",
  },
  audioRow: {
    alignItems: "center",
    backgroundColor: Theme.colors.surfaceSoft,
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: Theme.spacing.sm,
    padding: Theme.spacing.sm,
  },
  audioIcon: {
    alignItems: "center",
    backgroundColor: Theme.colors.successSoft,
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  audioCopy: {
    flex: 1,
    gap: 2,
  },
  videoRow: {
    alignItems: "center",
    backgroundColor: Theme.colors.authDeep,
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    flexDirection: "row",
    gap: Theme.spacing.sm,
    padding: Theme.spacing.md,
  },
  videoIcon: {
    alignItems: "center",
    backgroundColor: Theme.colors.surfaceGlassSoft,
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  pressed: {
    opacity: 0.88,
  },
});
