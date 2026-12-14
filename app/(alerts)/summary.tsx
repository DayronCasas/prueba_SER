import EmergencySummaryScreen from "@/src/screens/emergency/emergency-summary-screen";
import { Href, router, useLocalSearchParams } from 'expo-router';

export default function SummaryRoute() {
  const params = useLocalSearchParams<{
    type: string;
    address: string;
    description: string;
    date: string;
    lat: string;
    lng: string;
    incidentId: string;
    alertId: string;
  }>();

  const handleGoHome = () => {
    router.replace('/home' as Href);
  };

  const handleGoToChat = () => {
    router.push({
      pathname: '/chat',
      params: {
        incidentId: params.incidentId,
        alertId: params.alertId
      }
    });
  };

  return (
    <EmergencySummaryScreen
      onGoHome={handleGoHome}
      onGoToChat={handleGoToChat}
    />
  );
}