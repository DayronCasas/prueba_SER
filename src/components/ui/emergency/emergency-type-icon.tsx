import { Ionicons } from "@expo/vector-icons";

import { EMERGENCY_CONFIG, EmergencyKey } from "@/src/constants/emergency-config";

type EmergencyTypeIconProps = {
  color?: string;
  size?: number;
  type: EmergencyKey;
};

export function EmergencyTypeIcon({ type, size = 28, color }: EmergencyTypeIconProps) {
  const config = EMERGENCY_CONFIG[type];
  return <Ionicons color={color ?? config.color} name={config.icon} size={size} />;
}
