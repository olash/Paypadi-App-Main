import { LEGAL } from "@/components/brand";
import { Row, Section } from "@/components/list";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { signOut } from "@/lib/auth";
import { formatPhone, initials } from "@/lib/format";
import { useDriver, useProfile } from "@/lib/queries";
import * as Application from "expo-application";
import * as Clipboard from "expo-clipboard";
import { router, type Href } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import {
  BellIcon,
  CarFrontIcon,
  CircleHelpIcon,
  CopyIcon,
  FileTextIcon,
  GaugeIcon,
  GiftIcon,
  LandmarkIcon,
  LogOutIcon,
  MailIcon,
  MessageCircleIcon,
  MessageCircleWarningIcon,
  PaletteIcon,
  PlusCircleIcon,
  QrCodeIcon,
  SearchIcon,
  ShieldCheckIcon,
  ShieldIcon,
  Trash2Icon,
  UserRoundIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react-native";
import * as React from "react";
import { Alert, Linking, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { toast } from "sonner-native";

type Item = {
  label: string;
  sublabel?: string;
  icon: LucideIcon;
  keywords?: string;
  destructive?: boolean;
  onPress: () => void;
};

type SettingsSection = { title: string; items: Item[] };

function go(href: Href) {
  return () => router.push(href);
}

function web(url: string) {
  return () => WebBrowser.openBrowserAsync(url);
}

export default function SettingsTab() {
  const profile = useProfile().data!;
  const isDriver = profile.role === "driver";
  const { data: driver } = useDriver(isDriver);
  const [query, setQuery] = React.useState("");

  const sections: SettingsSection[] = [
    {
      title: "Account",
      items: [
        {
          label: "Profile",
          sublabel: "Name, email, phone number",
          icon: UserRoundIcon,
          keywords: "name email phone",
          onPress: go("/settings/profile"),
        },
        {
          label: "Add money details",
          sublabel: "Your personal account number",
          icon: PlusCircleIcon,
          keywords: "fund top up bank account number",
          onPress: go("/add-money"),
        },
        ...(isDriver
          ? []
          : [
              {
                label: "Refer & earn",
                sublabel: "Give ₦200, get ₦200",
                icon: GiftIcon,
                keywords: "invite referral code friends bonus",
                onPress: go("/settings/referrals"),
              },
              {
                label: "My QR code",
                sublabel: "Let friends pay you",
                icon: QrCodeIcon,
                keywords: "receive",
                onPress: go("/settings/my-qr"),
              },
            ]),
        {
          label: "Beneficiaries",
          icon: UsersIcon,
          keywords: "saved contacts favourites",
          onPress: go("/beneficiaries"),
        },
        {
          label: "Transaction limit",
          sublabel: "Daily sending limit",
          icon: GaugeIcon,
          keywords: "limit daily",
          onPress: go("/settings/limits"),
        },
      ],
    },
    ...(isDriver
      ? [
          {
            title: "Driver",
            items: [
              {
                label: "Payouts",
                sublabel: driver?.auto_payout
                  ? "Automatic daily payout on"
                  : "Bank account and schedule",
                icon: LandmarkIcon,
                keywords: "withdraw bank auto daily payout",
                onPress: go("/settings/payouts"),
              },
              {
                label: "Cab details",
                sublabel: driver ? `Cab ${driver.cab_number}` : undefined,
                icon: CarFrontIcon,
                keywords: "vehicle plate cab number",
                onPress: go("/settings/cab"),
              },
            ],
          },
        ]
      : []),
    {
      title: "Security",
      items: [
        {
          label: "Security",
          sublabel: "Password, PIN, Face ID / fingerprint, auto-lock",
          icon: ShieldCheckIcon,
          keywords: "password pin biometrics face id fingerprint lock devices",
          onPress: go("/settings/security"),
        },
      ],
    },
    {
      title: "Preferences",
      items: [
        {
          label: "Notifications",
          sublabel: profile.role === "driver" ? "Push and SMS alerts" : undefined,
          icon: BellIcon,
          keywords: "push alerts sms text",
          onPress: go("/settings/notifications"),
        },
        {
          label: "Appearance",
          sublabel: "Light, dark, or system",
          icon: PaletteIcon,
          keywords: "theme dark mode hide balance",
          onPress: go("/settings/appearance"),
        },
      ],
    },
    {
      title: "Support",
      items: [
        {
          label: "Help & FAQs",
          icon: CircleHelpIcon,
          keywords: "questions",
          onPress: go("/settings/help"),
        },
        {
          label: "Report a problem",
          sublabel: "A payment, top-up or anything else",
          icon: MessageCircleWarningIcon,
          keywords: "complaint issue bug failed missing dispute",
          onPress: go("/settings/report-problem"),
        },
        {
          label: "Chat on WhatsApp",
          sublabel: formatPhone("+" + LEGAL.supportWhatsAppNumber),
          icon: MessageCircleIcon,
          keywords: "support contact chat",
          onPress: () => Linking.openURL(LEGAL.supportWhatsApp),
        },
        {
          label: "Email support",
          sublabel: LEGAL.supportEmail,
          icon: MailIcon,
          keywords: "contact complaint",
          onPress: () => Linking.openURL(`mailto:${LEGAL.supportEmail}`),
        },
        {
          label: "Terms of Service",
          icon: FileTextIcon,
          keywords: "legal",
          onPress: web(LEGAL.terms),
        },
        {
          label: "Privacy Policy",
          icon: ShieldIcon,
          keywords: "legal data",
          onPress: web(LEGAL.privacy),
        },
      ],
    },
    {
      title: "",
      items: [
        {
          label: "Sign out",
          icon: LogOutIcon,
          keywords: "log out",
          destructive: true,
          onPress: () =>
            Alert.alert("Sign out?", "You'll need your password to sign back in.", [
              { text: "Cancel", style: "cancel" },
              { text: "Sign out", style: "destructive", onPress: signOut },
            ]),
        },
        {
          label: "Delete account",
          icon: Trash2Icon,
          keywords: "close remove",
          destructive: true,
          onPress: go("/settings/delete-account"),
        },
      ],
    },
  ];

  const q = query.trim().toLowerCase();
  const results = q
    ? sections
        .flatMap((s) => s.items)
        .filter((item) =>
          `${item.label} ${item.sublabel ?? ""} ${item.keywords ?? ""}`.toLowerCase().includes(q),
        )
    : null;

  const copyAccount = async () => {
    await Clipboard.setStringAsync("0" + profile.phone.replace(/^\+234/, ""));
    toast.success("Account number copied");
  };

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-background">
      <ScrollView
        contentContainerClassName="px-5 pb-10 pt-3"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text accessibilityRole="header" className="mb-4 text-[28px] font-bold tracking-tight">
          Settings
        </Text>
        <View className="mb-6 h-11 flex-row items-center gap-2 rounded-xl bg-secondary px-3">
          <Icon as={SearchIcon} size={18} className="text-muted-foreground" />
          <Input
            value={query}
            onChangeText={setQuery}
            placeholder="Search settings"
            accessibilityLabel="Search settings"
            returnKeyType="search"
            className="h-full flex-1 border-0 bg-transparent px-0 shadow-none dark:bg-transparent"
          />
        </View>
        {results ? (
          results.length ? (
            <Section>
              {results.map((item) => (
                <Row key={item.label} {...item} />
              ))}
            </Section>
          ) : (
            <Text className="mt-6 text-center text-muted-foreground">
              No settings match “{query}”
            </Text>
          )
        ) : (
          <>
            <Pressable
              accessibilityRole="button"
              onPress={copyAccount}
              className="mb-6 flex-row items-center gap-4 rounded-3xl bg-card p-5 active:opacity-80"
            >
              <View className="size-14 items-center justify-center rounded-full bg-primary">
                <Text className="text-[20px] font-bold text-primary-foreground">
                  {initials(profile.full_name)}
                </Text>
              </View>
              <View className="flex-1 gap-0.5">
                <Text className="text-[18px] font-bold">{profile.full_name}</Text>
                <Text className="text-[14px] text-muted-foreground">
                  Account no. {formatPhone(profile.phone)}
                  {driver ? ` · ${driver.cab_number}` : ""}
                </Text>
              </View>
              <Icon as={CopyIcon} size={18} className="text-muted-foreground" />
            </Pressable>
            {sections.map((section) => (
              <Section key={section.title || "end"} title={section.title || undefined}>
                {section.items.map((item) => (
                  <Row key={item.label} {...item} />
                ))}
              </Section>
            ))}
            <Text className="text-center text-[13px] text-muted-foreground">
              Paypadi {Application.nativeApplicationVersion ?? "1.0.0"} (
              {Application.nativeBuildVersion ?? "1"})
            </Text>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
