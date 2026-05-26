import { Tabs } from "expo-router";
import { Icon } from "@/components/ui/icon";
import type { TabProps } from "@/types/tab";

const MainLayout = () => {
  const tabs: TabProps[] = [
    {
      name: "index",
      title: "Home",
      iconName: "home-outline",
    },
    {
      name: "rides",
      title: "Viajes",
      iconName: "car-sport-outline",
    },
    {
      name: "chats",
      title: "Chats",
      iconName: "chatbubble-outline",
    },
    {
      name: "profile",
      title: "Perfil",
      iconName: "people-circle-outline",
    },
  ];
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarInactiveTintColor: "#C8C6C7",
        tabBarActiveTintColor: "#dfff00",
        animation: "shift",
      }}
    >
      {tabs.map((tab) => {
        const { name, title, iconName } = tab;
        return (
          <Tabs.Screen
            key={name}
            name={name}
            options={{
              title,
              tabBarIcon: ({ color }) => (
                <Icon name={iconName} size={24} color={color} />
              ),
            }}
          />
        );
      })}
    </Tabs>
  );
};

export default MainLayout;
