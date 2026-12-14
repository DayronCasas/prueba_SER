import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { WebView } from "react-native-webview";

import type { LocationMapProps } from "./location-map.types";
import { Theme } from "@/src/constants/theme";

/**
 * Mapa nativo (iOS / Android) con OpenStreetMap + Leaflet en WebView.
 * No requiere Google Maps API Key ni facturación, y soporta el marcador principal
 * más los marcadores de unidades despachadas (`unitMarkers`).
 */
export function LocationMap({
  latitude,
  longitude,
  title = "Ubicación",
  description,
  containerStyle,
  unitMarkers = [],
}: LocationMapProps) {
  const html = useMemo(() => {
    const payload = JSON.stringify({
      latitude,
      longitude,
      title,
      description: description ?? "",
      dangerColor: Theme.colors.danger,
      unitColor: Theme.tones.blue.fg,
      unitMarkers: unitMarkers.map((u) => ({
        latitude: u.latitude,
        longitude: u.longitude,
        title: u.title,
        description: u.description ?? "",
      })),
    });

    return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #e2e8f0; }
    .leaflet-control-attribution { font-size: 9px !important; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    (function () {
      var data = ${payload};
      var zoom = data.unitMarkers.length > 0 ? 14 : 16;
      var map = L.map("map", { zoomControl: false }).setView([data.latitude, data.longitude], zoom);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap"
      }).addTo(map);

      function makePin(color) {
        return L.divIcon({
          className: "",
          iconSize: [20, 20],
          iconAnchor: [10, 10],
          html: '<div style="width:18px;height:18px;border-radius:50%;background:' + color + ';border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></div>'
        });
      }

      var bounds = [[data.latitude, data.longitude]];
      var mainMarker = L.marker([data.latitude, data.longitude], { icon: makePin(data.dangerColor) }).addTo(map);
      if (data.title || data.description) {
        mainMarker.bindPopup((data.title || "") + (data.description ? "<br/>" + data.description : ""));
      }

      data.unitMarkers.forEach(function (u) {
        bounds.push([u.latitude, u.longitude]);
        var m = L.marker([u.latitude, u.longitude], { icon: makePin(data.unitColor) }).addTo(map);
        if (u.title || u.description) {
          m.bindPopup((u.title || "") + (u.description ? "<br/>" + u.description : ""));
        }
      });

      if (bounds.length > 1) {
        map.fitBounds(bounds, { padding: [24, 24], maxZoom: 16 });
      }
    })();
  </script>
</body>
</html>`;
  }, [latitude, longitude, title, description, unitMarkers]);

  return (
    <View style={[styles.container, containerStyle]}>
      <WebView
        originWhitelist={["*"]}
        source={{ html }}
        style={styles.map}
        javaScriptEnabled
        domStorageEnabled
        scrollEnabled={false}
        nestedScrollEnabled={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 180,
    borderRadius: 8,
    overflow: "hidden",
  },
  map: {
    width: "100%",
    height: "100%",
    backgroundColor: "#e2e8f0",
  },
});
