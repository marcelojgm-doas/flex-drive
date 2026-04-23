import { ComponentProps } from "react";
import Ionicons from "@expo/vector-icons/Ionicons";

type IconName = ComponentProps<typeof Ionicons>["name"];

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
