import * as Location from "expo-location";
import { Platform } from "react-native";

import { optionalString, requireObject } from "@/src/utils/contract";
import { externalRequest } from "./api-client";

export type Coordinates = { lat: number; lng: number };

export type CurrentLocationResult = {
  coords: Coordinates;
  address: string;
};

function formatCoords(lat: number, lng: number) {
  return `Coordenadas: ${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}

function formatExpoPlace(
  place: Location.LocationGeocodedAddress,
  lat: number,
  lng: number,
) {
  const parts = [
    [place.street, place.streetNumber].filter(Boolean).join(" "),
    place.city || place.subregion || place.district,
    place.region,
  ].filter(Boolean);
  return parts.join(", ") || formatCoords(lat, lng);
}

function mapBrowserGeoError(error: GeolocationPositionError): string {
  switch (error.code) {
    case error.PERMISSION_DENIED:
      return "Permiso de ubicación denegado. Actívalo en el candado de la barra de direcciones del navegador.";
    case error.POSITION_UNAVAILABLE:
      return "No se pudo determinar la ubicación. Activa el GPS o prueba en otra red.";
    case error.TIMEOUT:
      return "Tiempo de espera agotado al obtener la ubicación. Intenta de nuevo.";
    default:
      return "No se pudo obtener la ubicación en este dispositivo.";
  }
}

function getWebPosition(): Promise<Coordinates> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      reject(new Error("Tu navegador no soporta geolocalización."));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        }),
      (error) => reject(new Error(mapBrowserGeoError(error))),
      {
        enableHighAccuracy: true,
        timeout: 25_000,
        maximumAge: 60_000,
      },
    );
  });
}

async function reverseGeocodeWeb(lat: number, lng: number): Promise<string> {
  try {
    const params = new URLSearchParams({
      format: "jsonv2",
      lat: String(lat),
      lon: String(lng),
      "accept-language": "es",
    });
    const address = await externalRequest(
      `https://nominatim.openstreetmap.org/reverse?${params.toString()}`,
      (payload) => optionalString(requireObject(payload, "dirección"), "display_name"),
      {
        headers: {
          Accept: "application/json",
          "User-Agent": "CaneteSeguroApp/1.0 (emergencias)",
        },
      },
    );
    return address?.trim() || formatCoords(lat, lng);
  } catch {
    return formatCoords(lat, lng);
  }
}

async function reverseGeocodeNative(lat: number, lng: number): Promise<string> {
  try {
    const geocode = await Location.reverseGeocodeAsync({
      latitude: lat,
      longitude: lng,
    });
    if (geocode.length > 0) {
      return formatExpoPlace(geocode[0], lat, lng);
    }
  } catch {
    // En algunos entornos el geocoding nativo falla; mostramos coordenadas.
  }
  return formatCoords(lat, lng);
}

export async function reverseGeocodeAddress(lat: number, lng: number): Promise<string> {
  if (Platform.OS === "web") {
    return reverseGeocodeWeb(lat, lng);
  }
  return reverseGeocodeNative(lat, lng);
}

async function getCoordinates(): Promise<Coordinates> {
  if (Platform.OS === "web") {
    return getWebPosition();
  }

  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });

  return {
    lat: position.coords.latitude,
    lng: position.coords.longitude,
  };
}

export async function requestLocationPermission(): Promise<boolean> {
  if (Platform.OS === "web") {
    return typeof navigator !== "undefined" && Boolean(navigator.geolocation);
  }

  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === "granted";
}

export async function fetchCurrentLocation(): Promise<CurrentLocationResult> {
  if (Platform.OS !== "web") {
    const granted = await requestLocationPermission();
    if (!granted) {
      throw new Error("Permiso de ubicación denegado");
    }
  }

  const coords = await getCoordinates();
  const address = await reverseGeocodeAddress(coords.lat, coords.lng);
  return { coords, address };
}
