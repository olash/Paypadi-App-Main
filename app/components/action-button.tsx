import { PressableScale } from "@/components/pressable-scale";
import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";
import * as React from "react";
import { ActivityIndicator, View } from "react-native";

const VARIANTS = {
  primary: { box: "bg-primary", text: "text-primary-foreground", spinner: "#150e07" },
  secondary: { box: "bg-secondary", text: "text-secondary-foreground", spinner: undefined },
  ghost: { box: "bg-transparent", text: "text-link", spinner: undefined },
  destructive: { box: "bg-destructive/10", text: "text-destructive", spinner: undefined },
  ink: { box: "bg-ink", text: "text-ink-foreground", spinner: "#f39200" },
  inkSoft: { box: "bg-ink/10", text: "text-ink", spinner: "#1a1714" },
} as const;

export type ActionButtonVariant = keyof typeof VARIANTS;

export type ActionButtonProps = {
  label: string;
  onPress?: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: ActionButtonVariant;
  icon?: React.ReactNode;
  className?: string;
};

/** Full-width pill button used for primary actions across the app. */
export function ActionButton({
  label,
  onPress,
  loading,
  disabled,
  variant = "primary",
  icon,
  className,
}: ActionButtonProps) {
  const v = VARIANTS[variant];
  const isDisabled = disabled || loading;
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!isDisabled, busy: !!loading }}
      disabled={isDisabled}
      onPress={onPress}
      className={cn(
        "h-14 flex-row items-center justify-center gap-2 rounded-full px-6",
        v.box,
        isDisabled && "opacity-50",
        className,
      )}
    >
      {loading ? (
        <ActivityIndicator color={v.spinner} />
      ) : (
        <View className="flex-row items-center gap-2">
          {icon}
          <Text className={cn("text-[17px] font-semibold", v.text)}>{label}</Text>
        </View>
      )}
    </PressableScale>
  );
}
