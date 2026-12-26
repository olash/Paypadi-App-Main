import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as WebBrowser from "expo-web-browser";
import { BusIcon, QrCodeIcon, WalletIcon } from "lucide-react-native";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ActionButton } from "@/components/action-button";
import { LEGAL, Wordmark } from "@/components/brand";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { isConfigured } from "@/lib/supabase";
import { BRAND } from "@/lib/theme";

const POINTS = [
  { icon: WalletIcon, text: "Top up from any bank with your own account number" },
  { icon: QrCodeIcon, text: "Scan the driver's QR and you're paid in a second" },
  { icon: BusIcon, text: "Drivers get paid out to their bank every day" },
];

export default function Welcome() {
  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: BRAND.amber }}>
      <StatusBar style="dark" />
      <View className="flex-1 justify-between px-6 pb-4 pt-6">
        <Wordmark height={28} color={BRAND.ink} />

        <View className="gap-8">
          <View className="gap-5">
            <Text className="text-[34px] font-extrabold leading-[40px] tracking-tight text-ink">
              Pay your ride{"\n"}in one tap.
            </Text>
            <View className="-mx-6 h-2.5 bg-ink" />
          </View>
          <View className="gap-5">
            {POINTS.map((p) => (
              <View key={p.text} className="flex-row items-center gap-4">
                <View className="size-11 items-center justify-center rounded-full bg-ink">
                  <Icon as={p.icon} size={20} className="text-ink-foreground" />
                </View>
                <Text className="flex-1 text-[16px] font-medium leading-6 text-ink">{p.text}</Text>
              </View>
            ))}
          </View>
        </View>

        <View className="gap-3">
          {!isConfigured ? (
            <Text className="rounded-xl bg-ink/10 p-3 text-center text-sm text-ink">
              Backend not configured. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY
              to .env
            </Text>
          ) : null}
          <ActionButton
            label="Create an account"
            variant="ink"
            onPress={() => router.push({ pathname: "/phone", params: { mode: "signup" } })}
          />
          <ActionButton label="Sign in" variant="inkSoft" onPress={() => router.push("/sign-in")} />
          <Text className="mt-1 text-center text-[13px] leading-5 text-ink/80">
            By continuing you agree to our{" "}
            <Text
              className="text-[13px] font-semibold text-ink underline"
              onPress={() => WebBrowser.openBrowserAsync(LEGAL.terms)}
            >
              Terms
            </Text>{" "}
            and{" "}
            <Text
              className="text-[13px] font-semibold text-ink underline"
              onPress={() => WebBrowser.openBrowserAsync(LEGAL.privacy)}
            >
              Privacy Policy
            </Text>
            .
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
