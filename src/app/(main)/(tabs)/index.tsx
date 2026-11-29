import { Text, View } from "react-native";
import { AndroidDriverMapScreen } from "@/components/ui/driver";
import { useAuthStore } from "@/lib/stores/auth";

const MainPage = () => {
  const user = useAuthStore((state) => state.user);
  const role = useAuthStore((state) => state.role);

  return role === "PASSENGER" ? (
    <View className="flex-1">
      <Text className="text-blue-50">Putos</Text>
    </View>
  ) : (
    <AndroidDriverMapScreen user={user} />
  );
};

export default MainPage;
