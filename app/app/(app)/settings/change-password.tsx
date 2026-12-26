import { ActionButton } from "@/components/action-button";
import { PasswordField } from "@/components/field";
import { Screen } from "@/components/screen";
import { setPassword } from "@/lib/auth";
import { errorMessage } from "@/lib/errors";
import { passwordRules } from "@/lib/format";
import { useProfile } from "@/lib/queries";
import { supabase } from "@/lib/supabase";
import { router } from "expo-router";
import * as React from "react";
import { View } from "react-native";
import { toast } from "sonner-native";

type FormError = { field: "current" | "confirm"; message: string } | null;

export default function ChangePassword() {
  const phone = useProfile().data!.phone;
  const [current, setCurrent] = React.useState("");
  const [next, setNext] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [error, setError] = React.useState<FormError>(null);
  const [busy, setBusy] = React.useState(false);

  const valid = current && passwordRules(next).every((r) => r.ok) && confirm;

  async function save() {
    if (next !== confirm) {
      setError({ field: "confirm", message: "Passwords don't match" });
      return;
    }
    setBusy(true);
    setError(null);
    const { error: signInError } = await supabase.auth.signInWithPassword({
      phone,
      password: current,
    });
    if (signInError) {
      setBusy(false);
      setError({ field: "current", message: "Current password is incorrect" });
      return;
    }
    try {
      await setPassword(next);
      toast.success("Password changed");
      router.back();
    } catch (e) {
      setError({ field: "confirm", message: errorMessage(e) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen
      title="Change password"
      footer={
        <ActionButton label="Change password" loading={busy} disabled={!valid} onPress={save} />
      }
    >
      <View className="gap-5">
        <PasswordField
          label="Current password"
          textContentType="password"
          autoComplete="current-password"
          value={current}
          onChangeText={setCurrent}
          error={error?.field === "current" ? error.message : null}
        />
        <PasswordField
          label="New password"
          textContentType="newPassword"
          autoComplete="password-new"
          showRules
          value={next}
          onChangeText={setNext}
        />
        <PasswordField
          label="Confirm new password"
          textContentType="newPassword"
          autoComplete="password-new"
          value={confirm}
          onChangeText={setConfirm}
          error={error?.field === "confirm" ? error.message : null}
        />
      </View>
    </Screen>
  );
}
