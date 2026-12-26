import { Keypad, PinDots, usePinInput } from "@/components/keypad";
import { Text } from "@/components/ui/text";
import { errorMessage } from "@/lib/errors";
import { isWeakPin } from "@/lib/format";
import { useSession } from "@/lib/store";
import * as React from "react";
import { ActivityIndicator, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type PinInput = ReturnType<typeof usePinInput>;

function PinLayout({
  title,
  subtitle,
  input,
  message,
  busy,
  onTyping,
}: {
  title: string;
  subtitle: string;
  input: PinInput;
  message: string | null;
  busy?: boolean;
  onTyping: () => void;
}) {
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-background">
      <View className="flex-1 justify-between pb-6">
        <View className="gap-10 px-5 pt-2">
          <View className="gap-2">
            <Text accessibilityRole="header" className="text-[28px] font-bold tracking-tight">
              {title}
            </Text>
            <Text className="text-base leading-6 text-muted-foreground">{subtitle}</Text>
          </View>
          <View className="h-20 items-center gap-4">
            {busy ? (
              <ActivityIndicator />
            ) : (
              <PinDots length={4} filled={input.pin.length} errorKey={input.errorKey} />
            )}
            {message ? (
              <Text
                accessibilityLiveRegion="assertive"
                className="text-center text-sm text-destructive"
              >
                {message}
              </Text>
            ) : null}
          </View>
        </View>
        <Keypad
          disabled={busy}
          onKey={(k) => {
            onTyping();
            input.onKey(k);
          }}
          onDelete={input.onDelete}
        />
      </View>
    </SafeAreaView>
  );
}

/** First of two PIN screens: picks a PIN, rejects weak ones and stashes it in the session store. */
export function CreatePinStep({
  title,
  subtitle,
  onNext,
}: {
  title: string;
  subtitle: string;
  onNext: () => void;
}) {
  const set = useSession((s) => s.set);
  const [message, setMessage] = React.useState<string | null>(null);

  const input = usePinInput(4, (pin) => {
    if (isWeakPin(pin)) {
      input.fail();
      setMessage(errorMessage("WEAK_PIN"));
      return;
    }
    set({ pendingPin: pin });
    input.setPin("");
    onNext();
  });

  return (
    <PinLayout
      title={title}
      subtitle={subtitle}
      input={input}
      message={message}
      onTyping={() => setMessage(null)}
    />
  );
}

/** Second PIN screen: must match the pending PIN, then runs `onConfirmed` (shows its error on failure). */
export function ConfirmPinStep({
  title,
  onConfirmed,
}: {
  title: string;
  onConfirmed: (pin: string) => Promise<unknown>;
}) {
  const pendingPin = useSession((s) => s.pendingPin);
  const [message, setMessage] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const input = usePinInput(4, async (pin) => {
    if (pin !== pendingPin) {
      input.fail();
      setMessage("PINs don't match. Try again.");
      return;
    }
    setBusy(true);
    try {
      await onConfirmed(pin);
    } catch (e) {
      input.fail();
      setMessage(errorMessage(e));
    } finally {
      setBusy(false);
    }
  });

  return (
    <PinLayout
      title={title}
      subtitle="Enter the same 4 digits again."
      input={input}
      message={message}
      busy={busy}
      onTyping={() => setMessage(null)}
    />
  );
}
