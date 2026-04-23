import { Icon } from "@/components/ui/icon";
import { Tabs } from "expo-router";

const MainLayout = () => {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarInactiveTintColor: "#C8C6C7",
        tabBarActiveTintColor: "#dfff00",
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => (
            <Icon name="home-outline" size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Perfil",
          tabBarIcon: ({ color }) => (
            <Icon name="people-circle-outline" size={24} color={color} />
          ),
        }}
      />
    </Tabs>
  );
};

export default MainLayout;
