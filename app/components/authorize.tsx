import { Keypad, PinDots, usePinInput } from "@/components/keypad";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { getBiometricInfo, getPinWithBiometrics } from "@/lib/biometrics";
import { errorMessage, RpcError } from "@/lib/errors";
import { haptic } from "@/lib/haptics";
import { isOnline } from "@/lib/network";
import { usePrefs } from "@/lib/store";
import { router } from "expo-router";
import { XIcon } from "lucide-react-native";
import * as React from "react";
import { ActivityIndicator, Modal, Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { toast } from "sonner-native";

export type AuthorizeRequest<T = unknown> = {
  title: string;
  subtitle?: string;
  /** Which biometric preference applies: payments (default) or sensitive account changes. */
  purpose?: "payment" | "sensitive";
  /** Performs the PIN-protected action. Throw an RpcError with code INVALID_PIN/PIN_LOCKED to re-prompt. */
  run: (pin: string) => Promise<T>;
};

type PendingRequest = AuthorizeRequest<any> & {
  resolve: (value: unknown) => void;
};

/**
 * Asks for the transaction PIN (or biometrics) and runs the request with it.
 * Resolves with `run`'s result, or `null` if cancelled/offline. Rejects if `run` fails with
 * anything other than a wrong/locked PIN.
 */
type Authorize = <T>(request: AuthorizeRequest<T>) => Promise<T | null>;

const AuthorizeContext = React.createContext<Authorize | null>(null);

type BiometricInfo = Awaited<ReturnType<typeof getBiometricInfo>>;

function PinSheet({
  request,
  onDone,
}: {
  request: PendingRequest;
  onDone: (result: unknown) => void;
}) {
  const prefs = usePrefs();
  const [busy, setBusy] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [bio, setBio] = React.useState<BiometricInfo | null>(null);
  const bioEnabled =
    request.purpose === "sensitive" ? prefs.biometricSensitive : prefs.biometricPayments;

  const submit = async (pin: string) => {
    setBusy(true);
    setMessage(null);
    try {
      const result = await request.run(pin);
      haptic.success();
      onDone(result);
    } catch (e) {
      const code = e instanceof RpcError ? e.code : "";
      if (code !== "INVALID_PIN" && code !== "PIN_LOCKED") {
        // Not a PIN problem: hand the error back to the caller.
        haptic.error();
        onDone(Promise.reject(e));
      } else {
        input.fail();
        const left =
          e instanceof RpcError
            ? (e.details as { attempts_left?: number } | undefined)?.attempts_left
            : undefined;
        setMessage(
          code === "INVALID_PIN" && left
            ? `Incorrect PIN. ${left} ${left === 1 ? "attempt" : "attempts"} left.`
            : errorMessage(code),
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const input = usePinInput(4, submit);

  const tryBiometric = React.useCallback(async () => {
    const pin = await getPinWithBiometrics(request.title);
    if (pin) submit(pin);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request]);

  React.useEffect(() => {
    getBiometricInfo().then((info) => {
      setBio(info);
      if (info.available && bioEnabled) tryBiometric();
    });
  }, [bioEnabled, tryBiometric]);

  return (
    <Modal
      animationType="slide"
      presentationStyle="pageSheet"
      visible
      onRequestClose={() => onDone(null)}
    >
      <SafeAreaView edges={["bottom"]} className="flex-1 bg-background">
        <View className="flex-row justify-end px-4 pt-4">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cancel"
            hitSlop={12}
            onPress={() => onDone(null)}
            className="size-10 items-center justify-center rounded-full bg-secondary"
          >
            <Icon as={XIcon} size={20} />
          </Pressable>
        </View>
        <View className="flex-1 justify-between pb-4">
          <View className="gap-8 px-6 pt-4">
            <View className="gap-2">
              <Text className="text-[26px] font-bold tracking-tight">{request.title}</Text>
              <Text className="text-base text-muted-foreground">
                {request.subtitle ?? "Enter your 4-digit transaction PIN"}
              </Text>
            </View>
            <View className="h-16 items-center justify-center gap-4">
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
          <View className="gap-4">
            <Keypad
              disabled={busy}
              onKey={input.onKey}
              onDelete={input.onDelete}
              leftKey={
                bio?.available && bioEnabled
                  ? { kind: "biometric", face: bio.kind === "face", onPress: tryBiometric }
                  : null
              }
            />
            <Pressable
              accessibilityRole="link"
              onPress={() => {
                onDone(null);
                router.push("/settings/forgot-pin");
              }}
              className="self-center p-2"
            >
              <Text className="text-[15px] font-medium text-link">Forgot PIN?</Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

/** Returns `authorize(request)`; must be used under <AuthorizeProvider>. */
export function useAuthorize() {
  const ctx = React.useContext(AuthorizeContext);
  if (!ctx) throw new Error("useAuthorize must be used inside <AuthorizeProvider>");
  return ctx;
}

/** Hosts the PIN sheet for the whole app. */
export function AuthorizeProvider({ children }: { children: React.ReactNode }) {
  const [request, setRequest] = React.useState<PendingRequest | null>(null);

  const authorize = React.useCallback<Authorize>(<T,>(req: AuthorizeRequest<T>) => {
    if (!isOnline()) {
      toast.error("You're offline. Connect to the internet and try again.");
      return Promise.resolve(null);
    }
    return new Promise<T | null>((resolve) =>
      setRequest({ ...req, resolve: resolve as (value: unknown) => void }),
    );
  }, []);

  return (
    <AuthorizeContext.Provider value={authorize}>
      {children}
      {request ? (
        <PinSheet
          request={request}
          onDone={(result) => {
            request.resolve(result);
            setRequest(null);
          }}
        />
      ) : null}
    </AuthorizeContext.Provider>
  );
}
