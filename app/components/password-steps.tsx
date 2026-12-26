import { ActionButton } from "@/components/action-button";
import { PasswordField } from "@/components/field";
import { Screen } from "@/components/screen";
import { errorMessage } from "@/lib/errors";
import { passwordRules } from "@/lib/format";
import { haptic } from "@/lib/haptics";
import { useSession } from "@/lib/store";
import * as React from "react";

/** First of two password screens: enforces the rules and stashes the password in the session store. */
export function CreatePasswordStep({
  title,
  subtitle,
  onNext,
}: {
  title: string;
  subtitle?: string;
  onNext: () => void;
}) {
  const set = useSession((s) => s.set);
  const [password, setPassword] = React.useState("");
  const valid = passwordRules(password).every((r) => r.ok);

  const next = () => {
    if (!valid) return;
    set({ pendingPassword: password });
    onNext();
  };

  return (
    <Screen
      title={title}
      subtitle={subtitle}
      footer={<ActionButton label="Continue" disabled={!valid} onPress={next} />}
    >
      <PasswordField
        label="Password"
        placeholder="Create a password"
        textContentType="newPassword"
        autoComplete="password-new"
        passwordRules="minlength: 8; required: lower; required: digit;"
        autoFocus
        showRules
        value={password}
        onChangeText={setPassword}
        returnKeyType="next"
        onSubmitEditing={next}
      />
    </Screen>
  );
}

/** Second password screen: must match the pending password, then runs `onConfirmed`. */
export function ConfirmPasswordStep({
  title,
  onConfirmed,
}: {
  title: string;
  onConfirmed: (password: string) => Promise<unknown>;
}) {
  const pendingPassword = useSession((s) => s.pendingPassword);
  const set = useSession((s) => s.set);
  const [value, setValue] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const submit = async () => {
    if (value !== pendingPassword) {
      haptic.error();
      setError("Passwords don't match");
      return;
    }
    setBusy(true);
    try {
      await onConfirmed(value);
      set({ pendingPassword: null });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      title={title}
      subtitle="Type the same password again."
      footer={
        <ActionButton label="Confirm password" loading={busy} disabled={!value} onPress={submit} />
      }
    >
      <PasswordField
        label="Confirm password"
        placeholder="Re-enter your password"
        textContentType="newPassword"
        autoComplete="password-new"
        autoFocus
        value={value}
        onChangeText={(t) => {
          setValue(t);
          setError(null);
        }}
        error={error}
        returnKeyType="done"
        onSubmitEditing={submit}
      />
    </Screen>
  );
}
