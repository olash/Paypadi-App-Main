import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";
import { toast } from "sonner-native";

import { OtpInput, useResendTimer } from "@/components/otp-input";
import { Screen } from "@/components/screen";
import { Text } from "@/components/ui/text";
import { sendOtp, verifyOtp } from "@/lib/auth";
import { errorMessage } from "@/lib/errors";
import { formatPhone } from "@/lib/format";
import { haptic } from "@/lib/haptics";
import { useSession } from "@/lib/store";

export default function OtpScreen() {
  const { phone, mode } = useLocalSearchParams<{ phone: string; mode?: string }>();
  const setSession = useSession((s) => s.set);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const timer = useResendTimer();

  useEffect(() => {
    if (code.length === 6) {
      (async () => {
        setLoading(true);
        setError(null);
        setSession({
          unlocked: true,
          otpPurpose: mode === "reset" ? "reset-password" : "signup",
        });
        try {
          await verifyOtp(phone, code);
          haptic.success();
        } catch (e) {
          setSession({ otpPurpose: null });
          haptic.error();
          setError(errorMessage(e));
          setCode("");
        } finally {
          setLoading(false);
        }
      })();
    }
  }, [code, mode, phone, setSession]);

  const resend = async () => {
    try {
      await sendOtp(phone, mode === "signup");
      timer.restart();
      toast.success("New code sent");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <Screen title="Enter the code" subtitle={`We sent a 6-digit code to ${formatPhone(phone)}.`}>
      <View className="gap-5">
        <OtpInput value={code} onChange={setCode} error={!!error} />
        <View className="min-h-6 items-center">
          {loading ? (
            <ActivityIndicator />
          ) : error ? (
            <Text accessibilityLiveRegion="assertive" className="text-sm text-destructive">
              {error}
            </Text>
          ) : null}
        </View>
        <Pressable
          accessibilityRole="button"
          disabled={timer.left > 0}
          onPress={resend}
          className="self-center p-2"
        >
          <Text
            className={
              timer.left > 0
                ? "text-[15px] text-muted-foreground"
                : "text-[15px] font-semibold text-link"
            }
          >
            {timer.left > 0
              ? `Resend code in 0:${String(timer.left).padStart(2, "0")}`
              : "Resend code"}
          </Text>
        </Pressable>
      </View>
    </Screen>
  );
}
