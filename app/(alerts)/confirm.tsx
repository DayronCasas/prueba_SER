import { router } from 'expo-router';
import ConfirmEmergencyScreen from "@/src/screens/emergency/confirm-emergency-screen";

export default function ConfirmRoute() {
  return (
    <ConfirmEmergencyScreen 
      onCancel={() => router.back()}
    />
  );
}