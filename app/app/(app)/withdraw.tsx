import { ActionButton } from "@/components/action-button";
import { AmountEntry } from "@/components/amount-entry";
import { useAuthorize } from "@/components/authorize";
import { OfflineBanner } from "@/components/offline-banner";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { api, newIdempotencyKey } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { FEES } from "@/lib/fees";
import { formatNaira } from "@/lib/format";
import { keys, useBalance, useDriver } from "@/lib/queries";
import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { LandmarkIcon } from "lucide-react-native";
import * as React from "react";
import { Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { toast } from "sonner-native";

/** Bank transfer fee (kobo) charged on a payout of `kobo`. */
function transferFee(kobo: number) {
  if (kobo <= 500000) return 1000;
  if (kobo <= 5000000) return 2500;
  return 5000;
}

export default function Withdraw() {
  const queryClient = useQueryClient();
  const authorize = useAuthorize();
  const { data: driver } = useDriver();
  const balance = useBalance().data?.balance ?? 0;
  const smsFee = driver?.sms_alerts ? FEES.smsAlert : 0;
  const [kobo, setKobo] = React.useState(0);
  const idempotencyKey = React.useRef(newIdempotencyKey());
  const fee = kobo ? transferFee(kobo) : 0;

  const error =
    kobo > balance
      ? `More than your balance of ${formatNaira(balance)}`
      : kobo > 0 && kobo < 10000
        ? "Minimum withdrawal is ₦100"
        : null;

  const blocked = !driver?.has_payout_account
    ? "Add a payout bank account first."
    : driver.approved
      ? null
      : errorMessage("DRIVER_NOT_APPROVED");

  async function withdraw() {
    try {
      const res = await authorize({
        title: `Withdraw ${formatNaira(kobo, { decimals: false })}`,
        subtitle: `To ${driver!.bank_name} ••${driver!.account_number?.slice(-4)}`,
        purpose: "payment",
        run: (pin: string) => api.withdraw(kobo, pin, idempotencyKey.current),
      });
      if (!res) return;
      queryClient.invalidateQueries({ queryKey: keys.wallet });
      queryClient.invalidateQueries({ queryKey: keys.transactions });
      queryClient.invalidateQueries({ queryKey: keys.payouts });
      router.replace({
        pathname: "/success",
        params: {
          entryId: res.payout.hold_entry_id,
          amount: String(kobo - fee),
          body: `On its way to ${driver!.bank_name} ••${driver!.account_number?.slice(-4)}. Usually within minutes.`,
        },
      });
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-background">
      <View className="gap-1 px-5 pt-2">
        <Text className="text-[28px] font-bold tracking-tight">Withdraw</Text>
        <OfflineBanner action="Withdrawals" className="my-2" />
        <Pressable
          accessibilityRole="button"
          onPress={() => setKobo(Math.max(0, Math.floor((balance - smsFee) / 100) * 100))}
          className="self-start"
        >
          <Text className="text-[15px] text-muted-foreground">
            Available {formatNaira(balance)} ·{" "}
            <Text className="text-[15px] font-semibold text-link">Withdraw all</Text>
          </Text>
        </Pressable>
      </View>
      <AmountEntry kobo={kobo} onChange={setKobo} error={error} readOnly={!!blocked} />
      <View className="gap-3 px-5 pb-3 pt-4">
        {blocked ? (
          <Text className="rounded-2xl bg-warning/10 p-4 text-[14px] leading-5">{blocked}</Text>
        ) : driver ? (
          <View className="flex-row items-center gap-3 rounded-2xl bg-card p-4">
            <View className="size-10 items-center justify-center rounded-full bg-secondary">
              <Icon as={LandmarkIcon} size={20} />
            </View>
            <View className="flex-1">
              <Text className="text-[15px] font-medium">
                {driver.bank_name} ••{driver.account_number?.slice(-4)}
              </Text>
              <Text className="text-[13px] text-muted-foreground">
                {kobo
                  ? `You'll receive ${formatNaira(kobo - fee)} · bank fee ${formatNaira(fee)}`
                  : driver.account_name}
              </Text>
            </View>
          </View>
        ) : null}
        {blocked && !driver?.has_payout_account ? (
          <ActionButton
            label="Add payout account"
            onPress={() => router.replace("/settings/payout-account")}
          />
        ) : (
          <ActionButton
            label={kobo ? `Withdraw ${formatNaira(kobo, { decimals: false })}` : "Enter an amount"}
            disabled={!kobo || !!error || !!blocked}
            onPress={withdraw}
          />
        )}
      </View>
    </SafeAreaView>
  );
}
