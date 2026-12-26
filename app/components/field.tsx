import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Text } from "@/components/ui/text";
import { passwordRules } from "@/lib/format";
import { cn } from "@/lib/utils";
import { CheckIcon, CircleIcon, EyeIcon, EyeOffIcon } from "lucide-react-native";
import * as React from "react";
import { Pressable, View, type TextInput, type TextInputProps } from "react-native";
import Svg, { Rect } from "react-native-svg";

/** Leading regional-indicator flag emoji (e.g. "🇳🇬"). */
const FLAG_EMOJI = /^(?:\uD83C[\uDDE6-\uDDFF]){2}/;

/** Drawn flag, since flag emoji don't render on every Android device. */
function NigeriaFlag() {
  return (
    <Svg
      width={24}
      height={16}
      viewBox="0 0 3 2"
      style={{ marginRight: 8, borderRadius: 3, overflow: "hidden" }}
      accessibilityLabel="Nigeria"
    >
      <Rect width={3} height={2} fill="#ffffff" />
      <Rect width={1} height={2} fill="#008751" />
      <Rect x={2} width={1} height={2} fill="#008751" />
    </Svg>
  );
}

export type FieldProps = TextInputProps & {
  label: string;
  error?: string | null;
  hint?: React.ReactNode;
  /** Text shown before the input, e.g. "🇳🇬 +234". A leading flag emoji is drawn as a flag. */
  prefix?: string;
  /** Element rendered at the right edge of the input (e.g. a button or spinner). */
  right?: React.ReactNode;
  className?: string;
};

const Field = React.forwardRef<TextInput, FieldProps>(function Field(
  { label, error, hint, prefix, right, className, ...props },
  ref,
) {
  const id = React.useId();
  const flag = prefix?.match(FLAG_EMOJI)?.[0];
  const prefixText = flag ? prefix!.slice(flag.length).trim() : prefix;

  return (
    <View className="gap-2">
      <Label nativeID={id} className="text-sm font-medium text-muted-foreground">
        {label}
      </Label>
      <View
        className={cn(
          "h-14 flex-row items-center rounded-2xl border bg-card px-4",
          error ? "border-destructive" : "border-input",
        )}
      >
        {flag ? <NigeriaFlag /> : null}
        {prefixText ? (
          <Text className="mr-2 text-[17px] text-muted-foreground">{prefixText}</Text>
        ) : null}
        <Input
          ref={ref}
          aria-labelledby={id}
          className={cn(
            "h-full flex-1 border-0 bg-transparent px-0 text-[17px] shadow-none dark:bg-transparent",
            className,
          )}
          placeholderClassName="text-muted-foreground"
          {...props}
        />
        {right}
      </View>
      {error ? (
        <Text accessibilityLiveRegion="polite" className="text-sm text-destructive">
          {error}
        </Text>
      ) : hint ? (
        <Text className="text-sm text-muted-foreground">{hint}</Text>
      ) : null}
    </View>
  );
});

export type PasswordFieldProps = Omit<FieldProps, "secureTextEntry" | "right"> & {
  /** Show the live password-rule checklist under the field. */
  showRules?: boolean;
};

/** Field with a show/hide toggle and optional password rules checklist. */
const PasswordField = React.forwardRef<TextInput, PasswordFieldProps>(function PasswordField(
  { showRules, value, ...props },
  ref,
) {
  const [visible, setVisible] = React.useState(false);

  return (
    <View className="gap-3">
      <Field
        ref={ref}
        value={value}
        secureTextEntry={!visible}
        autoCapitalize="none"
        autoCorrect={false}
        right={
          <Pressable
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={visible ? "Hide password" : "Show password"}
            onPress={() => setVisible((v) => !v)}
          >
            <Icon as={visible ? EyeOffIcon : EyeIcon} size={20} className="text-muted-foreground" />
          </Pressable>
        }
        {...props}
      />
      {showRules ? (
        <View className="gap-1.5">
          {passwordRules(String(value ?? "")).map((rule) => (
            <View key={rule.label} className="flex-row items-center gap-2">
              <Icon
                as={rule.ok ? CheckIcon : CircleIcon}
                size={14}
                className={rule.ok ? "text-success" : "text-muted-foreground"}
              />
              <Text
                className={cn("text-sm", rule.ok ? "text-foreground" : "text-muted-foreground")}
              >
                {rule.label}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
});

export { Field, PasswordField };
