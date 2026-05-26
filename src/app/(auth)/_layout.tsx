import { Tabs } from "expo-router";
import { Platform } from "react-native";
import { Icon } from "@/components/ui/icon";
import type { TabProps } from "@/types/tab";

const AuthLayout = () => {
  const tabs: TabProps[] = [
    {
      name: "sign-in",
      title: "Entrar",
      iconName: "log-in",
    },
    {
      name: "sign-up",
      title: "Registro",
      iconName: "person-add",
    },
  ];
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#0f0f10",
          borderTopWidth: 0,
          height: Platform.OS === "ios" ? 80 : 65,
          paddingBottom: Platform.OS === "ios" ? 20 : 12,
          paddingTop: 6,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontFamily: "Inter-Medium",
          letterSpacing: 0.5,
        },
        tabBarInactiveTintColor: "#71717a",
        tabBarActiveTintColor: "#dfff00",
        tabBarActiveBackgroundColor: "transparent",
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

export default AuthLayout;
