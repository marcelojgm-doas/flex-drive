import { useRouter } from "expo-router";
import { Text, TouchableOpacity } from "react-native";
import { Icon } from "./icon";

export const BackButton = () => {
  const { back } = useRouter();
  return (
    <TouchableOpacity
      onPress={() => back()}
      activeOpacity={0.8}
      className="flex-row items-center gap-2 mb-6 self-start"
    >
      <Icon name="chevron-back-outline" size={20} color="#a1a1aa" />
      <Text
        style={{ fontFamily: "Inter-Medium" }}
        className="text-neutral-400 text-xl"
      >
        Volver
      </Text>
    </TouchableOpacity>
  );
};
