import { haptic } from "@/lib/haptics";
import * as React from "react";
import {
  Pressable,
  type GestureResponderEvent,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export type PressableScaleProps = Omit<PressableProps, "style"> & {
  /** Scale while pressed. */
  scaleTo?: number;
  /** Fire a light haptic on press-in. */
  haptics?: boolean;
  style?: StyleProp<ViewStyle>;
  className?: string;
};

/** Pressable that springs down slightly while pressed, with an optional haptic tick. */
export function PressableScale({
  scaleTo = 0.97,
  haptics = true,
  style,
  onPressIn,
  onPressOut,
  ...props
}: PressableScaleProps) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  const timing = { duration: 120, easing: Easing.out(Easing.quad) };

  return (
    <AnimatedPressable
      {...props}
      style={[animatedStyle, style]}
      onPressIn={(e: GestureResponderEvent) => {
        scale.value = withTiming(scaleTo, timing);
        if (haptics && !props.disabled) haptic.press();
        onPressIn?.(e);
      }}
      onPressOut={(e: GestureResponderEvent) => {
        scale.value = withTiming(1, timing);
        onPressOut?.(e);
      }}
    />
  );
}
