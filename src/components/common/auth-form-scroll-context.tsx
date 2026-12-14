import { createContext, useContext } from "react";
import type { View as RNView } from "react-native";

type AuthFormScrollContextValue = {
  scrollFieldIntoView: (field: RNView | null) => void;
};

export const AuthFormScrollContext = createContext<AuthFormScrollContextValue | null>(null);

export function useAuthFormScroll() {
  return useContext(AuthFormScrollContext);
}
