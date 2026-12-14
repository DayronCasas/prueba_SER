import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";

import {
  AppText,
  CivicCard,
  PageHeader,
  PressableScale,
  SectionBlock,
  TabScreenShell,
  useToast,
} from "@/src/components/common";
import { Motion } from "@/src/constants/motion";
import { Theme } from "@/src/constants/theme";

const CATEGORIES = [
  { icon: "medical" as const, label: "Centros de salud", description: "Postas y hospitales", accent: Theme.colors.success },
  { icon: "shield-checkmark" as const, label: "Comisarías PNP", description: "Unidades policiales", accent: Theme.colors.primary },
  { icon: "flame" as const, label: "Bomberos", description: "Estaciones de respuesta", accent: Theme.colors.danger },
  { icon: "car" as const, label: "Serenazgo", description: "Patrullaje municipal", accent: Theme.colors.accentDark },
];

export function ExploreScreen() {
  const { showToast } = useToast();

  return (
    <TabScreenShell scrollable>
      <PageHeader
        display
        overline="Explorar"
        subtitle="Mapa y puntos de atención"
        title="Servicios cercanos"
      />

      <Animated.View entering={Motion.screen}>
        <CivicCard padding="lg" style={styles.mapCard} variant="flat">
          <View style={styles.mapHeader}>
            <View style={styles.mapIcon}>
              <Ionicons color={Theme.colors.primary} name="map-outline" size={22} />
            </View>
            <View style={styles.mapCopy}>
              <AppText variant="titleSm">Mapa interactivo</AppText>
              <AppText tone="muted" variant="caption">
                Visualiza entidades de emergencia cerca de ti.
              </AppText>
            </View>
            <View style={styles.soonBadge}>
              <AppText style={styles.soonText} variant="caption">
                Próximamente
              </AppText>
            </View>
          </View>
          <View style={styles.mapPreview}>
            <Ionicons color={Theme.colors.borderStrong} name="location-outline" size={32} />
            <AppText tone="muted" variant="caption">
              Integración cartográfica en desarrollo
            </AppText>
          </View>
        </CivicCard>
      </Animated.View>

      <SectionBlock caption="Directorio" title="Puntos de atención">
        <View style={styles.list}>
          {CATEGORIES.map((cat, index) => (
            <Animated.View entering={Motion.stagger(index)} key={cat.label}>
              <PressableScale
                onPress={() =>
                  showToast({
                    message: "Integraremos el mapa interactivo pronto.",
                    title: cat.label,
                    type: "info",
                  })
                }
                style={styles.catRow}
              >
                <View style={[styles.catIcon, { backgroundColor: `${cat.accent}12` }]}>
                  <Ionicons color={cat.accent} name={cat.icon} size={20} />
                </View>
                <View style={styles.catCopy}>
                  <AppText variant="bodyStrong">{cat.label}</AppText>
                  <AppText tone="muted" variant="caption">
                    {cat.description}
                  </AppText>
                </View>
                <Ionicons color={Theme.colors.placeholder} name="chevron-forward" size={18} />
              </PressableScale>
            </Animated.View>
          ))}
        </View>
      </SectionBlock>
    </TabScreenShell>
  );
}

const styles = StyleSheet.create({
  mapCard: { marginBottom: Theme.layout.sectionGap },
  mapHeader: { alignItems: "center", flexDirection: "row", gap: Theme.spacing.md, marginBottom: Theme.spacing.md },
  mapIcon: {
    alignItems: "center",
    backgroundColor: Theme.colors.primarySoft,
    borderCurve: "continuous",
    borderRadius: 12,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  mapCopy: { flex: 1, gap: 2 },
  soonBadge: {
    backgroundColor: Theme.colors.surfaceMuted,
    borderRadius: Theme.radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  soonText: { color: Theme.colors.textSecondary, fontFamily: Theme.fonts.bodySemiBold, fontSize: 11 },
  mapPreview: {
    alignItems: "center",
    backgroundColor: Theme.colors.surfaceMuted,
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    borderStyle: "dashed",
    borderWidth: 1,
    gap: Theme.spacing.xs,
    justifyContent: "center",
    minHeight: 120,
    padding: Theme.spacing.lg,
  },
  list: { gap: Theme.spacing.sm },
  catRow: {
    alignItems: "center",
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    flexDirection: "row",
    gap: Theme.spacing.md,
    minHeight: Theme.touch.minTarget + 8,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
  },
  catIcon: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: 12,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  catCopy: { flex: 1, gap: 2 },
});
