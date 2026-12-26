import { useProfile } from "@/lib/queries";
import { THEME } from "@/lib/theme";
import { Tabs } from "expo-router";
import {
  HomeIcon,
  QrCodeIcon,
  ReceiptTextIcon,
  ScanLineIcon,
  SettingsIcon,
} from "lucide-react-native";
import { useColorScheme } from "nativewind";
import * as React from "react";

export default function TabsLayout() {
  const { colorScheme } = useColorScheme();
  const theme = THEME[colorScheme ?? "light"];
  const { data: profile } = useProfile();
  const isDriver = profile?.role === "driver";

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.link,
        tabBarInactiveTintColor: theme.mutedForeground,
        tabBarStyle: { backgroundColor: theme.card, borderTopColor: theme.border },
        tabBarLabelStyle: { fontSize: 11, fontFamily: "Archivo-SemiBold" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => <HomeIcon color={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="pay"
        options={{
          title: "Pay",
          // Drivers receive payments; only passengers get the Pay (scan) tab.
          href: isDriver ? null : undefined,
          tabBarIcon: ({ color }) => <ScanLineIcon color={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="receive"
        options={{
          title: "Receive",
          href: isDriver ? undefined : null,
          tabBarIcon: ({ color }) => <QrCodeIcon color={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: "History",
          tabBarIcon: ({ color }) => <ReceiptTextIcon color={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: "Settings",
          tabBarIcon: ({ color }) => <SettingsIcon color={color} size={24} />,
        }}
      />
    </Tabs>
  );
}
