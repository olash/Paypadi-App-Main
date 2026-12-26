import { OfflineBanner } from "@/components/offline-banner";
import { Text } from "@/components/ui/text";
import { EmptyState, TxList, TxSkeleton } from "@/components/wallet";
import { haptic } from "@/lib/haptics";
import { describe, useProfile, useTransactions } from "@/lib/queries";
import { cn } from "@/lib/utils";
import { ReceiptTextIcon } from "lucide-react-native";
import * as React from "react";
import { Pressable, RefreshControl, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const FILTERS = ["All", "Money in", "Money out"] as const;
type Filter = (typeof FILTERS)[number];

export default function History() {
  const me = useProfile().data!.id;
  const tx = useTransactions(200);
  const [filter, setFilter] = React.useState<Filter>("All");

  const items = (tx.data ?? []).filter(
    (t) => filter === "All" || describe(t, me).incoming === (filter === "Money in"),
  );

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-background">
      <ScrollView
        contentContainerClassName="gap-5 px-5 pb-10 pt-3"
        refreshControl={
          <RefreshControl refreshing={tx.isRefetching} onRefresh={() => tx.refetch()} />
        }
        showsVerticalScrollIndicator={false}
      >
        <Text accessibilityRole="header" className="text-[28px] font-bold tracking-tight">
          History
        </Text>
        <OfflineBanner action="New payments" />
        <View className="flex-row gap-2" accessibilityRole="tablist">
          {FILTERS.map((f) => {
            const selected = filter === f;
            return (
              <Pressable
                key={f}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                onPress={() => {
                  haptic.tap();
                  setFilter(f);
                }}
                className={cn(
                  "rounded-full px-4 py-2",
                  selected ? "bg-foreground" : "bg-secondary",
                )}
              >
                <Text className={cn("text-[14px] font-semibold", selected && "text-background")}>
                  {f}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {tx.isLoading ? (
          <TxSkeleton />
        ) : items.length ? (
          <TxList items={items} me={me} />
        ) : (
          <EmptyState
            icon={ReceiptTextIcon}
            title="Nothing here yet"
            body="Your payments, top-ups and transfers will show up here, each with a receipt."
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
