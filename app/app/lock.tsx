import { FingerprintIcon, ScanFaceIcon } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ActionButton } from "@/components/action-button";
import { LogoMark } from "@/components/brand";
import { PasswordField } from "@/components/field";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { signOut } from "@/lib/auth";
import { authenticate, getBiometricInfo } from "@/lib/biometrics";
import { errorMessage } from "@/lib/errors";
import { formatPhone } from "@/lib/format";
import { haptic } from "@/lib/haptics";
import { usePrefs, useSession } from "@/lib/store";
import { supabase } from "@/lib/supabase";

type BiometricInfo = Awaited<ReturnType<typeof getBiometricInfo>>;

export default function Lock() {
  const { biometricUnlock, lastFirstName } = usePrefs();
  const setSession = useSession((s) => s.set);
  const [info, setInfo] = useState<BiometricInfo | null>(null);
  const [phone, setPhone] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const tryBiometric = useCallback(async () => {
    const ok = await authenticate("Unlock Paypadi");
    if (ok) {
      haptic.success();
      setSession({ unlocked: true });
    }
  }, [setSession]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setPhone(data.session?.user.phone ? "+" + data.session.user.phone.replace(/^\+/, "") : null);
    });
    getBiometricInfo().then((i) => {
      setInfo(i);
      if (i.available && biometricUnlock) tryBiometric();
    });
  }, [biometricUnlock, tryBiometric]);

  const canUseBiometric = info?.available && biometricUnlock;

  const unlockWithPassword = async () => {
    if (!phone || !password) return;
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.signInWithPassword({ phone, password });
    setLoading(false);
    if (error) {
      haptic.error();
      setError(errorMessage(error));
      setPassword("");
    } else {
      setSession({ unlocked: true });
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* behavior was constant-folded to `undefined` in the Android bundle */}
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View className="flex-1 justify-between px-6 pb-4 pt-10">
          <View className="items-center gap-4">
            <LogoMark size={56} />
            <View className="items-center gap-1">
              <Text className="text-center text-[26px] font-bold tracking-tight">
                Welcome back{lastFirstName ? `, ${lastFirstName}` : ""}
              </Text>
              {phone ? (
                <Text className="text-[15px] text-muted-foreground">{formatPhone(phone)}</Text>
              ) : null}
            </View>
          </View>

          <View className="gap-5">
            {canUseBiometric ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Unlock with ${info.label}`}
                onPress={tryBiometric}
                className="items-center gap-3 self-center rounded-3xl p-4 active:bg-secondary"
              >
                <View className="size-20 items-center justify-center rounded-full bg-accent">
                  <Icon
                    as={info.kind === "face" ? ScanFaceIcon : FingerprintIcon}
                    size={40}
                    className="text-accent-foreground"
                  />
                </View>
                <Text className="text-[15px] font-semibold text-link">
                  Unlock with {info.label}
                </Text>
              </Pressable>
            ) : null}
            <PasswordField
              label={canUseBiometric ? "Or use your password" : "Password"}
              placeholder="Your password"
              textContentType="password"
              autoComplete="current-password"
              autoFocus={!canUseBiometric}
              value={password}
              onChangeText={(t) => {
                setPassword(t);
                setError(null);
              }}
              error={error}
              returnKeyType="go"
              onSubmitEditing={unlockWithPassword}
            />
          </View>

          <View className="gap-2">
            <ActionButton
              label="Unlock"
              loading={loading}
              disabled={!password}
              onPress={unlockWithPassword}
            />
            <Pressable accessibilityRole="button" onPress={signOut} className="self-center p-2">
              <Text className="text-[15px] text-muted-foreground">
                Not you? <Text className="text-[15px] font-semibold text-link">Sign out</Text>
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
