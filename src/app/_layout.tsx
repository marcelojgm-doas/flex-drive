import { DarkTheme, ThemeProvider } from "@react-navigation/native";
import { Stack } from "expo-router";
import "../global.css";
import { useEffect } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "../lib/stores/session";

const RootLayout = () => {
  const { isAuthenticated, isLoading, initialize } = useSessionStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (isLoading) {
    return (
      <View className="flex-1 gap-2 justify-center items-center bg-neutral">
        <Text className="text-3xl text-neutral-50">FlexDrive</Text>
        <ActivityIndicator color="#dfff00" size={64} />
      </View>
    );
  }

  return (
    <ThemeProvider value={DarkTheme}>
      <SafeAreaProvider>
        <Stack>
          <Stack.Protected guard={isAuthenticated}>
            <Stack.Screen
              name="(main)/(tabs)"
              options={{ headerShown: false }}
            />
          </Stack.Protected>

          <Stack.Protected guard={!isAuthenticated}>
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          </Stack.Protected>
        </Stack>
      </SafeAreaProvider>
    </ThemeProvider>
  );
};

export default RootLayout;
