import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";
import * as React from "react";
import { Pressable, TextInput, View } from "react-native";

export type OtpInputProps = {
  value: string;
  onChange: (value: string) => void;
  error?: boolean | string | null;
  length?: number;
};

/** One-time-code boxes backed by a single hidden TextInput (supports SMS autofill). */
export function OtpInput({ value, onChange, error, length = 6 }: OtpInputProps) {
  const inputRef = React.useRef<TextInput>(null);
  const [focused, setFocused] = React.useState(false);

  React.useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 300);
    return () => clearTimeout(t);
  }, []);

  return (
    <Pressable accessible={false} onPress={() => inputRef.current?.focus()}>
      <View className="flex-row justify-between gap-2">
        {Array.from({ length }, (_, i) => {
          const active =
            focused && (i === value.length || (i === length - 1 && value.length === length));
          return (
            <View
              key={i}
              className={cn(
                "h-14 flex-1 items-center justify-center rounded-2xl border bg-card",
                error ? "border-destructive" : active ? "border-primary" : "border-input",
              )}
            >
              <Text className="text-[24px] font-semibold">{value[i] ?? ""}</Text>
            </View>
          );
        })}
      </View>
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={(t) => onChange(t.replace(/\D/g, "").slice(0, length))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        maxLength={length}
        accessibilityLabel="Verification code"
        className="absolute h-full w-full opacity-0"
        caretHidden
      />
    </Pressable>
  );
}

/** Countdown (in seconds) before a code can be re-sent. */
export function useResendTimer(seconds = 60) {
  const [left, setLeft] = React.useState(seconds);

  React.useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  return { left, restart: () => setLeft(seconds) };
}
