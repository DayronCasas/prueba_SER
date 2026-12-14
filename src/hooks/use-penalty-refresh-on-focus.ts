import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";

import { usePenalty } from "@/src/hooks/use-penalty";

/** Refresca castigos al volver a una pantalla autenticada. */
export function usePenaltyRefreshOnFocus() {
  const { refreshPenalty } = usePenalty();

  useFocusEffect(
    useCallback(() => {
      void refreshPenalty();
    }, [refreshPenalty]),
  );
}
