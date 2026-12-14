import { Ionicons } from "@expo/vector-icons";
import { Image, Pressable, StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";

type ProfileHeroCardProps = {
  dni?: string;
  initial: string;
  name: string;
  photoUrl?: string | null;
  onEdit: () => void;
};

export function ProfileHeroCard({ dni, initial, name, photoUrl, onEdit }: ProfileHeroCardProps) {
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityLabel="Editar perfil"
        accessibilityRole="button"
        onPress={onEdit}
        style={({ pressed }) => [styles.editBtn, pressed && styles.pressed]}
      >
        <Ionicons color={Theme.colors.primary} name="create-outline" size={16} />
        <AppText style={styles.editLabel} variant="caption">
          Editar
        </AppText>
      </Pressable>

      <View style={styles.avatarRing}>
        <View style={styles.avatar}>
          {photoUrl ? (
            <Image source={{ uri: photoUrl }} style={styles.avatarImage} />
          ) : (
            <AppText style={styles.avatarText} variant="titleSm">
              {initial}
            </AppText>
          )}
        </View>
      </View>

      <AppText numberOfLines={2} style={styles.name} variant="title">
        {name}
      </AppText>

      <AppText style={styles.meta} tone="muted" variant="caption">
        San Vicente de Cañete{dni ? ` · DNI ${dni}` : ""}
      </AppText>

      <View style={styles.badge}>
        <View style={styles.badgeDot} />
        <AppText style={styles.badgeLabel} variant="caption">
          Cuenta activa
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: "center",
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderRadius: Theme.radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    gap: Theme.spacing.xs,
    marginBottom: Theme.spacing.md,
    paddingHorizontal: Theme.spacing.lg,
    paddingVertical: Theme.spacing.lg,
    position: "relative",
    ...Theme.elevation.sm,
  },
  editBtn: {
    alignItems: "center",
    backgroundColor: Theme.colors.primarySoft,
    borderColor: Theme.colors.primaryMuted,
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: 4,
    left: Theme.spacing.sm,
    minHeight: Theme.touch.minTarget,
    paddingHorizontal: 12,
    position: "absolute",
    top: Theme.spacing.sm,
    zIndex: 1,
  },
  editLabel: {
    color: Theme.colors.primary,
    fontFamily: Theme.fonts.bodyBold,
  },
  pressed: {
    opacity: 0.88,
  },
  avatarRing: {
    backgroundColor: Theme.colors.primarySoft,
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    marginBottom: Theme.spacing.xs,
    marginTop: Theme.spacing.md,
    padding: 3,
  },
  avatar: {
    alignItems: "center",
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.primaryMuted,
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    borderWidth: 2,
    height: 72,
    justifyContent: "center",
    overflow: "hidden",
    width: 72,
  },
  avatarImage: {
    borderRadius: Theme.radius.full,
    height: 72,
    width: 72,
  },
  avatarText: {
    color: Theme.colors.primary,
    fontFamily: Theme.fonts.display,
    fontSize: 28,
    lineHeight: 32,
  },
  name: {
    textAlign: "center",
  },
  meta: {
    textAlign: "center",
  },
  badge: {
    alignItems: "center",
    backgroundColor: Theme.colors.successSoft,
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    flexDirection: "row",
    gap: 6,
    marginTop: Theme.spacing.xs,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  badgeDot: {
    backgroundColor: Theme.colors.success,
    borderRadius: Theme.radius.full,
    height: 7,
    width: 7,
  },
  badgeLabel: {
    color: Theme.colors.success,
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 11,
  },
});
