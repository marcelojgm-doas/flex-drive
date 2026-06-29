import { Stack } from "expo-router";
import { SafeAreaView } from "@/components/layout/safeAreaView";

const AuthLayout = () => {
  const routes = [
    { name: "sign-in", options: { headerShown: false } },
    { name: "sign-up", options: { headerShown: false } },
  ];
  return (
    <SafeAreaView className="flex-1 bg-neutral">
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
