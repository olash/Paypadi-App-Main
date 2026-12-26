import { api } from "@/lib/api";
import { stackOptions } from "@/lib/nav";
import { keys, useProfile, useVirtualAccount, useWalletRealtime } from "@/lib/queries";
import { usePrefs } from "@/lib/store";
import { useQueryClient } from "@tanstack/react-query";
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { router, Stack } from "expo-router";
import * as React from "react";
import { Platform } from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const unstable_settings = { initialRouteName: "(tabs)" };

async function registerForPush() {
  if (!Device.isDevice) return;
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("payments", {
      name: "Payments",
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const { status: existing } = await Notifications.getPermissionsAsync();
  let status = existing;
  if (existing === "undetermined") {
    ({ status } = await Notifications.requestPermissionsAsync());
  }
  if (status !== "granted") return;
  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  if (!projectId) return;
  const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
  await api.registerPushToken(data).catch(() => {});
}

export default function AppLayout() {
  const queryClient = useQueryClient();
  const virtualAccount = useVirtualAccount();
  const assignRequested = React.useRef(false);

  // Make sure every user ends up with an active virtual (funding) account.
  React.useEffect(() => {
    if (virtualAccount.isLoading || assignRequested.current) return;
    if (virtualAccount.data?.status !== "active") {
      assignRequested.current = true;
      api
        .assignVirtualAccount()
        .catch(() => {})
        .finally(() => queryClient.invalidateQueries({ queryKey: keys.virtualAccount }));
    }
  }, [virtualAccount.isLoading, virtualAccount.data?.status, queryClient]);

  // Push notifications: register the device and open receipts when a notification is tapped.
  React.useEffect(() => {
    registerForPush().catch(() => {});
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const id = response.notification.request.content.data?.entry_id;
      if (typeof id === "string") {
        router.push({ pathname: "/receipt/[id]", params: { id } });
      }
    });
    return () => sub.remove();
  }, []);

  useWalletRealtime();

  const { data: profile } = useProfile();

  // Remember who signed in last so the sign-in screen can greet them.
  React.useEffect(() => {
    if (!profile) return;
    usePrefs.getState().set({
      lastPhone: profile.phone,
      lastFirstName: profile.full_name.split(" ")[0] ?? null,
    });
  }, [profile?.phone, profile?.full_name]);

  return (
    <Stack screenOptions={stackOptions}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="scan" options={{ presentation: "fullScreenModal", headerShown: false }} />
      <Stack.Screen
        name="success"
        options={{ headerShown: false, gestureEnabled: false, animation: "fade" }}
      />
    </Stack>
  );
}
