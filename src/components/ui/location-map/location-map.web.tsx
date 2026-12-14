import React, { createElement } from "react";
import {
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import type { LocationMapProps } from "./location-map.types";
import { Theme } from "@/src/constants/theme";

function buildOpenStreetMapEmbedUrl(lat: number, lng: number) {
  const pad = 0.008;
  const bbox = `${lng - pad},${lat - pad},${lng + pad},${lat + pad}`;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${lat}%2C${lng}`;
}

function buildGoogleMapsUrl(lat: number, lng: number) {
  return `https://www.google.com/maps?q=${lat},${lng}`;
}

/**
 * Mapa para navegador (Expo web / despliegue en VPS).
 * No usa react-native-maps: iframe de OpenStreetMap + enlace externo.
 */
export function LocationMap({
  latitude,
  longitude,
  title = "Ubicación del incidente",
  description,
  containerStyle,
}: LocationMapProps) {
  const embedUrl = buildOpenStreetMapEmbedUrl(latitude, longitude);

  const openInExternalMap = () => {
    const url = buildGoogleMapsUrl(latitude, longitude);
    if (Platform.OS === "web" && typeof window !== "undefined") {
      window.open(url, "_blank", "noopener,noreferrer");
      return;
    }
    Linking.openURL(url).catch(() => undefined);
  };

  return (
    <View style={[styles.wrapper, containerStyle]}>
      <View style={styles.mapFrame}>
        {createElement("iframe", {
          title,
          src: embedUrl,
          loading: "lazy",
          referrerPolicy: "no-referrer-when-downgrade",
          style: {
            border: 0,
            width: "100%",
            height: "100%",
            borderRadius: 8,
          },
        })}
      </View>

      {description ? (
        <Text style={styles.description} numberOfLines={2}>
          {description}
        </Text>
      ) : null}

      <Pressable
        onPress={openInExternalMap}
        style={({ pressed }) => [styles.linkBtn, pressed && styles.linkBtnPressed]}
        accessibilityRole="link"
        accessibilityLabel="Abrir ubicación en Google Maps"
      >
        <Text style={styles.linkText}>Abrir en Google Maps</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 4,
  },
  mapFrame: {
    height: 180,
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: Theme.actions.neutral.border,
  },
  description: {
    marginTop: 8,
    fontSize: 13,
    color: Theme.actions.neutral.fg,
  },
  linkBtn: {
    marginTop: 10,
    alignSelf: "flex-start",
    justifyContent: "center",
    minHeight: Theme.touch.minTarget,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: Theme.actions.info.bg,
  },
  linkBtnPressed: {
    opacity: 0.85,
  },
  linkText: {
    fontSize: 13,
    fontWeight: "600",
    color: Theme.actions.info.fg,
  },
});
