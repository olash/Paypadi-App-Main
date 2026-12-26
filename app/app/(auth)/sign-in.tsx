import { router } from "expo-router";
import { useRef, useState } from "react";
import { Pressable, type TextInput, View } from "react-native";

import { ActionButton } from "@/components/action-button";
import { Field, PasswordField } from "@/components/field";
import { Screen } from "@/components/screen";
import { Text } from "@/components/ui/text";
import { errorMessage } from "@/lib/errors";
import { formatPhone, normalizePhone } from "@/lib/format";
import { usePrefs, useSession } from "@/lib/store";
import { supabase } from "@/lib/supabase";

export default function SignIn() {
  const lastPhone = usePrefs((s) => s.lastPhone);
  const setSession = useSession((s) => s.set);
  const [phone, setPhone] = useState(lastPhone ? formatPhone(lastPhone) : "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const passwordRef = useRef<TextInput>(null);
  const e164 = normalizePhone(phone);

  const submit = async () => {
    if (!e164 || !password) return;
    setLoading(true);
    setError(null);
    // A fresh password sign-in counts as unlocked; clear any pending OTP flow.
    setSession({ unlocked: true, otpPurpose: null });
    const { error } = await supabase.auth.signInWithPassword({ phone: e164, password });
    setLoading(false);
    if (error) {
      setError(errorMessage(error));
    } else {
      usePrefs
        .getState()
        .set(e164 !== lastPhone ? { lastPhone: e164, lastFirstName: null } : { lastPhone: e164 });
    }
  };

  return (
    <Screen
      title="Welcome back"
      subtitle="Sign in with your phone number and password."
      footer={
        <ActionButton
          label="Sign in"
          loading={loading}
          disabled={!e164 || !password}
          onPress={submit}
        />
      }
    >
      <View className="gap-5">
        <Field
          label="Phone number"
          prefix="🇳🇬 +234"
          placeholder="801 234 5678"
          keyboardType="phone-pad"
          textContentType="username"
          autoComplete="tel"
          value={phone}
          onChangeText={setPhone}
          returnKeyType="next"
          onSubmitEditing={() => passwordRef.current?.focus()}
        />
        <PasswordField
          ref={passwordRef}
          label="Password"
          placeholder="Your password"
          textContentType="password"
          autoComplete="current-password"
          value={password}
          onChangeText={(t) => {
            setPassword(t);
            setError(null);
          }}
          error={error}
          returnKeyType="go"
          onSubmitEditing={submit}
        />
        <Pressable
          accessibilityRole="link"
          onPress={() => router.push({ pathname: "/phone", params: { mode: "reset" } })}
          className="self-start py-1"
        >
          <Text className="text-[15px] font-semibold text-link">Forgot password?</Text>
        </Pressable>
      </View>
    </Screen>
  );
}
