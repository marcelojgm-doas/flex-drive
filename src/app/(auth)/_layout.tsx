import { Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

const AuthLayout = () => {
  const routes = [
    { name: "sign-in", options: { headerShown: false } },
    { name: "sign-up", options: { headerShown: false } },
  ];
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#1c1c1e" }}>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        {routes.map((route) => (
          <Stack.Screen
            key={route.name}
            name={route.name}
            options={route.options}
          />
        ))}
      </Stack>
    </SafeAreaView>
  );
};

export default AuthLayout;
