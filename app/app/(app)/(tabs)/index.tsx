import { OfflineBanner } from "@/components/offline-banner";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { BalanceCard, EmptyState, QuickAction, TxList, TxSkeleton } from "@/components/wallet";
import { formatNaira, initials } from "@/lib/format";
import { keys, useBalance, useDriver, useProfile, useTransactions } from "@/lib/queries";
import { usePrefs } from "@/lib/store";
import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import {
  ArrowUpRightIcon,
  ChevronRightIcon,
  ClockIcon,
  GiftIcon,
  LandmarkIcon,
  MoonIcon,
  PlusIcon,
  ScanLineIcon,
  SendIcon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react-native";
import * as React from "react";
import { Pressable, RefreshControl, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Home() {
  const queryClient = useQueryClient();
  const profile = useProfile().data!;
  const isDriver = profile.role === "driver";
  const { data: driver } = useDriver(isDriver);
  const balance = useBalance();
  const tx = useTransactions(6);
  const { hideBalance, set } = usePrefs();
  const [refreshing, setRefreshing] = React.useState(false);

  const firstName = profile.full_name.split(" ")[0];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const refresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: keys.wallet }),
        queryClient.invalidateQueries({ queryKey: keys.transactions }),
        queryClient.invalidateQueries({ queryKey: keys.driver }),
      ]);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-background">
      <ScrollView
        contentContainerClassName="gap-6 px-5 pb-10 pt-3"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center gap-3">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Profile"
            onPress={() => router.push("/settings/profile")}
            className="size-11 items-center justify-center rounded-full bg-primary"
          >
            <Text className="text-[15px] font-bold text-primary-foreground">
              {initials(profile.full_name)}
            </Text>
          </Pressable>
          <View className="flex-1">
            <Text className="text-[13px] text-muted-foreground">{greeting}</Text>
            <Text className="text-[18px] font-bold">{firstName}</Text>
          </View>
          {isDriver && driver ? (
            <View className="rounded-full bg-secondary px-3 py-1.5">
              <Text className="text-[13px] font-semibold">{driver.cab_number}</Text>
            </View>
          ) : null}
        </View>

        <OfflineBanner />

        {isDriver && driver && !driver.approved ? (
          <Banner
            icon={ClockIcon}
            text="Your driver account is being reviewed. You can receive fares now and withdraw once approved."
          />
        ) : null}

        {isDriver && driver && !driver.has_payout_account ? (
          <Banner
            icon={LandmarkIcon}
            text="Add your bank account to get paid out."
            action="Add"
            onPress={() => router.push("/settings/payout-account")}
          />
        ) : null}

        <BalanceCard
          balance={balance.data?.balance}
          loading={balance.isLoading}
          hidden={hideBalance}
          onToggleHidden={() => set({ hideBalance: !hideBalance })}
        >
          <View className="flex-row">
            <QuickAction
              icon={PlusIcon}
              label="Add money"
              primary
              onPress={() => router.push("/add-money")}
            />
            {isDriver ? (
              <QuickAction
                icon={ArrowUpRightIcon}
                label="Withdraw"
                onPress={() => router.push("/withdraw")}
              />
            ) : null}
            <QuickAction icon={SendIcon} label="Send" onPress={() => router.push("/send")} />
            <QuickAction
              icon={ScanLineIcon}
              label={isDriver ? "Scan" : "Scan to pay"}
              onPress={() => (isDriver ? router.push("/scan") : router.navigate("/pay"))}
            />
          </View>
        </BalanceCard>

        {isDriver && driver?.auto_payout && driver.has_payout_account && driver.approved ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/settings/payouts")}
            className="flex-row items-center gap-3 rounded-2xl bg-card px-4 py-3.5 active:bg-secondary"
          >
            <Icon as={MoonIcon} size={18} className="text-muted-foreground" />
            <Text className="flex-1 text-[14px] text-muted-foreground">
              Auto payout tonight at 11pm to {driver.bank_name} ••{driver.account_number?.slice(-4)}{" "}
              when balance is {formatNaira(driver.min_payout, { decimals: false })}+
            </Text>
          </Pressable>
        ) : null}

        {!isDriver ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Refer and earn. Invite friends, you both get ₦200"
            onPress={() => router.push("/settings/referrals")}
            className="flex-row items-center gap-3 rounded-2xl bg-accent px-4 py-3.5 active:opacity-80"
          >
            <Icon as={GiftIcon} size={20} className="text-accent-foreground" />
            <View className="flex-1">
              <Text className="text-[15px] font-semibold text-accent-foreground">
                Invite friends, earn ₦200
              </Text>
              <Text className="text-[13px] text-accent-foreground">
                You both get ₦200 after their first ₦1,000 in rides
              </Text>
            </View>
            <Icon as={ChevronRightIcon} size={18} className="text-accent-foreground" />
          </Pressable>
        ) : null}

        <View className="gap-3">
          <View className="flex-row items-center justify-between">
            <Text className="text-[20px] font-bold tracking-tight">Recent activity</Text>
            {tx.data?.length ? (
              <Pressable
                accessibilityRole="link"
                hitSlop={8}
                onPress={() => router.navigate("/history")}
              >
                <Text className="text-[15px] font-semibold text-link">See all</Text>
              </Pressable>
            ) : null}
          </View>
          {tx.isLoading ? (
            <TxSkeleton />
          ) : tx.data?.length ? (
            <TxList items={tx.data} me={profile.id} />
          ) : (
            <EmptyState
              icon={WalletIcon}
              title="No transactions yet"
              body={
                isDriver
                  ? "Show commuters your QR or cab number to receive your first fare."
                  : "Add money to your wallet to start paying for rides."
              }
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Banner({
  icon,
  text,
  action,
  onPress,
}: {
  icon: LucideIcon;
  text: string;
  action?: string;
  onPress?: () => void;
}) {
  return (
    <View className="flex-row items-center gap-3 rounded-2xl bg-warning/10 p-4">
      <Icon as={icon} size={20} className="text-warning" />
      <Text className="flex-1 text-[14px] leading-5">{text}</Text>
      {action ? (
        <Pressable
          accessibilityRole="button"
          onPress={onPress}
          className="rounded-full bg-foreground px-3.5 py-1.5"
        >
          <Text className="text-[13px] font-semibold text-background">{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
