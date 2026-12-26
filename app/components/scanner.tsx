import { ActionButton } from "@/components/action-button";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { haptic } from "@/lib/haptics";
import { parseQr } from "@/lib/qr";
import type { PaymentRequest, ResolvedAccount } from "@/lib/types";
import { CameraView, useCameraPermissions } from "expo-camera";
import { router, useFocusEffect } from "expo-router";
import { CameraIcon, KeyboardIcon, XIcon } from "lucide-react-native";
import * as React from "react";
import { ActivityIndicator, Linking, Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { toast } from "sonner-native";

/** Who is being paid, passed to /send/amount as JSON in the `r` param. */
export type AmountTarget = Pick<ResolvedAccount, "user_id" | "name" | "role" | "cab_number"> &
  Partial<Pick<PaymentRequest, "request_id" | "amount" | "note">>;

/** Open the amount screen for a recipient (or a driver's payment request). */
export function goToAmount(target: AmountTarget, replace = false) {
  const go = replace ? router.replace : router.push;
  go({ pathname: "/send/amount", params: { r: JSON.stringify(target) } });
}

function CloseButton({ onPress, dark }: { onPress: () => void; dark: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Close"
      onPress={onPress}
      className={
        dark
          ? "size-10 items-center justify-center rounded-full bg-white/20"
          : "m-4 size-10 items-center justify-center self-end rounded-full bg-secondary"
      }
    >
      <Icon as={XIcon} size={20} className={dark ? "text-white" : "text-foreground"} />
    </Pressable>
  );
}

/**
 * Full-screen QR scanner for paying drivers/users. `initialData` (e.g. from a deep link) is
 * handled as if it had just been scanned.
 */
export function Scanner({ onClose, initialData }: { onClose?: () => void; initialData?: string }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [active, setActive] = React.useState(true);
  const [busy, setBusy] = React.useState(false);
  /** Prevents handling the same code several times while the camera keeps firing. */
  const lockRef = React.useRef(false);

  // Only keep the camera running while this screen is focused.
  useFocusEffect(
    React.useCallback(() => {
      lockRef.current = false;
      setActive(true);
      return () => setActive(false);
    }, []),
  );

  const onScan = async ({ data }: { data: string }) => {
    if (lockRef.current) return;
    const parsed = parseQr(data);
    if (!parsed) return;
    lockRef.current = true;
    haptic.success();
    setBusy(true);
    try {
      const target = (
        parsed.kind === "request"
          ? await api.getPaymentRequest(parsed.id)
          : await api.resolveAccount(parsed.id)
      ) as ResolvedAccount & Partial<PaymentRequest>;
      goToAmount(
        {
          user_id: target.user_id,
          name: target.name,
          role: target.role,
          cab_number: target.cab_number,
          request_id: target.request_id,
          amount: target.amount,
          note: target.note,
        },
        // TODO(recovery): the second argument decompiled as `!!<closure value>`; most likely
        // `!!onClose` (replace the modal scan screen, push from the Pay tab).
        !!onClose,
      );
    } catch (e) {
      toast.error(errorMessage(e));
      setTimeout(() => {
        lockRef.current = false;
      }, 1500);
    } finally {
      setBusy(false);
    }
  };

  React.useEffect(() => {
    if (initialData) onScan({ data: initialData });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialData]);

  if (!permission) return <View className="flex-1 bg-black" />;

  if (!permission.granted) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        {onClose ? <CloseButton onPress={onClose} dark={false} /> : null}
        <View className="flex-1 items-center justify-center gap-6 px-8">
          <View className="size-24 items-center justify-center rounded-[32px] bg-accent">
            <Icon as={CameraIcon} size={44} className="text-accent-foreground" />
          </View>
          <View className="gap-2">
            <Text className="text-center text-[24px] font-bold">Scan to pay</Text>
            <Text className="text-center text-base leading-6 text-muted-foreground">
              Paypadi uses your camera only to scan a driver's QR code. Nothing is recorded or
              stored.
            </Text>
          </View>
          <View className="w-full gap-3">
            {permission.canAskAgain ? (
              <ActionButton label="Allow camera" onPress={requestPermission} />
            ) : (
              <ActionButton label="Open Settings" onPress={() => Linking.openSettings()} />
            )}
            <ActionButton
              label="Enter cab or phone number"
              variant="ghost"
              onPress={() => router.push("/send")}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View className="flex-1 bg-black">
      {active ? (
        <CameraView
          style={{ flex: 1 }}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
          onBarcodeScanned={busy ? undefined : onScan}
        />
      ) : null}
      <SafeAreaView className="absolute inset-0 justify-between" pointerEvents="box-none">
        <View className="flex-row items-center justify-between px-5 pt-2">
          <Text className="text-[22px] font-bold text-white">Scan to pay</Text>
          {onClose ? <CloseButton onPress={onClose} dark /> : null}
        </View>
        <View className="items-center gap-5" pointerEvents="none">
          <View className="size-64 rounded-[36px] border-4 border-white/90" />
          {busy ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-[15px] text-white/90">Point at the driver's Paypadi QR code</Text>
          )}
        </View>
        <View className="px-5 pb-6">
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/send")}
            className="h-14 flex-row items-center justify-center gap-2 rounded-full bg-white/15 active:bg-white/25"
          >
            <Icon as={KeyboardIcon} size={20} className="text-white" />
            <Text className="text-[16px] font-semibold text-white">Enter cab or phone number</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}
