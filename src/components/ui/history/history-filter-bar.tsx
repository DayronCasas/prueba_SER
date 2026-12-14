import { Ionicons } from "@expo/vector-icons";
import { useRef, useState } from "react";
import { Animated, Pressable, ScrollView, StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common";
import { EmergencyTypeIcon } from "@/src/components/ui/emergency/emergency-type-icon";
import { EMERGENCY_CONFIG, EMERGENCY_KEYS, type EmergencyKey } from "@/src/constants/emergency-config";
import { Theme } from "@/src/constants/theme";

// ---------------------------------------------------------------------------
// Tipos
// ---------------------------------------------------------------------------

export type StatusFilter = "TODOS" | "PENDIENTE" | "ACTIVA" | "RESUELTA" | "CANCELADA";
export type TypeFilter = "TODOS" | EmergencyKey;

type HistoryFilterBarProps = {
  activeStatus: StatusFilter;
  activeType: TypeFilter;
  onStatusChange: (status: StatusFilter) => void;
  onTypeChange: (type: TypeFilter) => void;
};

// ---------------------------------------------------------------------------
// Configuración de chips de estado
// ---------------------------------------------------------------------------

type StatusChip = {
  value: StatusFilter;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  soft: string;
};

const STATUS_CHIPS: StatusChip[] = [
  {
    value: "TODOS",
    label: "Todos",
    icon: "layers-outline",
    color: Theme.colors.textSecondary,
    soft: Theme.colors.surfaceMuted,
  },
  {
    value: "PENDIENTE",
    label: "Pendiente",
    icon: "time-outline",
    color: Theme.colors.warning,
    soft: Theme.colors.warningSoft,
  },
  {
    value: "ACTIVA",
    label: "Activa",
    icon: "pulse-outline",
    color: Theme.colors.primary,
    soft: Theme.colors.primarySoft,
  },
  {
    value: "RESUELTA",
    label: "Resuelta",
    icon: "checkmark-done-outline",
    color: Theme.colors.success,
    soft: Theme.colors.successSoft,
  },
  {
    value: "CANCELADA",
    label: "Cancelada",
    icon: "ban-outline",
    color: Theme.colors.muted,
    soft: Theme.colors.surfaceSoft,
  },
];

// Altura aproximada de las dos filas de chips + gap
const PANEL_HEIGHT = Theme.spacing.sm + Theme.touch.minTarget * 2 + Theme.spacing.xs;

// ---------------------------------------------------------------------------
// Componente
// ---------------------------------------------------------------------------

export function HistoryFilterBar({
  activeStatus,
  activeType,
  onStatusChange,
  onTypeChange,
}: HistoryFilterBarProps) {
  const [open, setOpen] = useState(false);
  const animHeight = useRef(new Animated.Value(0)).current;
  const animOpacity = useRef(new Animated.Value(0)).current;

  const togglePanel = () => {
    const toValue = open ? 0 : 1;
    setOpen(!open);
    Animated.parallel([
      Animated.spring(animHeight, {
        toValue,
        useNativeDriver: false,
        bounciness: 4,
      }),
      Animated.timing(animOpacity, {
        toValue,
        duration: 180,
        useNativeDriver: false,
      }),
    ]).start();
  };

  const types: { value: TypeFilter; label: string }[] = [
    { value: "TODOS", label: "Todos" },
    ...EMERGENCY_KEYS.map((key) => ({
      value: key,
      label: EMERGENCY_CONFIG[key].label,
    })),
  ];

  // Cuenta filtros activos (distintos de "TODOS")
  const activeFilters =
    (activeStatus !== "TODOS" ? 1 : 0) + (activeType !== "TODOS" ? 1 : 0);
  const hasFilters = activeFilters > 0;

  const panelHeight = animHeight.interpolate({
    inputRange: [0, 1],
    outputRange: [0, PANEL_HEIGHT],
  });

  return (
    <View style={styles.wrapper}>
      {/* Botón toggle */}
      <Pressable
        accessibilityLabel={open ? "Ocultar filtros" : "Mostrar filtros"}
        accessibilityRole="button"
        onPress={togglePanel}
        style={({ pressed }) => [styles.toggleBtn, hasFilters && styles.toggleBtnActive, pressed && styles.pressed]}
      >
        <Ionicons
          color={hasFilters ? Theme.colors.primary : Theme.colors.textSecondary}
          name="filter-outline"
          size={15}
        />
        <AppText
          style={[styles.toggleLabel, hasFilters && styles.toggleLabelActive]}
          variant="caption"
        >
          Filtrar
        </AppText>

        {/* Badge con número de filtros activos */}
        {hasFilters ? (
          <View style={styles.badge}>
            <AppText style={styles.badgeText} variant="caption">
              {activeFilters}
            </AppText>
          </View>
        ) : null}

        <Ionicons
          color={hasFilters ? Theme.colors.primary : Theme.colors.textTertiary}
          name={open ? "chevron-up" : "chevron-down"}
          size={14}
        />
      </Pressable>

      {/* Panel desplegable animado */}
      <Animated.View style={[styles.panel, { height: panelHeight, opacity: animOpacity }]}>
        <View style={styles.panelInner}>
          {/* Fila 1: filtro por estado */}
          <ScrollView
            contentContainerStyle={styles.row}
            horizontal
            showsHorizontalScrollIndicator={false}
          >
            {STATUS_CHIPS.map((chip) => {
              const active = activeStatus === chip.value;
              return (
                <Pressable
                  accessibilityLabel={`Filtrar por estado: ${chip.label}`}
                  accessibilityRole="button"
                  key={chip.value}
                  onPress={() => onStatusChange(chip.value)}
                  style={({ pressed }) => [
                    styles.chip,
                    active && { backgroundColor: chip.soft, borderColor: chip.color },
                    pressed && styles.pressed,
                  ]}
                >
                  <Ionicons
                    color={active ? chip.color : Theme.colors.textTertiary}
                    name={chip.icon}
                    size={13}
                  />
                  <AppText
                    numberOfLines={1}
                    style={[styles.chipLabel, active && { color: chip.color }]}
                    variant="caption"
                  >
                    {chip.label}
                  </AppText>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Fila 2: filtro por tipo de emergencia */}
          <ScrollView
            contentContainerStyle={styles.row}
            horizontal
            showsHorizontalScrollIndicator={false}
          >
            {types.map(({ value, label }) => {
              const active = activeType === value;
              const config = value !== "TODOS" ? EMERGENCY_CONFIG[value] : null;
              const activeColor = config?.color ?? Theme.colors.textSecondary;
              const activeBg = config?.bgColor ?? Theme.colors.surfaceMuted;

              return (
                <Pressable
                  accessibilityLabel={`Filtrar por tipo: ${label}`}
                  accessibilityRole="button"
                  key={value}
                  onPress={() => onTypeChange(value)}
                  style={({ pressed }) => [
                    styles.chip,
                    active && { backgroundColor: activeBg, borderColor: activeColor },
                    pressed && styles.pressed,
                  ]}
                >
                  {value !== "TODOS" ? (
                    <EmergencyTypeIcon
                      color={active ? activeColor : Theme.colors.textTertiary}
                      size={13}
                      type={value}
                    />
                  ) : (
                    <Ionicons
                      color={active ? Theme.colors.textSecondary : Theme.colors.textTertiary}
                      name="apps-outline"
                      size={13}
                    />
                  )}
                  <AppText
                    numberOfLines={1}
                    style={[styles.chipLabel, active && { color: activeColor }]}
                    variant="caption"
                  >
                    {label}
                  </AppText>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </Animated.View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Estilos
// ---------------------------------------------------------------------------

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: Theme.spacing.sm,
  },
  // Botón toggle
  toggleBtn: {
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: Theme.colors.surfaceSoft,
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: 5,
    minHeight: Theme.touch.minTarget,
    paddingHorizontal: Theme.spacing.sm,
  },
  toggleBtnActive: {
    backgroundColor: Theme.colors.primarySoft,
    borderColor: Theme.colors.primary,
  },
  toggleLabel: {
    color: Theme.colors.textSecondary,
    fontFamily: Theme.fonts.bodySemiBold,
  },
  toggleLabelActive: {
    color: Theme.colors.primary,
  },
  badge: {
    alignItems: "center",
    backgroundColor: Theme.colors.primary,
    borderRadius: Theme.radius.full,
    height: 17,
    justifyContent: "center",
    minWidth: 17,
    paddingHorizontal: 4,
  },
  badgeText: {
    color: Theme.colors.textOnDark,
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 10,
    lineHeight: 12,
  },
  // Panel animado
  panel: {
    overflow: "hidden",
  },
  panelInner: {
    gap: Theme.spacing.xs,
    paddingTop: Theme.spacing.sm,
  },
  // Chips
  row: {
    flexDirection: "row",
    gap: Theme.spacing.xs,
  },
  chip: {
    alignItems: "center",
    backgroundColor: Theme.colors.surfaceSoft,
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: 4,
    minHeight: Theme.touch.minTarget,
    paddingHorizontal: Theme.spacing.sm,
  },
  chipLabel: {
    color: Theme.colors.textTertiary,
    fontFamily: Theme.fonts.bodySemiBold,
  },
  pressed: {
    opacity: 0.8,
  },
});
