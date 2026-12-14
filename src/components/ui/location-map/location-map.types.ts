import type { StyleProp, ViewStyle } from "react-native";

import type { MapUnitMarker } from "@/src/types";

export type LocationMapProps = {
  latitude: number;
  longitude: number;
  /** Título del marcador (nativo) o del iframe (web). */
  title?: string;
  description?: string;
  containerStyle?: StyleProp<ViewStyle>;
  /** Marcadores opcionales de unidades despachadas hacia el incidente. */
  unitMarkers?: MapUnitMarker[];
};
