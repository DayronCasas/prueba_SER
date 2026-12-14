import { useWindowDimensions } from "react-native";

/** Detecta pantallas pequeñas (iPhone SE, Android compacto, landscape). */
export function useCompactScreen() {
  const { height, width } = useWindowDimensions();
  const isCompactHeight = height < 700;
  const isShortHeight = height < 620;
  const isNarrow = width < 360;

  return {
    height,
    width,
    isCompactHeight,
    isShortHeight,
    isNarrow,
  };
}
