import { Text, TextProps, TextStyle } from "react-native";

import { Theme } from "@/src/constants/theme";

type AppTextVariant = keyof typeof Theme.typography | "heroDisplay" | "overline" | "lead";

type AppTextTone = "default" | "muted" | "secondary" | "light" | "lightMuted" | "accent" | "danger";

type AppTextProps = TextProps & {
  variant?: AppTextVariant;
  tone?: AppTextTone;
  /** @deprecated Usa tone="light" */
  muted?: boolean;
  /** @deprecated Usa tone="light" */
  light?: boolean;
};

const variantStyles: Record<AppTextVariant, TextStyle> = {
  display: Theme.typography.display,
  displaySm: Theme.typography.displaySm,
  heroDisplay: Theme.typography.heroDisplay,
  overline: Theme.typography.overline,
  title: Theme.typography.title,
  titleSm: Theme.typography.titleSm,
  subtitle: Theme.typography.subtitle,
  body: Theme.typography.body,
  bodyStrong: Theme.typography.bodyStrong,
  lead: Theme.typography.lead,
  caption: Theme.typography.caption,
  label: Theme.typography.label,
  button: Theme.typography.button,
};

const toneStyles: Record<AppTextTone, TextStyle> = {
  default: { color: Theme.colors.text },
  muted: { color: Theme.colors.textTertiary },
  secondary: { color: Theme.colors.textSecondary },
  light: { color: Theme.colors.textOnDark },
  lightMuted: { color: Theme.colors.textOnDarkSecondary },
  accent: { color: Theme.colors.accent },
  danger: { color: Theme.colors.danger },
};

export function AppText({
  variant = "body",
  tone,
  muted,
  light,
  style,
  ...props
}: AppTextProps) {
  const resolvedTone: AppTextTone =
    tone ?? (light ? "light" : muted ? "muted" : "default");
  const typographyStyle = variantStyles[variant] ?? Theme.typography.body;

  return (
    <Text
      allowFontScaling
      maxFontSizeMultiplier={1.35}
      style={[typographyStyle, toneStyles[resolvedTone], style]}
      {...props}
    />
  );
}
