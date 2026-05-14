import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import DriverMapScreen from "@/components/ui/driver";
import PassengerMapScreen from "@/components/ui/passenger";
import { useUserStore } from "@/lib/stores/user";

const MainPage = () => {
  const { user, role, isLoading, initialize } = useUserStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (role === "DRIVER" || role === "ADMIN") {
    return <DriverMapScreen user={user} />;
  }

  return <PassengerMapScreen />;
};

export default MainPage;
