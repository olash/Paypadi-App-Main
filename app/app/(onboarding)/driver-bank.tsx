import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { type ComponentProps, useState } from "react";
import { toast } from "sonner-native";

import { ActionButton } from "@/components/action-button";
import { BankAccountForm } from "@/components/bank-account-form";
import { Screen } from "@/components/screen";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { keys } from "@/lib/queries";

type BankAccount = ComponentProps<typeof BankAccountForm>["value"];

export default function DriverBank() {
  const qc = useQueryClient();
  const [account, setAccount] = useState<BankAccount>({
    bankCode: "",
    bankName: "",
    accountNumber: "",
    accountName: null,
  });
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await api.savePayoutAccount({
        accountNumber: account.accountNumber,
        bankCode: account.bankCode,
        bankName: account.bankName,
      });
      await qc.invalidateQueries({ queryKey: keys.driver });
      router.replace("/start");
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const skip = async () => {
    // Remember the skip so onboarding doesn't send the driver back here; failures are ignored.
    await api.updateSettings({ bank_step_skipped: true }).catch(() => {});
    await qc.invalidateQueries({ queryKey: keys.profile });
    router.replace("/start");
  };

  return (
    <Screen
      title="Where should we pay you?"
      subtitle="Your fares are paid out here, on request or automatically every night. The account name should match yours."
      footer={
        <>
          <ActionButton
            label="Save payout account"
            loading={saving}
            disabled={!account.accountName}
            onPress={save}
          />
          <ActionButton label="I'll do this later" variant="ghost" onPress={skip} />
        </>
      }
    >
      <BankAccountForm value={account} onChange={setAccount} />
    </Screen>
  );
}
