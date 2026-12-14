import { useEffect, useState } from "react";

import { reverseGeocodeAddress } from "@/src/services/api";

/** Hook que resuelve coordenadas a nombre de dirección de forma asíncrona. */
export function useLocationLabel(location?: { latitude: number; longitude: number } | null) {
  const [label, setLabel] = useState<string | null>(null);
  const latitude = location?.latitude;
  const longitude = location?.longitude;

  useEffect(() => {
    if (latitude === undefined || longitude === undefined) return;

    let cancelled = false;
    // Mostrar coordenadas de fallback inmediatamente mientras se resuelve
    setLabel(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);

    reverseGeocodeAddress(latitude, longitude)
      .then((address) => {
        if (!cancelled) setLabel(address);
      })
      .catch(() => {
        // Silencioso: ya se muestra el fallback de coordenadas
      });

    return () => { cancelled = true; };
  }, [latitude, longitude]);

  return label;
}
