import { Wordmark } from "@/components/brand";
import { Text } from "@/components/ui/text";
import * as React from "react";
import { View } from "react-native";
import QRCode from "react-native-qrcode-svg";

export type QrCardProps = {
  /** Encoded QR payload. */
  value: string;
  title: string;
  lines: string[];
  /** Pre-formatted amount, for fixed-amount codes. */
  amount?: string | null;
};

/**
 * Printable/shareable payment QR card. Always light (white background) so it scans well and
 * captures cleanly with react-native-view-shot via the forwarded ref.
 */
export const QrCard = React.forwardRef<View, QrCardProps>(function QrCard(
  { value, title, lines, amount },
  ref,
) {
  return (
    <View ref={ref} collapsable={false} className="items-center gap-5 rounded-3xl bg-white p-6">
      <View className="flex-row items-center gap-2">
        <Wordmark height={22} color="#1a1714" />
      </View>
      {amount ? (
        <Text className="text-[34px] font-extrabold tracking-tight text-black">{amount}</Text>
      ) : null}
      <View accessibilityLabel="Payment QR code">
        <QRCode value={value} size={220} color="#1a1714" backgroundColor="#ffffff" ecl="M" />
      </View>
      <View className="items-center gap-1">
        <Text className="text-[18px] font-bold text-black">{title}</Text>
        {lines.map((line) => (
          <Text key={line} className="text-[15px] text-neutral-500">
            {line}
          </Text>
        ))}
      </View>
    </View>
  );
});
