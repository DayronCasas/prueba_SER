import { useContext } from "react";

import { PenaltyContext } from "@/src/store/penalty.store";

/** Estado de castigo de la cuenta y si puede usar la app. */
export function usePenalty() {
  const context = useContext(PenaltyContext);
  if (!context) throw new Error("usePenalty debe usarse dentro de PenaltyProvider.");
  return context;
}
