import { router } from "expo-router";
import { FingerprintIcon, ScanFaceIcon } from "lucide-react-native";
import { useEffect, useState } from "react";
import { View } from "react-native";

import { ActionButton } from "@/components/action-button";
import { Screen } from "@/components/screen";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { getBiometricInfo } from "@/lib/biometrics";
import { usePrefs, useSession } from "@/lib/store";
import { useEnableBiometrics } from "@/lib/use-enable-biometrics";

type BiometricInfo = Awaited<ReturnType<typeof getBiometricInfo>>;

export default function BiometricsOptIn() {
  const [info, setInfo] = useState<BiometricInfo | null>(null);
  const [busy, setBusy] = useState(false);
  const enable = useEnableBiometrics();

  const finish = () => {
    usePrefs.getState().set({ biometricsPrompted: true });
    useSession.getState().set({ pendingPin: null });
    router.replace("/start");
  };

  useEffect(() => {
    getBiometricInfo().then((i) => {
      if (!i.available) finish();
      else setInfo(i);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!info) return null;

  return (
    <Screen
      footer={
        <>
          <ActionButton
            label={`Enable ${info.label}`}
            loading={busy}
            onPress={async () => {
              setBusy(true);
              await enable();
              setBusy(false);
              finish();
            }}
          />
          <ActionButton label="Not now" variant="ghost" onPress={finish} />
        </>
      }
    >
      <View className="flex-1 items-center gap-6 pt-16">
        <View className="size-28 items-center justify-center rounded-[36px] bg-accent">
          <Icon
            as={info.kind === "face" ? ScanFaceIcon : FingerprintIcon}
            size={56}
            className="text-accent-foreground"
          />
        </View>
        <View className="gap-3">
          <Text className="text-center text-[28px] font-bold tracking-tight">
            Use {info.label}?
          </Text>
          <Text className="text-center text-base leading-6 text-muted-foreground">
            Unlock Paypadi and approve payments with {info.label} instead of typing your password
            and PIN. You can change this anytime in Settings.
          </Text>
        </View>
      </View>
    </Screen>
  );
}
