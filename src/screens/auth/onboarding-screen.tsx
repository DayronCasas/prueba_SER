import { Ionicons } from "@expo/vector-icons";
import { useRef, useState } from "react";
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  StyleSheet,
  View,
  ViewToken,
  useWindowDimensions,
} from "react-native";
import Animated from "react-native-reanimated";

import { AuthBrand } from "@/src/components/ui/auth/auth-brand";
import { AuthScreenChrome } from "@/src/components/ui/auth/auth-screen-chrome";
import { AppButton, AppText } from "@/src/components/common";
import { FeatureRow } from "@/src/components/ui/auth/feature-row";
import { Motion } from "@/src/constants/motion";
import { Theme } from "@/src/constants/theme";

type Slide = {
  id: string;
  step: string;
  icon: keyof typeof Ionicons.glyphMap;
  accent: string;
  title: string;
  description: string;
  points: string[];
};

const SLIDES: Slide[] = [
  {
    id: "1",
    step: "01",
    icon: "shield-checkmark",
    accent: Theme.colors.slideA,
    title: "Protección ciudadana",
    description:
      "Cañete Seguro conecta tu alerta con policía, bomberos y salud municipal en minutos.",
    points: ["Reporte inmediato", "Coordinación entre entidades", "Disponible 24/7"],
  },
  {
    id: "2",
    step: "02",
    icon: "navigate",
    accent: Theme.colors.slideB,
    title: "Contexto real",
    description: "Ubicación GPS, tipo de incidente y evidencias para una respuesta precisa.",
    points: ["GPS automático", "Clasificación por tipo", "Foto, audio o texto"],
  },
  {
    id: "3",
    step: "03",
    icon: "time",
    accent: Theme.colors.slideC,
    title: "Seguimiento claro",
    description: "Consulta el estado de tus reportes y mantén contacto con las entidades.",
    points: ["Historial personal", "Estados en vivo", "Comunidad más segura"],
  },
];

