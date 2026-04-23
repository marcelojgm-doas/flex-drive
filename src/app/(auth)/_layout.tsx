import { Tabs } from "expo-router";
import React from "react";
import { Icon } from "@/components/ui/icon";

const AuthLayout = () => {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
        },
        tabBarInactiveTintColor: "#C8C6C7",
        tabBarActiveTintColor: "#dfff00",
        animation: "shift",
      }}
    >
      <Tabs.Screen
        name="sign-in"
        options={{
          title: "Inicio de Sesión",
          tabBarIcon: ({ color }) => (
            <Icon name="log-in-outline" size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="sign-up"
        options={{
          title: "Registro",
          tabBarIcon: ({ color }) => (
            <Icon name="person-add-outline" size={24} color={color} />
          ),
        }}
      />
    </Tabs>
  );
};

export default AuthLayout;
