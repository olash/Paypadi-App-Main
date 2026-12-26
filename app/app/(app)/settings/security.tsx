import { Row, Section, SwitchRow } from "@/components/list";
import { Screen } from "@/components/screen";
import { Icon } from "@/components/ui/icon";
import { clearBiometricPin, getBiometricInfo } from "@/lib/biometrics";
import { usePrefs } from "@/lib/store";
import { supabase } from "@/lib/supabase";
import { useEnableBiometrics } from "@/lib/use-enable-biometrics";
import { router } from "expo-router";
import {
  CheckIcon,
  FingerprintIcon,
  KeyRoundIcon,
  LockIcon,
  MonitorSmartphoneIcon,
  ScanFaceIcon,
  ShieldQuestionIcon,
  SquareAsteriskIcon,
} from "lucide-react-native";
import * as React from "react";
import { Alert } from "react-native";
import { toast } from "sonner-native";

const AUTO_LOCK = [
  { value: 0, label: "Immediately" },
  { value: 60, label: "After 1 minute" },
  { value: 300, label: "After 5 minutes" },
];

type BiometricKey = "biometricUnlock" | "biometricPayments" | "biometricSensitive";
type BiometricInfo = Awaited<ReturnType<typeof getBiometricInfo>>;

export default function Security() {
  const prefs = usePrefs();
  const enableBiometrics = useEnableBiometrics();
  const [bio, setBio] = React.useState<BiometricInfo | null>(null);

  React.useEffect(() => {
    getBiometricInfo().then(setBio);
  }, []);

  const anyBiometrics =
    prefs.biometricUnlock || prefs.biometricPayments || prefs.biometricSensitive;

  async function toggle(key: BiometricKey, on: boolean) {
    // Turning on the first biometric option has to save the PIN behind biometrics first.
    if (on && !anyBiometrics) {
      const ok = await enableBiometrics();
      if (!ok) return;
      prefs.set({
        biometricUnlock: key === "biometricUnlock",
        biometricPayments: key === "biometricPayments",
        biometricSensitive: key === "biometricSensitive",
      });
      return;
    }
    const next = {
      biometricUnlock: prefs.biometricUnlock,
      biometricPayments: prefs.biometricPayments,
      biometricSensitive: prefs.biometricSensitive,
      [key]: on,
    };
    prefs.set(next);
    if (!next.biometricUnlock && !next.biometricPayments && !next.biometricSensitive) {
      await clearBiometricPin();
    }
  }

  const label = bio?.label ?? "Biometrics";
  const BiometricIcon = bio?.kind === "face" ? ScanFaceIcon : FingerprintIcon;

  function signOutEverywhere() {
    Alert.alert(
      "Sign out of all devices?",
      "Every phone signed in to your account, including this one, will need the password again.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Sign out all",
          style: "destructive",
          onPress: async () => {
            await supabase.auth.signOut({ scope: "global" });
            toast.success("Signed out of all devices");
          },
        },
      ],
    );
  }

  return (
    <Screen title="Security">
      <Section title="Sign-in & PIN">
        <Row
          icon={KeyRoundIcon}
          label="Change password"
          onPress={() => router.push("/settings/change-password")}
        />
        <Row
          icon={SquareAsteriskIcon}
          label="Change transaction PIN"
          onPress={() => router.push("/settings/change-pin")}
        />
        <Row
          icon={ShieldQuestionIcon}
          label="Forgot transaction PIN"
          onPress={() => router.push("/settings/forgot-pin")}
        />
      </Section>
      {bio?.available ? (
        <Section
          title={label}
          footer={`Your PIN is kept on this phone, protected by ${label}. If your ${label} changes, you'll be asked for your PIN again.`}
        >
          <SwitchRow
            icon={BiometricIcon}
            label="Unlock the app"
            value={prefs.biometricUnlock}
            onValueChange={(v: boolean) => toggle("biometricUnlock", v)}
          />
          <SwitchRow
            icon={BiometricIcon}
            label="Approve payments"
            value={prefs.biometricPayments}
            onValueChange={(v: boolean) => toggle("biometricPayments", v)}
          />
          <SwitchRow
            icon={BiometricIcon}
            label="Sensitive settings"
            sublabel="Limits, payout account"
            value={prefs.biometricSensitive}
            onValueChange={(v: boolean) => toggle("biometricSensitive", v)}
          />
        </Section>
      ) : (
        <Section footer="Set up Face ID or fingerprint in your phone's settings to use it with Paypadi.">
          <Row icon={FingerprintIcon} label="Face ID / fingerprint" value="Not set up" />
        </Section>
      )}
      <Section title="Auto-lock" footer="Lock Paypadi when you leave the app.">
        {AUTO_LOCK.map((option) => (
          <Row
            key={option.value}
            icon={option.value === prefs.autoLockSeconds ? LockIcon : undefined}
            label={option.label}
            chevron={false}
            onPress={() => prefs.set({ autoLockSeconds: option.value })}
            right={
              option.value === prefs.autoLockSeconds ? (
                <Icon as={CheckIcon} size={20} className="text-link" />
              ) : null
            }
          />
        ))}
      </Section>
      <Section title="Devices">
        <Row
          icon={MonitorSmartphoneIcon}
          label="Sign out of all devices"
          onPress={signOutEverywhere}
          destructive
        />
      </Section>
    </Screen>
  );
}