type OnboardingScreenProps = { onComplete: () => void };

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const listRef = useRef<FlatList<Slide>>(null);
  const [index, setIndex] = useState(0);
  const { width } = useWindowDimensions();
  const slide = SLIDES[index];
  const progress = ((index + 1) / SLIDES.length) * 100;
  const isLast = index === SLIDES.length - 1;

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems[0]?.index != null) setIndex(viewableItems[0].index);
  }).current;

  const goTo = (i: number) => listRef.current?.scrollToIndex({ animated: true, index: i });

  const footer = (
    <View style={styles.footer}>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress}%` }]} />
      </View>
      <AppButton
        icon={isLast ? "arrow-forward" : undefined}
        onPress={() => (isLast ? onComplete() : goTo(index + 1))}
        title={isLast ? "Entrar a Cañete Seguro" : "Siguiente"}
        variant={isLast ? "accent" : "primary"}
      />
      {!isLast ? (
        <Pressable accessibilityRole="button" hitSlop={12} onPress={onComplete} style={styles.skip}>
          <AppText tone="lightMuted" variant="caption">
            Omitir
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );

  return (
    <AuthScreenChrome footer={footer} variant="immersive">
      <View style={styles.shell}>
        <View style={styles.top}>
          <AuthBrand tagline="Municipalidad · San Vicente" tone="light" />
          {!isLast ? (
            <Pressable accessibilityRole="button" hitSlop={12} onPress={onComplete} style={styles.skipTop}>
              <AppText tone="lightMuted" variant="caption">
                Omitir
              </AppText>
            </Pressable>
          ) : (
            <View style={styles.skipSpacer} />
          )}
        </View>

        <AppText style={styles.stepLabel} variant="overline">
          Paso {slide.step} / 03
        </AppText>

        <FlatList
          ref={listRef}
          data={SLIDES}
          horizontal
          keyExtractor={(item) => item.id}
          onMomentumScrollEnd={(e: NativeSyntheticEvent<NativeScrollEvent>) =>
            setIndex(Math.round(e.nativeEvent.contentOffset.x / width))
          }
          onScrollToIndexFailed={({ index: i }) =>
            setTimeout(() => listRef.current?.scrollToIndex({ animated: true, index: i }), 80)
          }
          onViewableItemsChanged={onViewableItemsChanged}
          pagingEnabled
          removeClippedSubviews={Platform.OS === "android"}
          renderItem={({ item }) => (
            <View style={[styles.page, { width }]}>
              <Animated.View entering={Motion.authStep} style={styles.slideGlass}>
                <View style={styles.slideBody}>
                <View style={[styles.iconOrb, { backgroundColor: `${item.accent}22` }]}>
                  <Ionicons color={item.accent} name={item.icon} size={44} />
                </View>
                <AppText style={styles.title} tone="light" variant="displaySm">
                  {item.title}
                </AppText>
                <AppText style={styles.desc} tone="lightMuted" variant="subtitle">
                  {item.description}
                </AppText>
                <View style={styles.points}>
                  {item.points.map((point, i) => (
                    <Animated.View entering={Motion.item(i * 50)} key={point}>
                      <FeatureRow
                        description={undefined}
                        icon="checkmark-circle"
                        iconBg={`${item.accent}22`}
                        iconColor={item.accent}
                        title={point}
                      />
                    </Animated.View>
                  ))}
                </View>
                </View>
              </Animated.View>
            </View>
          )}
          showsHorizontalScrollIndicator={false}
          style={styles.list}
          viewabilityConfig={{ viewAreaCoveragePercentThreshold: 60 }}
        />
      </View>
    </AuthScreenChrome>
  );
}

const styles = StyleSheet.create({
  shell: { flex: 1 },
  top: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: Theme.layout.screenGutter,
    paddingTop: Theme.spacing.sm,
  },
  skipTop: {
    backgroundColor: Theme.colors.surfaceGlass,
    borderColor: Theme.colors.borderOnDark,
    borderRadius: Theme.radius.full,
    borderWidth: 1,
    justifyContent: "center",
    minHeight: Theme.touch.minTarget,
    paddingHorizontal: 14,
  },
  skipSpacer: { height: Theme.touch.minTarget, width: 64 },
  stepLabel: { color: Theme.colors.authHighlight, marginHorizontal: Theme.layout.screenGutter, marginTop: Theme.spacing.lg },
  list: { flex: 1 },
  page: { flex: 1, justifyContent: "center", paddingBottom: Theme.spacing.lg },
  slideGlass: {
    backgroundColor: Theme.colors.surfaceGlass,
    borderColor: Theme.colors.borderOnDark,
    borderCurve: "continuous",
    borderRadius: Theme.radius.xl,
    borderWidth: 1,
    marginHorizontal: Theme.layout.screenGutter,
    overflow: "hidden",
    paddingVertical: Theme.spacing.lg,
  },
  slideBody: { gap: Theme.spacing.md, paddingHorizontal: Theme.layout.screenGutter },
  iconOrb: {
    alignItems: "center",
    alignSelf: "flex-start",
    borderCurve: "continuous",
    borderRadius: 24,
    height: 88,
    justifyContent: "center",
    width: 88,
  },
  title: { maxWidth: 320 },
  desc: { lineHeight: 24, maxWidth: 340 },
  points: { gap: Theme.spacing.sm, marginTop: Theme.spacing.sm },
  footer: { gap: Theme.spacing.md },
  progressTrack: {
    backgroundColor: Theme.colors.surfaceGlass,
    borderRadius: Theme.radius.full,
    height: 4,
    overflow: "hidden",
  },
  progressFill: { backgroundColor: Theme.colors.accent, height: "100%" },
  skip: { alignItems: "center", minHeight: Theme.touch.minTarget, justifyContent: "center" },
});
