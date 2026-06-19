import { Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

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
      style={{ flex: 1, backgroundColor: "#1c1c1e" }}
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
