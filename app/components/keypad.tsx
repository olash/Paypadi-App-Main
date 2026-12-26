import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { DeleteIcon, FingerprintIcon, ScanFaceIcon } from "lucide-react-native";
import * as React from "react";
import { Pressable, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

const ROWS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
];

function Key({
  children,
  onPress,
  label,
  disabled,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled || !onPress}
      onPressIn={() => onPress && haptic.tap()}
      onPress={onPress}
      className="h-[68px] flex-1 items-center justify-center rounded-full active:bg-secondary"
    >
      {children}
    </Pressable>
  );
}

/** Optional key in the bottom-left slot of the keypad. */
export type KeypadLeftKey =
  | { kind: "biometric"; face?: boolean; onPress: () => void }
  | { kind: "text"; label: string; onPress: () => void };

export type KeypadProps = {
  onKey: (digit: string) => void;
  onDelete: () => void;
  leftKey?: KeypadLeftKey | null;
  disabled?: boolean;
};

/** 3x4 numeric keypad with delete and an optional left key (biometrics or "00"). */
export function Keypad({ onKey, onDelete, leftKey, disabled }: KeypadProps) {
  return (
    <View className="gap-2 px-6">
      {ROWS.map((row) => (
        <View key={row[0]} className="flex-row gap-6">
          {row.map((d) => (
            <Key key={d} label={d} onPress={() => onKey(d)} disabled={disabled}>
              <Text className="text-[28px] font-medium">{d}</Text>
            </Key>
          ))}
        </View>
      ))}
      <View className="flex-row gap-6">
        {leftKey?.kind === "biometric" ? (
          <Key
            label={leftKey.face ? "Use Face ID" : "Use fingerprint"}
            onPress={leftKey.onPress}
            disabled={disabled}
          >
            <Icon
              as={leftKey.face ? ScanFaceIcon : FingerprintIcon}
              size={28}
              className="text-link"
            />
          </Key>
        ) : leftKey?.kind === "text" ? (
          <Key label={leftKey.label} onPress={leftKey.onPress} disabled={disabled}>
            <Text className="text-[22px] font-medium">{leftKey.label}</Text>
          </Key>
        ) : (
          <View className="flex-1" />
        )}
        <Key label="0" onPress={() => onKey("0")} disabled={disabled}>
          <Text className="text-[28px] font-medium">0</Text>
        </Key>
        <Key label="Delete" onPress={onDelete} disabled={disabled}>
          <Icon as={DeleteIcon} size={26} />
        </Key>
      </View>
    </View>
  );
}

/** Row of PIN dots; shakes whenever `errorKey` changes to a truthy value. */
export function PinDots({
  length,
  filled,
  errorKey,
}: {
  length: number;
  filled: number;
  errorKey?: number;
}) {
  const x = useSharedValue(0);

  React.useEffect(() => {
    if (!errorKey) return;
    x.value = withSequence(
      withTiming(-10, { duration: 50 }),
      withTiming(10, { duration: 50 }),
      withTiming(-8, { duration: 50 }),
      withTiming(8, { duration: 50 }),
      withSpring(0),
    );
  }, [errorKey, x]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }],
  }));

  return (
    <Animated.View
      style={style}
      className="flex-row justify-center gap-5"
      accessibilityLabel={`${filled} of ${length} digits entered`}
    >
      {Array.from({ length }, (_, i) => (
        <View
          key={i}
          className={cn(
            "size-4 rounded-full",
            i < filled ? "bg-foreground" : "border-2 border-muted-foreground",
          )}
        />
      ))}
    </Animated.View>
  );
}

/**
 * State for a fixed-length PIN entry. Calls `onComplete` shortly after the last digit is entered.
 * `fail()` buzzes, shakes the dots (via `errorKey`) and clears the PIN.
 */
export function usePinInput(length: number, onComplete: (pin: string) => void | Promise<void>) {
  const [pin, setPin] = React.useState("");
  const [errorKey, setErrorKey] = React.useState(0);
  const onCompleteRef = React.useRef(onComplete);
  onCompleteRef.current = onComplete;

  React.useEffect(() => {
    if (pin.length === length) {
      const t = setTimeout(() => onCompleteRef.current(pin), 120);
      return () => clearTimeout(t);
    }
  }, [pin, length]);

  return {
    pin,
    setPin,
    onKey: (k: string) => setPin((p) => (p.length >= length ? p : p + k)),
    onDelete: () => setPin((p) => p.slice(0, -1)),
    fail: () => {
      haptic.error();
      setErrorKey((k) => k + 1);
      setPin("");
    },
    errorKey,
  };
}
