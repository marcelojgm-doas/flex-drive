import { Stack } from "expo-router";

const AuthLayout = () => {
  const routes = [
    { name: "sign-in", options: { headerShown: false } },
    { name: "sign-up", options: { headerShown: false } },
  ];
  return (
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
  );
};

export default AuthLayout;
