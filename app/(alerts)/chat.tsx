import ChatScreen from "@/src/screens/chat/chat-screen";
import { router, useLocalSearchParams } from 'expo-router';

export default function ChatRoute() {
const { incidentId, alertId } = useLocalSearchParams<{ incidentId: string; alertId: string }>();
  return <ChatScreen incidentId={incidentId} alertId={alertId} onBack={() => router.back()} />;
}