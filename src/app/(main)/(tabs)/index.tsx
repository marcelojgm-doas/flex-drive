import { useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { useUserStore } from "@/lib/stores/user";
import DriverMapScreen from "@/components/ui/driver";
import PassengerMapScreen from "@/components/ui/passenger";

const MainPage = () => {
  const { user, role, isLoading, initialize } = useUserStore();
  console.log(role);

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
