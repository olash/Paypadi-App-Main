import { ActionButton } from "@/components/action-button";
import { LEGAL } from "@/components/brand";
import { Field } from "@/components/field";
import { Section } from "@/components/list";
import { Screen } from "@/components/screen";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/ui/text";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { formatNaira, initials } from "@/lib/format";
import { haptic } from "@/lib/haptics";
import { keys, useReferralSummary } from "@/lib/queries";
import type { ReferralStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import * as Clipboard from "expo-clipboard";
import { CopyIcon, GiftIcon, Share2Icon, UsersIcon } from "lucide-react-native";
import * as React from "react";
import { Pressable, Share, View } from "react-native";
import { toast } from "sonner-native";

const naira = (kobo: number) => formatNaira(kobo, { decimals: false });

export default function Referrals() {
  const queryClient = useQueryClient();
  const summary = useReferralSummary();
  const [code, setCode] = React.useState("");
  const [applying, setApplying] = React.useState(false);

  const s = summary.data;
  if (!s) {
    return (
      <Screen title="Refer & earn">
        <Skeleton className="h-56 rounded-3xl" />
      </Screen>
    );
  }
  if (!s.eligible) {
    return <Screen title="Refer & earn" subtitle="Referrals are for commuter accounts." />;
  }

  const { reward, threshold, monthly_cap } = s.rules;

  const copy = async () => {
    // Eligible summaries always carry a code.
    await Clipboard.setStringAsync(s.code!);
    haptic.success();
    toast.success("Referral code copied");
  };

  const share = () =>
    Share.share({
      message: `Pay your bus fares in one tap with Paypadi. Sign up with my code ${s.code} and we both get ${naira(reward)} after your first ${naira(threshold)} in rides. ${LEGAL.website}`,
    });

  async function apply() {
    setApplying(true);
    try {
      const res = await api.applyReferralCode(code);
      toast.success(`${res.referrer_name}'s code applied`);
      setCode("");
      queryClient.invalidateQueries({ queryKey: keys.referrals });
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setApplying(false);
    }
  }

  const steps = [
    "Share your code with a friend.",
    "They enter it when they sign up as a commuter (or within 7 days).",
    `Once they've paid ${naira(threshold)} in fares, ${naira(reward)} lands in both your wallets.`,
  ];

  return (
    <Screen title="Refer & earn">
      <View className="mb-6 gap-5 rounded-3xl bg-primary p-6">
        <View className="gap-2">
          <Icon as={GiftIcon} size={28} className="text-primary-foreground" />
          <Text className="text-[26px] font-extrabold leading-8 tracking-tight text-primary-foreground">
            Give {naira(reward)}, get {naira(reward)}
          </Text>
          <Text className="text-[15px] leading-6 text-primary-foreground/80">
            Invite friends who ride. When they've paid {naira(threshold)} in fares, you both get{" "}
            {naira(reward)}.
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Your code ${s.code}. Double tap to copy`}
          onPress={copy}
          className="flex-row items-center justify-between rounded-2xl bg-primary-foreground/15 px-4 py-3 active:opacity-80"
        >
          <View>
            <Text className="text-[12px] font-medium uppercase tracking-wide text-primary-foreground/70">
              Your code
            </Text>
            <Text className="text-[24px] font-bold tracking-[3px] text-primary-foreground">
              {s.code}
            </Text>
          </View>
          <Icon as={CopyIcon} size={20} className="text-primary-foreground" />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={share}
          className="h-12 flex-row items-center justify-center gap-2 rounded-full bg-ink active:opacity-90"
        >
          <Icon as={Share2Icon} size={18} className="text-primary" />
          <Text className="text-[16px] font-semibold text-primary">Share invite</Text>
        </Pressable>
      </View>

      <View className="mb-6 flex-row gap-3">
        <Stat label="You've earned" value={naira(s.earned)} />
        <Stat label="This month" value={`${s.rewarded_this_month} of ${monthly_cap}`} />
      </View>

      <Section title="How it works">
        {steps.map((step, i) => (
          <View key={step} className="flex-row items-center gap-3 px-4 py-3.5">
            <View className="size-7 items-center justify-center rounded-full bg-accent">
              <Text className="text-[13px] font-bold text-accent-foreground">{i + 1}</Text>
            </View>
            <Text className="flex-1 text-[15px] leading-5">{step}</Text>
          </View>
        ))}
      </Section>

      {s.referred_by ? (
        <Section title="You were invited">
          <View className="gap-3 px-4 py-4">
            <Text className="text-[15px]">
              {s.referred_by.name} invited you.{" "}
              {s.referred_by.status === "pending"
                ? `Pay ${naira(Math.max(threshold - s.referred_by.fares_paid, 0))} more in fares to unlock your ${naira(reward)}.`
                : `Your ${naira(reward)} welcome bonus has been paid.`}
            </Text>
            {s.referred_by.status === "pending" ? (
              <Progress value={s.referred_by.fares_paid} max={threshold} />
            ) : null}
          </View>
        </Section>
      ) : s.can_apply_code ? (
        <Section
          title="Have a code?"
          footer="You can add a friend's code within 7 days of signing up."
        >
          <View className="gap-3 p-4">
            <Field
              label="Friend's referral code"
              placeholder="e.g. ADA7K2"
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={10}
              value={code}
              onChangeText={(t: string) => setCode(t.toUpperCase().replace(/\s/g, ""))}
            />
            <ActionButton
              label="Apply code"
              variant="secondary"
              loading={applying}
              disabled={code.length < 6}
              onPress={apply}
            />
          </View>
        </Section>
      ) : null}

      <Section title="Your referrals">
        {s.referrals.length ? (
          s.referrals.map((r, i) => (
            <View key={i} className="gap-2 px-4 py-3">
              <View className="flex-row items-center gap-3">
                <View className="size-10 items-center justify-center rounded-full bg-accent">
                  <Text className="text-[14px] font-semibold text-accent-foreground">
                    {initials(r.name)}
                  </Text>
                </View>
                <Text className="flex-1 text-[16px] font-medium">{r.name}</Text>
                <StatusPill status={r.status} reward={reward} />
              </View>
              {r.status === "pending" ? (
                <View className="ml-[52px] gap-1.5">
                  <Progress value={r.fares_paid} max={threshold} />
                  <Text className="text-[12px] text-muted-foreground">
                    {naira(r.fares_paid)} of {naira(threshold)} in rides
                  </Text>
                </View>
              ) : null}
            </View>
          ))
        ) : (
          <View className="items-center gap-2 px-6 py-8">
            <Icon as={UsersIcon} size={24} className="text-muted-foreground" />
            <Text className="text-center text-[15px] text-muted-foreground">
              No one has used your code yet. Share it with friends who ride.
            </Text>
          </View>
        )}
      </Section>
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-1 gap-1 rounded-2xl bg-card p-4">
      <Text className="text-[13px] text-muted-foreground">{label}</Text>
      <Text className="text-[20px] font-bold" style={{ fontVariant: ["tabular-nums"] }}>
        {value}
      </Text>
    </View>
  );
}

function Progress({ value, max }: { value: number; max: number }) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: pct }}
      className="h-2 overflow-hidden rounded-full bg-secondary"
    >
      <View className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
    </View>
  );
}

function StatusPill({ status, reward }: { status: ReferralStatus; reward: number }) {
  const s = {
    pending: { label: "Pending", className: "bg-warning/15", text: "text-warning" },
    rewarded: {
      label: `+${naira(reward)}`,
      className: "bg-accent",
      text: "text-accent-foreground",
    },
    referrer_capped: {
      label: "Monthly limit reached",
      className: "bg-secondary",
      text: "text-muted-foreground",
    },
  }[status];
  return (
    <View className={cn("rounded-full px-2.5 py-1", s.className)}>
      <Text className={cn("text-[12px] font-semibold", s.text)}>{s.label}</Text>
    </View>
  );
}
