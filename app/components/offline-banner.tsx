import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { useOnline } from "@/lib/network";
import { useBalance } from "@/lib/queries";
import { cn } from "@/lib/utils";
import { WifiOffIcon } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

/**
 * Shown while the device is offline. Explains that `action` (e.g. "Payments") needs internet,
 * and how fresh the cached balance/history is.
 */
export function OfflineBanner({
  className,
  action = "Payments",
}: {
  className?: string;
  action?: string;
}) {
  const online = useOnline();
  const { dataUpdatedAt } = useBalance();
  if (online) return null;

  const asOf = dataUpdatedAt
    ? new Date(dataUpdatedAt).toLocaleString("en-NG", {
        hour: "numeric",
        minute: "2-digit",
        day: "numeric",
        month: "short",
      })
    : null;

  return (
    <View
      accessibilityRole="alert"
      className={cn("flex-row gap-3 rounded-2xl bg-warning/10 p-4", className)}
    >
      <Icon as={WifiOffIcon} size={18} className="mt-0.5 text-warning" />
      <Text className="flex-1 text-[14px] leading-5 text-foreground">
        You're offline.{asOf ? ` Showing your balance and history as of ${asOf}.` : ""} {action}{" "}
        need internet and will work again once you're connected.
      </Text>
    </View>
  );
}
