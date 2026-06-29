import { useRouter } from "expo-router";
import { Pressable, Text } from "react-native";
import { Icon } from "./icon";

export const BackButton = () => {
  const { back } = useRouter();
  return (
    <Pressable
      onPress={() => back()}
      className="flex-row items-center gap-2 mb-6 self-start"
      style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
    >
      <Icon name="chevron-back-outline" size={20} color="#a1a1aa" />
      <Text className="text-neutral-400 text-xl font-inter-medium">Volver</Text>
    </Pressable>
  );
};
