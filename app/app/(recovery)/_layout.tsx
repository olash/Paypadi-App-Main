import { Stack } from "expo-router";

import { stackOptions } from "@/lib/nav";

export const unstable_settings = {
  initialRouteName: "new-password",
};

export default function RecoveryLayout() {
  return <Stack screenOptions={stackOptions} />;
}
