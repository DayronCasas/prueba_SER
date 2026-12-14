import { Ionicons } from "@expo/vector-icons";
import { Image, Pressable, StyleSheet, TextInput, View } from "react-native";

import { AppText, CivicCard } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";
import type { LocalEvidence } from "@/src/types";

type EmergencyOptionalBlockProps = {
  description: string;
  descriptionError: string | null;
  disabled?: boolean;
  evidence: LocalEvidence[];
  isRecording: boolean;
  onChangeDescription: (text: string) => void;
  onPickMedia: () => void;
  onToggleRecording: () => void;
};

export function EmergencyOptionalBlock({
  description,
  descriptionError,
  disabled,
  evidence,
  isRecording,
  onChangeDescription,
  onPickMedia,
  onToggleRecording,
}: EmergencyOptionalBlockProps) {
  return (
    <CivicCard padding="md" style={styles.card} variant="flat">
      <View style={styles.header}>
        <AppText variant="bodyStrong">Detalles opcionales</AppText>
        <AppText tone="muted" variant="caption">
          Acelera el envío omitiendo esto
        </AppText>
      </View>

      <TextInput
        editable={!disabled}
        maxLength={300}
        multiline
        numberOfLines={2}
        onChangeText={onChangeDescription}
        placeholder="Breve descripción (opcional)"
        placeholderTextColor={Theme.colors.placeholder}
        style={[styles.input, descriptionError ? styles.inputError : null]}
        value={description}
      />
      {descriptionError ? (
        <AppText style={styles.errorText} tone="danger" variant="caption">
          {descriptionError}
        </AppText>
      ) : (
        <AppText style={styles.counter} tone="muted" variant="caption">
          {description.length}/300
        </AppText>
      )}

      {evidence.length > 0 ? (
        <View style={styles.thumbRow}>
          {evidence.map((ev, index) => (
            <Image key={index} source={{ uri: ev.uri }} style={styles.thumb} />
          ))}
        </View>
      ) : null}

      <View style={styles.actionsRow}>
        <Pressable
          accessibilityRole="button"
          disabled={disabled}
          onPress={onToggleRecording}
          style={({ pressed }) => [
            styles.actionBtn,
            isRecording && styles.actionBtnDanger,
            pressed && !disabled ? styles.pressed : null,
          ]}
        >
          <Ionicons
            color={isRecording ? Theme.colors.emergency : Theme.colors.primary}
            name={isRecording ? "stop-circle" : "mic-outline"}
            size={20}
          />
          <AppText
            style={isRecording ? styles.actionTextDanger : styles.actionText}
            variant="caption"
          >
            {isRecording ? "Detener" : "Voz"}
          </AppText>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          disabled={disabled}
          onPress={onPickMedia}
          style={({ pressed }) => [styles.actionBtn, pressed && !disabled ? styles.pressed : null]}
        >
          <Ionicons color={Theme.colors.primary} name="camera-outline" size={20} />
          <AppText style={styles.actionText} variant="caption">
            Foto / video
          </AppText>
        </Pressable>
      </View>
    </CivicCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: Theme.spacing.md,
  },
  header: {
    gap: 2,
    marginBottom: Theme.spacing.sm,
  },
  input: {
    backgroundColor: Theme.colors.surfaceSoft,
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    color: Theme.colors.text,
    fontFamily: Theme.fonts.body,
    fontSize: Theme.accessibility.minBodySize,
    minHeight: 72,
    padding: Theme.spacing.sm,
    textAlignVertical: "top",
  },
  inputError: {
    borderColor: Theme.colors.danger,
  },
  errorText: {
    marginTop: 4,
  },
  counter: {
    marginTop: 4,
    textAlign: "right",
  },
  thumbRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: Theme.spacing.sm,
  },
  thumb: {
    borderCurve: "continuous",
    borderRadius: Theme.radius.sm,
    height: 56,
    width: 56,
  },
  actionsRow: {
    flexDirection: "row",
    gap: Theme.spacing.sm,
    marginTop: Theme.spacing.sm,
  },
  actionBtn: {
    alignItems: "center",
    backgroundColor: Theme.colors.surfaceSoft,
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    flex: 1,
    flexDirection: "row",
    gap: 6,
    justifyContent: "center",
    minHeight: 44,
    paddingHorizontal: Theme.spacing.sm,
  },
  actionBtnDanger: {
    backgroundColor: Theme.colors.emergencySoft,
    borderColor: Theme.colors.emergencyRing,
  },
  actionText: {
    color: Theme.colors.primary,
    fontFamily: Theme.fonts.bodySemiBold,
  },
  actionTextDanger: {
    color: Theme.colors.emergency,
    fontFamily: Theme.fonts.bodySemiBold,
  },
  pressed: {
    opacity: 0.9,
  },
});
