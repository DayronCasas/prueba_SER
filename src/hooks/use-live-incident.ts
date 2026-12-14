import { useCallback, useEffect, useState } from "react";

import { useAuth } from "@/src/hooks/use-auth";
import { useNotificationInbox } from "@/src/hooks/use-notification-inbox";
import { IncidentService, profileRequest, toLoadError } from "@/src/services/api";
import type { Incident, LoadError, UserProfileResponse } from "@/src/types";

/** Incidente de una alerta en vivo (se recarga con cada evento SSE del incidente) y perfil del solicitante. */
export function useLiveIncident(alertId?: string, incidentId?: string) {
  const { token } = useAuth();
  const { lastIncidentEvent } = useNotificationInbox();
  const [profile, setProfile] = useState<UserProfileResponse | null>(null);
  const [liveIncident, setLiveIncident] = useState<Incident | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<LoadError | null>(null);

  const loadLiveIncident = useCallback(async () => {
    if (!token || !alertId) return;
    setRefreshing(true);
    setError(null);
    try {
      const incidents = await IncidentService.getByAlertId(alertId, token);
      const current = incidents.find((incident) => incident.id === incidentId) ?? incidents[0];
      if (current) {
        setLiveIncident(current);
      }
    } catch (requestError) {
      setError(toLoadError(requestError));
    } finally {
      setRefreshing(false);
    }
  }, [alertId, incidentId, token]);

  useEffect(() => {
    loadLiveIncident();
  }, [loadLiveIncident]);

  // Auto-refresh whenever an SSE incident event arrives for this incident
  useEffect(() => {
    if (!lastIncidentEvent) return;
    const currentId = liveIncident?.id || incidentId;
    if (!currentId || !lastIncidentEvent.incidentId || lastIncidentEvent.incidentId === currentId) {
      loadLiveIncident();
    }
  }, [lastIncidentEvent, liveIncident?.id, incidentId, loadLiveIncident]);

  useEffect(() => {
    if (token) {
      profileRequest(token)
        .then(setProfile)
        .catch((err) => console.error("Error al obtener perfil en resumen:", err));
    }
  }, [token]);

  return { profile, liveIncident, refreshing, error, loadLiveIncident };
}
