import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";

import { ActionButton } from "@/components/action-button";
import { Field } from "@/components/field";
import { Screen } from "@/components/screen";
import { sendOtp } from "@/lib/auth";
import { errorMessage } from "@/lib/errors";
import { normalizePhone } from "@/lib/format";

type Mode = "signup" | "signin" | "reset";

export default function PhoneScreen() {
  const { mode } = useLocalSearchParams<{ mode?: Mode }>();
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const e164 = normalizePhone(phone);
  const isReset = mode === "reset";

  const submit = async () => {
    if (!e164) return setError("Enter a valid Nigerian mobile number");
    setLoading(true);
    setError(null);
    try {
      await sendOtp(e164, mode === "signup");
      router.push({ pathname: "/otp", params: { phone: e164, mode } });
    } catch (e: any) {
      setError(
        mode === "reset" && /signups not allowed|not found/i.test(String(e.message))
          ? "No account uses this number."
          : errorMessage(e),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen
      title={isReset ? "Reset your password" : "What's your phone number?"}
      subtitle={
        isReset
          ? "We'll text you a code to confirm it's you."
          : "This becomes your Paypadi account number. We’ll text you a code to verify it."
      }
      footer={
        <ActionButton label="Send code" loading={loading} disabled={!e164} onPress={submit} />
      }
    >
      <Field
        label="Phone number"
        prefix="🇳🇬 +234"
        placeholder="801 234 5678"
        keyboardType="phone-pad"
        textContentType="telephoneNumber"
        autoComplete="tel"
        autoFocus
        value={phone}
        onChangeText={(t) => {
          setPhone(t);
          setError(null);
        }}
        error={error}
        returnKeyType="done"
        onSubmitEditing={submit}
      />
    </Screen>
  );
}
