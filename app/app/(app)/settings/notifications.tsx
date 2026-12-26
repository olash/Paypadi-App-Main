import { Row, Section, SwitchRow } from "@/components/list";
import { Screen } from "@/components/screen";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { FEES } from "@/lib/fees";
import { formatNaira, formatPhone } from "@/lib/format";
import { keys, useDriver, useProfile } from "@/lib/queries";
import type { ProfileSettings } from "@/lib/types";
import { useQueryClient } from "@tanstack/react-query";
import * as Notifications from "expo-notifications";
import {
  ArrowDownLeftIcon,
  BellOffIcon,
  LandmarkIcon,
  MegaphoneIcon,
  MessageSquareTextIcon,
} from "lucide-react-native";
import * as React from "react";
import { Linking } from "react-native";
import { toast } from "sonner-native";

export default function NotificationSettings() {
  const queryClient = useQueryClient();
  // The bytecode reads profile fields without a null check: this screen is only reachable
  // once the profile has loaded.
  const profile = useProfile().data!;
  // Read without a null check in the bytecode (the profile row always carries settings).
  const settings = profile.settings!;
  const driver = useDriver(profile.role === "driver").data;
  const [permitted, setPermitted] = React.useState(true);

  React.useEffect(() => {
    Notifications.getPermissionsAsync().then((p) => setPermitted(p.granted));
  }, []);

  /** Optimistically patch the profile's settings, then persist (refetch on failure). */
  async function update(patch: Partial<ProfileSettings>) {
    queryClient.setQueryData(keys.profile, { ...profile, settings: { ...settings, ...patch } });
    await api
      .updateSettings(patch)
      .catch(() => queryClient.invalidateQueries({ queryKey: keys.profile }));
  }

  async function setSms(on: boolean) {
    if (!driver) return;
    queryClient.setQueryData(keys.driver, { ...driver, sms_alerts: on });
    try {
      await api.setSmsAlerts(on);
    } catch (e) {
      toast.error(errorMessage(e));
      queryClient.invalidateQueries({ queryKey: keys.driver });
    }
  }

  return (
    <Screen title="Notifications">
      {driver ? (
        <Section
          title="SMS alerts"
          footer={`A text to ${formatPhone(profile.phone)} for every fare, transfer and withdrawal, with your new balance. Works on any phone, no data needed. ${formatNaira(FEES.smsAlert, { decimals: false })} per SMS, taken from your wallet and shown on each receipt.`}
        >
          <SwitchRow
            icon={MessageSquareTextIcon}
            label="SMS for every transaction"
            sublabel={`${formatNaira(FEES.smsAlert, { decimals: false })} per alert`}
            value={driver.sms_alerts}
            onValueChange={setSms}
          />
        </Section>
      ) : null}
      {permitted ? null : (
        <Section footer="Notifications are turned off for Paypadi on this phone.">
          <Row
            icon={BellOffIcon}
            label="Turn on in phone settings"
            onPress={() => Linking.openSettings()}
          />
        </Section>
      )}
      <Section title="Tell me when">
        <SwitchRow
          icon={ArrowDownLeftIcon}
          label="I receive money"
          value={settings.notify_received !== false}
          onValueChange={(v: boolean) => update({ notify_received: v })}
        />
        {profile.role === "driver" ? (
          <SwitchRow
            icon={LandmarkIcon}
            label="Payouts are sent"
            value={settings.notify_payouts !== false}
            onValueChange={(v: boolean) => update({ notify_payouts: v })}
          />
        ) : null}
      </Section>
      <Section footer="Occasional news and offers. Never more than a few a month.">
        <SwitchRow
          icon={MegaphoneIcon}
          label="Promotions"
          value={settings.notify_promotions === true}
          onValueChange={(v: boolean) => update({ notify_promotions: v })}
        />
      </Section>
    </Screen>
  );
}
