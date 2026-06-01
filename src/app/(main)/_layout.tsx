import { Stack } from "expo-router";

const MainLayout = () => {
  const routes = [
    { name: "(tabs)", options: { headerShown: false } },
    { name: "chats", options: { headerShown: false } },
    { name: "personal-info", options: { headerShown: false } },
    { name: "settings", options: { headerShown: false } },
    { name: "be-a-driver", options: { headerShown: false } },
    { name: "driver-requests", options: { headerShown: false } },
    { name: "rides-history", options: { headerShown: false } },
    { name: "help", options: { headerShown: false } },
    { name: "rides/[id]", options: { headerShown: false } },
    { name: "chats/[id]", options: { headerShown: false } },
    { name: "driver-requests/[id]", options: { headerShown: false } },
  ];

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {routes.map((route) => (
        <Stack.Screen
          key={route.name}
          name={route.name}
          options={route.options}
        />
      ))}
    </Stack>
  );
};

export default MainLayout;
