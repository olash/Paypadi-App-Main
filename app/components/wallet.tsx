import { PressableScale } from "@/components/pressable-scale";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/ui/text";
import { dayLabel, formatNaira, initials } from "@/lib/format";
import { describe, walletAmount } from "@/lib/queries";
import type { Transaction, TransactionType } from "@/lib/types";
import { cn } from "@/lib/utils";
import { router } from "expo-router";
import {
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  BusIcon,
  EyeIcon,
  EyeOffIcon,
  GiftIcon,
  LandmarkIcon,
  MessageSquareIcon,
  PlusIcon,
  RotateCcwIcon,
  type LucideIcon,
} from "lucide-react-native";
import * as React from "react";
import { Pressable, View } from "react-native";

/** Amber wallet card with the balance (tap the label to hide/show) and room for quick actions. */
export function BalanceCard({
  balance,
  hidden,
  onToggleHidden,
  loading,
  children,
}: {
  /** Balance in kobo; undefined while unknown. */
  balance?: number;
  hidden: boolean;
  onToggleHidden: () => void;
  loading?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <View className="gap-5 overflow-hidden rounded-3xl bg-primary p-5">
      <View className="gap-1">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={hidden ? "Show balance" : "Hide balance"}
          hitSlop={10}
          onPress={onToggleHidden}
          className="flex-row items-center gap-1.5 self-start"
        >
          <Text className="text-[15px] font-medium text-ink/80">Wallet balance</Text>
          <Icon as={hidden ? EyeOffIcon : EyeIcon} size={16} className="text-ink/80" />
        </Pressable>
        {loading ? (
          <Skeleton className="mt-1 h-11 w-48 rounded-xl bg-ink/10" />
        ) : (
          <Text
            accessibilityLabel={
              hidden
                ? "Balance hidden"
                : balance !== undefined
                  ? `Balance ${formatNaira(balance)}`
                  : "Balance not available yet"
            }
            adjustsFontSizeToFit
            numberOfLines={1}
            className="text-[36px] font-extrabold tracking-tight text-ink"
            style={{ fontVariant: ["tabular-nums"] }}
          >
            {hidden ? "₦ ••••••" : balance !== undefined ? formatNaira(balance) : "₦ —"}
          </Text>
        )}
      </View>
      <View className="-mx-5 h-2 bg-ink" />
      {children}
    </View>
  );
}

/** Round icon button used in the balance card. */
export function QuickAction({
  icon,
  label,
  onPress,
  primary,
}: {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  primary?: boolean;
}) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="flex-1 items-center gap-2"
    >
      <View
        className={cn(
          "size-14 items-center justify-center rounded-full",
          primary ? "bg-ink" : "bg-ink/10",
        )}
      >
        <Icon as={icon} size={22} className={primary ? "text-ink-foreground" : "text-ink"} />
      </View>
      <Text className="text-[13px] font-semibold text-ink">{label}</Text>
    </PressableScale>
  );
}

const TYPE_ICON: Partial<Record<TransactionType, LucideIcon>> = {
  funding: PlusIcon,
  withdrawal: LandmarkIcon,
  reversal: RotateCcwIcon,
  fare: BusIcon,
  referral_reward: GiftIcon,
  sms_fee: MessageSquareIcon,
};

/** One transaction; opens its receipt. People (p2p, incoming fares) show initials instead of an icon. */
export function TxRow({ tx, me }: { tx: Transaction; me?: string }) {
  const d = describe(tx, me);
  const amount = walletAmount(tx, me);
  const showInitials = tx.type === "p2p" || (tx.type === "fare" && d.incoming);
  const icon = TYPE_ICON[tx.type] ?? (d.incoming ? ArrowDownLeftIcon : ArrowUpRightIcon);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${d.title}, ${d.incoming ? "received" : "sent"} ${formatNaira(amount)}`}
      onPress={() => router.push({ pathname: "/receipt/[id]", params: { id: tx.id } })}
      className="flex-row items-center gap-3 px-4 py-3 active:bg-secondary"
    >
      <View
        className={cn(
          "size-11 items-center justify-center rounded-full",
          d.incoming ? "bg-accent" : "bg-secondary",
        )}
      >
        {showInitials ? (
          <Text className={cn("text-[15px] font-semibold", d.incoming && "text-accent-foreground")}>
            {initials(d.title)}
          </Text>
        ) : (
          <Icon
            as={icon}
            size={20}
            className={d.incoming ? "text-accent-foreground" : "text-foreground"}
          />
        )}
      </View>
      <View className="flex-1 gap-0.5">
        <Text className="text-[16px] font-medium" numberOfLines={1}>
          {d.title}
        </Text>
        <Text className="text-[13px] text-muted-foreground" numberOfLines={1}>
          {d.subtitle}
          {" · "}
          {new Date(tx.created_at).toLocaleTimeString("en-NG", {
            hour: "numeric",
            minute: "2-digit",
          })}
        </Text>
      </View>
      <Text
        className={cn("text-[16px] font-semibold", d.incoming && "text-success")}
        style={{ fontVariant: ["tabular-nums"] }}
      >
        {d.incoming ? "+" : "−"}
        {formatNaira(amount)}
      </Text>
    </Pressable>
  );
}

/** Transactions grouped by day ("Today", "Yesterday", ...), newest first as given. */
export function TxList({ items, me }: { items: Transaction[]; me?: string }) {
  const groups = React.useMemo(() => {
    const map = new Map<string, Transaction[]>();
    for (const tx of items) {
      const day = dayLabel(tx.created_at);
      map.set(day, [...(map.get(day) ?? []), tx]);
    }
    return [...map.entries()];
  }, [items]);

  return (
    <View className="gap-5">
      {groups.map(([day, txs]) => (
        <View key={day} className="gap-2">
          <Text className="ml-1 text-[13px] font-semibold uppercase tracking-wide text-muted-foreground">
            {day}
          </Text>
          <View className="overflow-hidden rounded-2xl bg-card">
            {txs.map((tx, i) => (
              <View key={tx.id}>
                {i > 0 ? <View className="ml-[72px] h-hairline bg-border" /> : null}
                <TxRow tx={tx} me={me} />
              </View>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: LucideIcon;
  title: string;
  body: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <View className="items-center gap-3 rounded-2xl bg-card px-6 py-10">
      <View className="size-14 items-center justify-center rounded-full bg-accent">
        <Icon as={icon} size={24} className="text-accent-foreground" />
      </View>
      <Text className="text-[17px] font-semibold">{title}</Text>
      <Text className="text-center text-[15px] leading-5 text-muted-foreground">{body}</Text>
      {action}
    </View>
  );
}

export function TxSkeleton() {
  return (
    <View className="gap-1 rounded-2xl bg-card p-4">
      {[0, 1, 2].map((i) => (
        <View key={i} className="flex-row items-center gap-3 py-2">
          <Skeleton className="size-11 rounded-full" />
          <View className="flex-1 gap-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-20" />
          </View>
          <Skeleton className="h-4 w-16" />
        </View>
      ))}
    </View>
  );
}
