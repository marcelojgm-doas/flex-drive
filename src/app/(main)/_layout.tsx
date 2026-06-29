import { Stack } from "expo-router";
import { SafeAreaView } from "@/components/layout/safeAreaView";

const MainLayout = () => {
  const routes = [
    { name: "(tabs)", options: { headerShown: false } },
    { name: "personal-info", options: { headerShown: false } },
    { name: "settings", options: { headerShown: false } },
    { name: "be-a-driver", options: { headerShown: false } },
    { name: "help", options: { headerShown: false } },
    { name: "driver-requests", options: { headerShown: false } },
  ];

  return (
    <SafeAreaView
      edges={["top", "right", "left"]}
      className="flex-1 bg-background"
    >
      <Stack screenOptions={{ headerShown: false }}>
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

export default MainLayout;
