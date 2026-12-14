import { EmergencyKey } from "@/src/constants/emergency-config";
import HelpScreen from "@/src/screens/emergency/help-screen";
import { Redirect, router } from "expo-router";
import type { Href } from "expo-router";

import { usePenalty } from "@/src/hooks/use-penalty";

export default function HelpRoute() {
  const { accessAllowed } = usePenalty();

  if (!accessAllowed) {
    return <Redirect href="/" />;
  }

  const handleContinue = (selectedType: EmergencyKey) => {
    router.push({
      pathname: "/confirm",
      params: { type: selectedType },
    });
  };

  const handleCancel = () => {
    router.replace("/home" as Href);
  };

  return <HelpScreen onContinue={handleContinue} onCancel={handleCancel} />;
}
