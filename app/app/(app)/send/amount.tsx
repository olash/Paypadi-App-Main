import { ActionButton } from "@/components/action-button";
import { AmountEntry } from "@/components/amount-entry";
import { useAuthorize } from "@/components/authorize";
import { OfflineBanner } from "@/components/offline-banner";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { api, newIdempotencyKey } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { FEES } from "@/lib/fees";
import { formatNaira, initials } from "@/lib/format";
import { keys, useBalance, useProfile } from "@/lib/queries";
import type { PaymentRequest, ResolvedAccount } from "@/lib/types";
import { useQueryClient } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { BusIcon, PencilLineIcon } from "lucide-react-native";
import * as React from "react";
import { KeyboardAvoidingView, Platform, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { toast } from "sonner-native";

/**
 * Who we're paying, passed as JSON in the `r` param (see `goToAmount`): either a resolved
 * account, or a driver's payment request (which fixes the amount).
 */
type Recipient = Omit<ResolvedAccount, "phone_masked"> & {
  phone_masked?: string | null;
} & Partial<Pick<PaymentRequest, "request_id" | "amount" | "note">>;

export default function SendAmount() {
  const { r } = useLocalSearchParams<{ r: string }>();
  const recipient = React.useMemo(() => JSON.parse(r) as Recipient, [r]);
  const fixedAmount = !!recipient.request_id;
  const queryClient = useQueryClient();
  const authorize = useAuthorize();
  const balance = useBalance().data?.balance ?? 0;
  const fee = useProfile().data?.role === "commuter" ? FEES.commuterTx : 0;
  const [kobo, setKobo] = React.useState(recipient.amount ?? 0);
  const [note, setNote] = React.useState(recipient.note ?? "");
  const [noteOpen, setNoteOpen] = React.useState(false);
  const idempotencyKey = React.useRef(newIdempotencyKey());

  const total = kobo + fee;
  const overBalance = kobo > 0 && total > balance;
  const tooSmall = kobo > 0 && kobo < 100;
  const isDriver = recipient.role === "driver";

  const pay = async () => {
    try {
      const result = await authorize({
        title: `${isDriver ? "Pay" : "Send"} ${formatNaira(kobo, { decimals: false })}`,
        subtitle: `To ${recipient.name}${recipient.cab_number ? ` · ${recipient.cab_number}` : ""}${
          fee
            ? `\n${formatNaira(total)} total, including ${formatNaira(fee, { decimals: false })} Paypadi fee`
            : ""
        }`,
        purpose: "payment",
        run: (pin: string) =>
          api.sendMoney({
            recipient: recipient.user_id,
            amount: kobo,
            pin,
            key: idempotencyKey.current,
            narration: note || undefined,
            requestId: recipient.request_id,
          }),
      });
      if (!result) return;
      const chargedFee = Number(result.fee ?? fee);
      queryClient.invalidateQueries({ queryKey: keys.wallet });
      queryClient.invalidateQueries({ queryKey: keys.transactions });
      router.replace({
        pathname: "/success",
        params: {
          entryId: result.entry_id,
          amount: String(kobo),
          name: recipient.name,
          recipientId: recipient.user_id,
          label: recipient.cab_number ?? recipient.phone_masked ?? "",
          body: chargedFee
            ? `Sent to ${recipient.name}\n${formatNaira(chargedFee)} Paypadi fee · ${formatNaira(kobo + chargedFee)} total`
            : undefined,
        },
      });
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-background">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={100}
      >
        <View className="items-center gap-2 px-5 pt-2">
          <View className="size-14 items-center justify-center rounded-full bg-accent">
            {isDriver ? (
              <Icon as={BusIcon} size={24} className="text-accent-foreground" />
            ) : (
              <Text className="text-[18px] font-bold text-accent-foreground">
                {initials(recipient.name)}
              </Text>
            )}
          </View>
          <Text className="text-[18px] font-bold">{recipient.name}</Text>
          <Text className="text-[14px] text-muted-foreground">
            {isDriver
              ? `Driver${recipient.cab_number ? ` · ${recipient.cab_number}` : ""}`
              : (recipient.phone_masked ?? "Paypadi user")}
          </Text>
        </View>
        <OfflineBanner className="mx-5 mt-4" />
        <AmountEntry
          kobo={kobo}
          onChange={setKobo}
          readOnly={fixedAmount || noteOpen}
          error={
            overBalance
              ? fee
                ? `With the ${formatNaira(fee, { decimals: false })} fee, that's more than your balance of ${formatNaira(balance)}`
                : `More than your balance of ${formatNaira(balance)}`
              : tooSmall
                ? "Minimum is ₦1"
                : null
          }
        />
        <View className="gap-3 px-5 pb-3 pt-4">
          {noteOpen || note ? (
            <View className="h-12 flex-row items-center gap-2 rounded-2xl bg-card px-4">
              <Icon as={PencilLineIcon} size={18} className="text-muted-foreground" />
              <Input
                value={note}
                onChangeText={setNote}
                onFocus={() => setNoteOpen(true)}
                onBlur={() => setNoteOpen(false)}
                autoFocus={noteOpen && !note}
                maxLength={100}
                placeholder="What's it for? (optional)"
                className="h-full flex-1 border-0 bg-transparent px-0 shadow-none dark:bg-transparent"
              />
            </View>
          ) : (
            <ActionButton label="Add a note" variant="ghost" onPress={() => setNoteOpen(true)} />
          )}
          {fee && kobo ? (
            <View accessible className="flex-row justify-between rounded-2xl bg-card px-4 py-3">
              <Text className="text-[14px] text-muted-foreground">
                Paypadi fee {formatNaira(fee, { decimals: false })}
              </Text>
              <Text className="text-[14px] font-semibold" style={{ fontVariant: ["tabular-nums"] }}>
                Total {formatNaira(total)}
              </Text>
            </View>
          ) : null}
          {fixedAmount ? (
            <Text className="text-center text-[13px] text-muted-foreground">
              Fare set by the driver
            </Text>
          ) : null}
          <ActionButton
            label={
              kobo
                ? `${isDriver ? "Pay" : "Send"} ${formatNaira(kobo, { decimals: false })}`
                : "Enter an amount"
            }
            disabled={!kobo || overBalance || tooSmall}
            onPress={pay}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
