import { Row, Section, SwitchRow } from "@/components/list";
import { Screen } from "@/components/screen";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { formatDate, formatNaira } from "@/lib/format";
import { keys, useDriver, usePayouts } from "@/lib/queries";
import type { PayoutStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { CheckIcon, LandmarkIcon, MoonIcon } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";
import { toast } from "sonner-native";

/** Minimum balance choices for automatic payouts, in kobo (₦1k, ₦5k, ₦10k, ₦20k). */
const MIN_PAYOUTS = [100000, 500000, 1000000, 2000000];

const STATUS: Record<PayoutStatus, { label: string; className: string }> = {
  pending: { label: "Pending", className: "text-warning" },
  processing: { label: "Processing", className: "text-warning" },
  success: { label: "Paid", className: "text-success" },
  failed: { label: "Failed · refunded", className: "text-destructive" },
  reversed: { label: "Reversed · refunded", className: "text-destructive" },
};

export default function Payouts() {
  const queryClient = useQueryClient();
  const { data: driver } = useDriver();
  const payouts = usePayouts();

  async function update(auto: boolean, min: number) {
    try {
      await api.setPayoutPreferences(auto, min);
      await queryClient.invalidateQueries({ queryKey: keys.driver });
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  if (!driver) return null;

  return (
    <Screen title="Payouts" subtitle="Where and when your fares are sent to your bank.">
      <Section
        title="Payout account"
        footer={
          driver.approved
            ? undefined
            : "Changing your account needs a quick review before your next payout."
        }
      >
        <Row
          icon={LandmarkIcon}
          label={
            driver.has_payout_account
              ? `${driver.bank_name} ••${driver.account_number?.slice(-4)}`
              : "Add bank account"
          }
          sublabel={
            driver.has_payout_account
              ? `${driver.account_name}${driver.approved ? "" : " · awaiting approval"}`
              : "Required to withdraw"
          }
          onPress={() => router.push("/settings/payout-account")}
        />
      </Section>
      <Section
        title="Automatic payout"
        footer="Every night at 11pm we send your full balance to your bank, if it's at least your minimum. Bank fee: ₦10–₦50 per payout."
      >
        <SwitchRow
          icon={MoonIcon}
          label="Daily automatic payout"
          value={driver.auto_payout}
          onValueChange={(v: boolean) => update(v, driver.min_payout)}
        />
      </Section>
      {driver.auto_payout ? (
        <Section title="Only pay out when balance is at least">
          {MIN_PAYOUTS.map((kobo) => (
            <Row
              key={kobo}
              label={formatNaira(kobo, { decimals: false })}
              chevron={false}
              onPress={() => update(true, kobo)}
              right={
                kobo === driver.min_payout ? (
                  <Icon as={CheckIcon} size={20} className="text-link" />
                ) : null
              }
            />
          ))}
        </Section>
      ) : null}
      {payouts.data?.length ? (
        <Section title="Recent payouts">
          {payouts.data.map((p) => (
            <View key={p.id} className="flex-row items-center px-4 py-3">
              <View className="flex-1 gap-0.5">
                <Text className="text-[15px] font-medium">{formatNaira(p.amount - p.fee)}</Text>
                <Text className="text-[13px] text-muted-foreground">
                  {formatDate(p.created_at)} · {p.source === "auto" ? "Automatic" : "Manual"}
                </Text>
              </View>
              <Text className={cn("text-[13px] font-semibold", STATUS[p.status].className)}>
                {STATUS[p.status].label}
              </Text>
            </View>
          ))}
        </Section>
      ) : null}
    </Screen>
  );
}
