import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";
import * as React from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";

export type ScreenProps = {
  title?: string;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
  /** Pinned below the content (e.g. the primary action button). */
  footer?: React.ReactNode;
  scroll?: boolean;
  edges?: Edge[];
  className?: string;
  contentClassName?: string;
};

/** Standard page shell: safe area, keyboard avoidance, optional title header and pinned footer. */
export function Screen({
  title,
  subtitle,
  children,
  footer,
  scroll = true,
  edges = ["bottom"],
  className,
  contentClassName,
}: ScreenProps) {
  const header = title ? (
    <View className="mb-6 gap-2">
      <Text accessibilityRole="header" className="text-[28px] font-bold leading-9 tracking-tight">
        {title}
      </Text>
      {subtitle ? (
        typeof subtitle === "string" ? (
          <Text className="text-base leading-6 text-muted-foreground">{subtitle}</Text>
        ) : (
          subtitle
        )
      ) : null}
    </View>
  ) : null;

  const body = scroll ? (
    <ScrollView
      className="flex-1"
      contentContainerClassName={cn("px-5 pb-6 pt-2", contentClassName)}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      showsVerticalScrollIndicator={false}
    >
      {header}
      {children}
    </ScrollView>
  ) : (
    <View className={cn("flex-1 px-5 pt-2", contentClassName)}>
      {header}
      {children}
    </View>
  );

  return (
    <SafeAreaView edges={edges} className={cn("flex-1 bg-background", className)}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={0}
      >
        {body}
        {footer ? <View className="gap-3 px-5 pb-3 pt-2">{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
