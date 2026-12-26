import { ActionButton } from "@/components/action-button";
import { AmountEntry } from "@/components/amount-entry";
import { CopyRow } from "@/components/copy-row";
import { Section } from "@/components/list";
import { OfflineBanner } from "@/components/offline-banner";
import { Screen } from "@/components/screen";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/ui/text";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { formatNaira } from "@/lib/format";
import { keys, useVirtualAccount } from "@/lib/queries";
import { useQueryClient } from "@tanstack/react-query";
import * as WebBrowser from "expo-web-browser";
import { CreditCardIcon, InfoIcon, Share2Icon, XIcon, ZapIcon } from "lucide-react-native";
import * as React from "react";
import { Modal, Pressable, Share, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { toast } from "sonner-native";

export default function AddMoney() {
  const queryClient = useQueryClient();
  const va = useVirtualAccount();
  const [retrying, setRetrying] = React.useState(false);
  const [cardOpen, setCardOpen] = React.useState(false);
  const account = va.data?.status === "active" ? va.data : null;

  async function retry() {
    setRetrying(true);
    try {
      await api.assignVirtualAccount();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      await queryClient.invalidateQueries({ queryKey: keys.virtualAccount });
      setRetrying(false);
    }
  }

  function share() {
    return (
      account &&
      Share.share({
        message: `My Paypadi account details\nAccount number: ${account.account_number}\nBank: ${account.bank_name}\nName: ${account.account_name}`,
      })
    );
  }

  return (
    <Screen
      title="Add money"
      subtitle="Transfer from any bank app to your personal account number below."
    >
      <OfflineBanner action="Card top-ups" className="mb-6" />
      {account ? (
        <>
          <Section>
            <CopyRow label="Account number" value={account.account_number!} large />
            <CopyRow label="Bank" value={account.bank_name!} />
            <CopyRow label="Account name" value={account.account_name!} />
          </Section>
          <ActionButton
            label="Share account details"
            variant="secondary"
            icon={<Icon as={Share2Icon} size={18} />}
            onPress={share}
            className="mb-6"
          />
          <View className="mb-8 gap-3 rounded-2xl bg-accent p-4">
            <View className="flex-row gap-3">
              <Icon as={ZapIcon} size={18} className="mt-0.5 text-accent-foreground" />
              <Text className="flex-1 text-[14px] leading-5 text-accent-foreground">
                Transfers to this account reflect in your wallet within seconds, any time of day.
              </Text>
            </View>
            <View className="flex-row gap-3">
              <Icon as={InfoIcon} size={18} className="mt-0.5 text-accent-foreground" />
              <Text className="flex-1 text-[14px] leading-5 text-accent-foreground">
                Paystack charges 1% per transfer (max ₦300), taken from the amount you send.
              </Text>
            </View>
          </View>
        </>
      ) : va.isLoading || va.data?.status === "pending" || retrying ? (
        <View className="mb-8 gap-4 rounded-2xl bg-card p-5">
          <Text className="text-[15px] text-muted-foreground">Creating your account number…</Text>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-5 w-32" />
        </View>
      ) : (
        <View className="mb-8 gap-4 rounded-2xl bg-card p-5">
          <Text className="text-[17px] font-semibold">Your account number isn't ready yet</Text>
          <Text className="text-[15px] leading-5 text-muted-foreground">
            {va.data?.last_error ? errorMessage("DVA_FAILED") : "This usually takes a few seconds."}
          </Text>
          <ActionButton label="Try again" variant="secondary" onPress={retry} />
        </View>
      )}
      <Text className="mb-2 ml-1 text-[13px] font-semibold uppercase tracking-wide text-muted-foreground">
        Other ways
      </Text>
      <Section>
        <Pressable
          accessibilityRole="button"
          onPress={() => setCardOpen(true)}
          className="flex-row items-center gap-3 px-4 py-4 active:bg-secondary"
        >
          <View className="size-10 items-center justify-center rounded-full bg-secondary">
            <Icon as={CreditCardIcon} size={20} />
          </View>
          <View className="flex-1">
            <Text className="text-[16px] font-medium">Pay with card, USSD or bank app</Text>
            <Text className="text-[13px] text-muted-foreground">
              Via Paystack checkout · Paystack fee shown on your receipt
            </Text>
          </View>
        </Pressable>
      </Section>
      <CardFunding visible={cardOpen} onClose={() => setCardOpen(false)} />
    </Screen>
  );
}

function CardFunding({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [kobo, setKobo] = React.useState(0);
  const [loading, setLoading] = React.useState(false);
  const outOfRange = kobo > 0 && (kobo < 10000 || kobo > 50000000);

  async function start() {
    setLoading(true);
    try {
      const { url } = await api.startCardFunding(kobo);
      const result = await WebBrowser.openAuthSessionAsync(url, "paypadi://");
      onClose();
      setKobo(0);
      if (result.type === "success") {
        toast.success("Payment received. Your wallet will update in a moment.");
      } else {
        toast("If you paid, your wallet will update as soon as Paystack confirms it.");
      }
      queryClient.invalidateQueries({ queryKey: keys.wallet });
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView edges={["bottom"]} className="flex-1 bg-background">
        <View className="flex-row items-center justify-between px-5 pt-5">
          <Text className="text-[22px] font-bold">Top up with Paystack</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close"
            onPress={onClose}
            className="size-10 items-center justify-center rounded-full bg-secondary"
          >
            <Icon as={XIcon} size={20} />
          </Pressable>
        </View>
        <AmountEntry
          kobo={kobo}
          onChange={setKobo}
          error={
            outOfRange
              ? `Between ${formatNaira(10000, { decimals: false })} and ${formatNaira(50000000, { decimals: false })}`
              : null
          }
        />
        <View className="px-5 pb-3 pt-4">
          <ActionButton
            label="Continue to Paystack"
            loading={loading}
            disabled={!kobo || outOfRange}
            onPress={start}
          />
        </View>
      </SafeAreaView>
    </Modal>
  );
}
