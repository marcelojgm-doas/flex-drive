import { DarkTheme, Stack, ThemeProvider } from "expo-router";
import "../global.css";
import { useEffect } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useCustomFonts } from "@/fonts";
import { useAuthStore } from "@/lib/stores/auth";

const RootLayout = () => {
  const { loaded, error } = useCustomFonts();
  const isLoading = useAuthStore((state) => state.isLoading);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const initialize = useAuthStore((state) => state.initialize);

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (isLoading || (!loaded && !error)) {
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

  const protectedRoutes = [{ name: "(main)", options: { headerShown: false } }];

  const publicRoutes = [{ name: "(auth)", options: { headerShown: false } }];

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
