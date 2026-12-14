import { ReactNode } from "react";
import { ViewStyle } from "react-native";

import { CivicScreen } from "@/src/components/common/civic-screen";

type TabScreenShellProps = {
  children: ReactNode;
  scrollable?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  contentStyle?: ViewStyle;
  /** @deprecated CivicScreen always renders the civic band */
  civicBand?: boolean;
};

/** Alias de CivicScreen para tabs — evita duplicar la banda institucional */
export function TabScreenShell({ scrollable = false, civicBand: _civicBand = true, ...props }: TabScreenShellProps) {
  return <CivicScreen scrollable={scrollable} {...props} />;
}
