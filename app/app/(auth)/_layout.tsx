import { Stack } from "expo-router";

import { stackOptions } from "@/lib/nav";

export const unstable_settings = {
  initialRouteName: "welcome",
};

export default function AuthLayout() {
  return (
    <Stack screenOptions={stackOptions}>
      <Stack.Screen name="welcome" options={{ headerShown: false }} />
    </Stack>
  );
}
