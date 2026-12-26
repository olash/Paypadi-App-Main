import { Stack } from "expo-router";

import { stackOptions } from "@/lib/nav";

export const unstable_settings = {
  initialRouteName: "start",
};

export default function OnboardingLayout() {
  return (
    <Stack screenOptions={stackOptions}>
      <Stack.Screen name="start" options={{ headerShown: false, animation: "none" }} />
    </Stack>
  );
}
