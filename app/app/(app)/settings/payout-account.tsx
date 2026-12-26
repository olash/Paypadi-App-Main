import { ActionButton } from "@/components/action-button";
import { useAuthorize } from "@/components/authorize";
import { BankAccountForm } from "@/components/bank-account-form";
import { Screen } from "@/components/screen";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { keys, useDriver } from "@/lib/queries";
import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import * as React from "react";
import { toast } from "sonner-native";

type BankAccount = React.ComponentProps<typeof BankAccountForm>["value"];

export default function PayoutAccount() {
  const queryClient = useQueryClient();
  const authorize = useAuthorize();
  const { data: driver } = useDriver();
  const hasAccount = !!driver?.has_payout_account;
  const [account, setAccount] = React.useState<BankAccount>({
    bankCode: "",
    bankName: "",
    accountNumber: "",
    accountName: null,
  });
  const [saving, setSaving] = React.useState(false);

  async function save() {
    const payload = {
      accountNumber: account.accountNumber,
      bankCode: account.bankCode,
      bankName: account.bankName,
    };
    setSaving(true);
    try {
      // Changing an existing payout account is a sensitive action and needs the PIN;
      // adding the first one does not.
      const res = hasAccount
        ? await authorize({
            title: "Change payout account",
            subtitle: `To ${account.accountName}`,
            purpose: "sensitive",
            run: (pin: string) => api.savePayoutAccount({ ...payload, pin }),
          })
        : await api.savePayoutAccount(payload);
      if (!res) return;
      await queryClient.invalidateQueries({ queryKey: keys.driver });
      toast.success(
        res.needs_reapproval
          ? "Saved. We'll review it before your next payout."
          : "Payout account saved",
      );
      router.back();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen
      title={hasAccount ? "Change payout account" : "Add payout account"}
      subtitle="Use an account in your own name. We verify the name with your bank."
      footer={
        <ActionButton
          label="Save account"
          loading={saving}
          disabled={!account.accountName}
          onPress={save}
        />
      }
    >
      <BankAccountForm value={account} onChange={setAccount} />
    </Screen>
  );
}
