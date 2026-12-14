import { HomeScreen } from "@/src/screens/home-screen";
import { router } from 'expo-router';
import type { Href } from 'expo-router';

import { useToast } from "@/src/components/common";
import { usePenalty } from "@/src/hooks/use-penalty";

export default function HomeRoute() {
  const { accessAllowed } = usePenalty();
  const { showToast } = useToast();

  const handleEmergencyPress = () => {
    if (!accessAllowed) {
      showToast({
        title: "Cuenta bloqueada",
        message: "No puedes reportar emergencias mientras tu cuenta esté sancionada.",
        type: "error",
      });
      return;
    }

    router.push('/help' as Href);
  };

  return <HomeScreen onEmergencyPress={handleEmergencyPress} />;
}