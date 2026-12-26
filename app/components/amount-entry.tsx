import { Keypad } from "@/components/keypad";
import { Text } from "@/components/ui/text";
import { formatNaira } from "@/lib/format";
import { cn } from "@/lib/utils";
import * as React from "react";
import { View } from "react-native";

/** Maximum whole-naira digits that can be typed. */
const MAX_DIGITS = 7;

export type AmountEntryProps = {
  /** Current amount in kobo. */
  kobo: number;
  /** Called with the new amount in kobo. */
  onChange: (kobo: number) => void;
  error?: string | null;
  /** Hide the keypad (amount is fixed). */
  readOnly?: boolean;
};

/** Big naira amount display with a numeric keypad (whole naira only). */
export function AmountEntry({ kobo, onChange, error, readOnly }: AmountEntryProps) {
  const naira = Math.floor(kobo / 100);
  const digits = naira !== 0 ? String(naira) : "";

  const set = (next: string) => onChange(next ? Number(next) * 100 : 0);

  return (
    <View className="flex-1 justify-between">
      <View className="flex-1 items-center justify-center gap-2 px-5">
        <Text
          accessibilityLabel={`Amount ${formatNaira(kobo, { decimals: false })}`}
          adjustsFontSizeToFit
          numberOfLines={1}
          className={cn(
            "text-[56px] font-extrabold tracking-tight",
            !digits && "text-muted-foreground/50",
            error && "text-destructive",
          )}
          style={{ fontVariant: ["tabular-nums"] }}
        >
          {formatNaira(kobo, { decimals: false })}
        </Text>
        {error ? (
          <Text accessibilityLiveRegion="polite" className="text-[14px] text-destructive">
            {error}
          </Text>
        ) : null}
      </View>
      {!readOnly ? (
        <Keypad
          onKey={(k) => {
            if (digits.length >= MAX_DIGITS) return;
            if (!digits && k === "0") return;
            set(digits + k);
          }}
          onDelete={() => set(digits.slice(0, -1))}
          leftKey={{
            kind: "text",
            label: "00",
            onPress: () => {
              if (digits && digits.length <= 5) set(digits + "00");
            },
          }}
        />
      ) : null}
    </View>
  );
}
