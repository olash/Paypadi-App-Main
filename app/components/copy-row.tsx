import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import * as Clipboard from "expo-clipboard";
import { CopyIcon } from "lucide-react-native";
import * as React from "react";
import { Pressable, View } from "react-native";
import { toast } from "sonner-native";

export type CopyRowProps = {
  label: string;
  value: string;
  /** What goes on the clipboard, if different from the displayed value. */
  copyValue?: string;
  /** Render the value big (e.g. an account number). */
  large?: boolean;
};

/** Labelled value row; tapping copies the value to the clipboard. */
export function CopyRow({ label, value, copyValue, large }: CopyRowProps) {
  const copy = async () => {
    await Clipboard.setStringAsync(copyValue ?? value);
    haptic.success();
    toast.success(`${label} copied`);
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${value}. Double tap to copy`}
      onPress={copy}
      className="flex-row items-center gap-3 px-4 py-4 active:bg-secondary"
    >
      <View className="flex-1 gap-1">
        <Text className="text-[13px] text-muted-foreground">{label}</Text>
        <Text
          selectable
          className={cn(
            large ? "text-[26px] font-bold tracking-wider" : "text-[17px] font-semibold",
          )}
          style={large ? { fontVariant: ["tabular-nums"] } : undefined}
        >
          {value}
        </Text>
      </View>
      <View className="size-10 items-center justify-center rounded-full bg-secondary">
        <Icon as={CopyIcon} size={18} />
      </View>
    </Pressable>
  );
}
