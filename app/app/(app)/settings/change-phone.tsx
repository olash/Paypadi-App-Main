import { ActionButton } from "@/components/action-button";
import { Field } from "@/components/field";
import { OtpInput } from "@/components/otp-input";
import { Screen } from "@/components/screen";
import { errorMessage } from "@/lib/errors";
import { formatPhone, normalizePhone } from "@/lib/format";
import { keys } from "@/lib/queries";
import { supabase } from "@/lib/supabase";
import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import * as React from "react";
import { toast } from "sonner-native";

export default function ChangePhone() {
  const qc = useQueryClient();
  const [phone, setPhone] = React.useState("");
  const [sentTo, setSentTo] = React.useState<string | null>(null);
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const normalized = normalizePhone(phone);

  async function send() {
    if (!normalized) return;
    setBusy(true);
    setError(null);
    const { error } = await supabase.auth.updateUser({ phone: normalized });
    setBusy(false);
    if (error) {
      setError(errorMessage(error));
      return;
    }
    setSentTo(normalized);
  }

  async function verify() {
    setBusy(true);
    const { error } = await supabase.auth.verifyOtp({
      phone: sentTo!,
      token: code,
      type: "phone_change",
    });
    setBusy(false);
    if (error) {
      setError(errorMessage(error));
      return;
    }
    await qc.invalidateQueries({ queryKey: keys.profile });
    toast.success("Phone number updated");
    router.back();
  }

  if (!sentTo) {
    return (
      <Screen
        title="New phone number"
        subtitle="This becomes your new Paypadi account number. Saved beneficiaries that pay you keep working."
        footer={
          <ActionButton label="Send code" loading={busy} disabled={!normalized} onPress={send} />
        }
      >
        <Field
          label="New phone number"
          prefix="🇳🇬 +234"
          keyboardType="phone-pad"
          autoFocus
          value={phone}
          onChangeText={setPhone}
          error={error}
        />
      </Screen>
    );
  }

  return (
    <Screen
      title="Enter the code"
      subtitle={`We sent a code to ${formatPhone(sentTo)}.`}
      footer={
        <ActionButton label="Verify" loading={busy} disabled={code.length !== 6} onPress={verify} />
      }
    >
      <OtpInput value={code} onChange={setCode} error={!!error} />
    </Screen>
  );
}
