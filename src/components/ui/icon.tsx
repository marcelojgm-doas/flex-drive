import Ionicons from "@expo/vector-icons/Ionicons";
import type { IconName } from "@/types/icon";

export const Icon = ({
  name,
  size,
  color,
}: {
  name: IconName;
  size: number;
  color?: string;
}) => {
  return <Ionicons name={name} size={size} color={color} />;
};
