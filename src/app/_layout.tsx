import { DarkTheme, ThemeProvider } from "@react-navigation/native";
import { Stack } from "expo-router";
import "../global.css";
import { useEffect } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useCustomFonts } from "@/fonts";
import { useSessionStore } from "../lib/stores/session";

const RootLayout = () => {
  const { loaded, error } = useCustomFonts();
  const { isAuthenticated, isLoading, initialize } = useSessionStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (isLoading) {
    return (
      <View className="flex-1 gap-2 justify-center items-center bg-neutral">
        <Text
          style={{ fontFamily: "SpaceGrotesk-Bold" }}
          className="text-4xl text-neutral-50 tracking-widest"
        >
          Flex Drive
        </Text>
        <ActivityIndicator color="#dfff00" size={64} />
      </View>
    );
  }

  const protectedRoutes = [
    { name: "(main)/(tabs)", options: { headerShown: false } },
    { name: "(main)/chats", options: { headerShown: false } },
    { name: "(main)/driver-requests/[id]", options: { headerShown: false } },
    { name: "(main)/rides/[id]", options: { headerShown: false } },
    { name: "(main)/be-a-driver", options: { headerShown: false } },
    { name: "(main)/driver-requests", options: { headerShown: false } },
    { name: "(main)/settings", options: { headerShown: false } },
    { name: "(main)/personal-info", options: { headerShown: false } },
  ];

  const publicRoutes = [
    { name: "(auth)/sign-in", options: { headerShown: false } },
    { name: "(auth)/sign-up", options: { headerShown: false } },
  ];

  return (
    <ThemeProvider value={DarkTheme}>
      <SafeAreaProvider>
        <Stack>
          <Stack.Protected guard={isAuthenticated}>
            {protectedRoutes.map((route) => (
              <Stack.Screen
                key={route.name}
                name={route.name}
                options={route.options}
              />
            ))}
          </Stack.Protected>

          <Stack.Protected guard={!isAuthenticated}>
            {publicRoutes.map((route) => (
              <Stack.Screen
                key={route.name}
                name={route.name}
                options={route.options}
              />
            ))}
          </Stack.Protected>
        </Stack>
      </SafeAreaProvider>
    </ThemeProvider>
  );
};

export default RootLayout;
