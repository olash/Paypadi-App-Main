import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { haptic } from "@/lib/haptics";
import { THEME } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { ChevronRightIcon, type LucideIcon } from "lucide-react-native";
import { useColorScheme } from "nativewind";
import * as React from "react";
import { Pressable, Switch, View } from "react-native";

/** Grouped, iOS-settings-style card of rows with hairline separators. */
export function Section({
  title,
  footer,
  children,
  className,
}: {
  title?: string;
  footer?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  const items = React.Children.toArray(children).filter(Boolean);
  return (
    <View className={cn("mb-6", className)}>
      {title ? (
        <Text className="mb-2 ml-1 text-[13px] font-semibold uppercase tracking-wide text-muted-foreground">
          {title}
        </Text>
      ) : null}
      <View className="overflow-hidden rounded-2xl bg-card">
        {items.map((child, i) => (
          <View key={i}>
            {i > 0 ? <View className="ml-14 h-hairline bg-border" /> : null}
            {child}
          </View>
        ))}
      </View>
      {footer ? (
        <Text className="ml-1 mt-2 text-[13px] leading-5 text-muted-foreground">{footer}</Text>
      ) : null}
    </View>
  );
}

export type RowProps = {
  icon?: LucideIcon;
  iconClassName?: string;
  label: string;
  sublabel?: React.ReactNode;
  value?: React.ReactNode;
  onPress?: () => void;
  /** Extra element before the chevron (e.g. a switch or badge). */
  right?: React.ReactNode;
  destructive?: boolean;
  /** Defaults to true when the row is pressable. */
  chevron?: boolean;
};

export function Row({
  icon,
  iconClassName,
  label,
  sublabel,
  value,
  onPress,
  right,
  destructive,
  chevron = !!onPress,
}: RowProps) {
  const content = (
    <View className="min-h-[56px] flex-row items-center gap-3 px-4 py-3">
      {icon ? (
        <View
          className={cn(
            "size-8 items-center justify-center rounded-lg",
            destructive ? "bg-destructive/10" : "bg-accent",
          )}
        >
          <Icon
            as={icon}
            size={18}
            className={cn(
              destructive ? "text-destructive" : "text-accent-foreground",
              iconClassName,
            )}
          />
        </View>
      ) : null}
      <View className="flex-1 gap-0.5">
        <Text className={cn("text-[16px]", destructive && "text-destructive")}>{label}</Text>
        {sublabel ? <Text className="text-[13px] text-muted-foreground">{sublabel}</Text> : null}
      </View>
      {value ? (
        <Text
          className="max-w-[45%] text-right text-[15px] text-muted-foreground"
          numberOfLines={1}
        >
          {value}
        </Text>
      ) : null}
      {right}
      {chevron ? <Icon as={ChevronRightIcon} size={18} className="text-muted-foreground" /> : null}
    </View>
  );

  if (!onPress) return content;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="active:bg-secondary"
    >
      {content}
    </Pressable>
  );
}

export type SwitchRowProps = Omit<RowProps, "value" | "onPress" | "right" | "chevron"> & {
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
};

export function SwitchRow({ value, onValueChange, disabled, ...props }: SwitchRowProps) {
  const { colorScheme } = useColorScheme();
  return (
    <Row
      {...props}
      chevron={false}
      right={
        <Switch
          accessibilityLabel={props.label}
          value={value}
          disabled={disabled}
          onValueChange={(v) => {
            haptic.tap();
            onValueChange(v);
          }}
          trackColor={{ true: THEME[colorScheme ?? "light"].link }}
        />
      }
    />
  );
}
