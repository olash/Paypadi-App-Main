import { ActionButton } from "@/components/action-button";
import { PasswordField } from "@/components/field";
import { OtpInput, useResendTimer } from "@/components/otp-input";
import { ConfirmPinStep, CreatePinStep } from "@/components/pin-step";
import { Screen } from "@/components/screen";
import { Text } from "@/components/ui/text";
import { api } from "@/lib/api";
import { sendOtp, verifyOtp } from "@/lib/auth";
import { errorMessage } from "@/lib/errors";
import { formatPhone } from "@/lib/format";
import { keys, useProfile } from "@/lib/queries";
import { useSession } from "@/lib/store";
import { supabase } from "@/lib/supabase";
import { updateBiometricPin } from "@/lib/use-enable-biometrics";
import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import * as React from "react";
import { Pressable } from "react-native";
import { toast } from "sonner-native";

type Step = "password" | "otp" | "new" | "confirm";

export default function ForgotPin() {
  const qc = useQueryClient();
  const phone = useProfile().data!.phone;
  const [step, setStep] = React.useState<Step>("password");
  const [password, setPassword] = React.useState("");
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const timer = useResendTimer();

  React.useEffect(() => {
    if (step === "otp" && code.length === 6) {
      setBusy(true);
      verifyOtp(phone, code)
        .then(() => setStep("new"))
        .catch((e) => {
          setError(errorMessage(e));
          setCode("");
        })
        .finally(() => setBusy(false));
    }
  }, [code, step, phone]);

  if (step === "new") {
    return (
      <CreatePinStep
        title="New transaction PIN"
        subtitle="Choose 4 digits that are hard to guess."
        onNext={() => setStep("confirm")}
      />
    );
  }

  if (step === "confirm") {
    return (
      <ConfirmPinStep
        title="Confirm new PIN"
        onConfirmed={async (pin: string) => {
          await api.resetPin(password, pin);
          await updateBiometricPin(pin);
          useSession.getState().set({ pendingPin: null });
          await qc.invalidateQueries({ queryKey: keys.profile });
          toast.success("Transaction PIN reset");
          router.back();
        }}
      />
    );
  }

  if (step === "otp") {
    return (
      <Screen title="Enter the code" subtitle={`We sent a code to ${formatPhone(phone)}.`}>
        <OtpInput value={code} onChange={setCode} error={!!error} />
        {error ? <Text className="mt-4 text-center text-sm text-destructive">{error}</Text> : null}
        <Pressable
          disabled={timer.left > 0}
          onPress={() => sendOtp(phone, false).then(timer.restart)}
          className="mt-4 self-center p-2"
        >
          <Text className={timer.left > 0 ? "text-muted-foreground" : "font-semibold text-link"}>
            {timer.left > 0 ? `Resend in 0:${String(timer.left).padStart(2, "0")}` : "Resend code"}
          </Text>
        </Pressable>
      </Screen>
    );
  }

  async function checkPassword() {
    setBusy(true);
    setError(null);
    const { error: signInError } = await supabase.auth.signInWithPassword({ phone, password });
    if (signInError) {
      setBusy(false);
      setError("That password is incorrect");
      return;
    }
    try {
      await sendOtp(phone, false);
      timer.restart();
      setStep("otp");
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen
      title="Reset transaction PIN"
      subtitle="Enter your account password. We'll then text a code to your phone."
      footer={
        <ActionButton
          label="Continue"
          loading={busy}
          disabled={!password}
          onPress={checkPassword}
        />
      }
    >
      <PasswordField
        label="Password"
        textContentType="password"
        autoComplete="current-password"
        autoFocus
        value={password}
        onChangeText={setPassword}
        error={error}
      />
    </Screen>
  );
}
