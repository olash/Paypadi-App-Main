import { ActionButton } from "@/components/action-button";
import { CopyRow } from "@/components/copy-row";
import { Field } from "@/components/field";
import { Row, Section } from "@/components/list";
import { Screen } from "@/components/screen";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { formatPhone } from "@/lib/format";
import { keys, useDriver, useProfile } from "@/lib/queries";
import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { SmartphoneIcon } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";
import { toast } from "sonner-native";

export default function ProfileSettings() {
  const queryClient = useQueryClient();
  // The bytecode reads profile fields without a null check: this screen is only reachable
  // once the profile has loaded.
  const profile = useProfile().data!;
  const { data: driver } = useDriver(profile.role === "driver");
  const [name, setName] = React.useState<string>(profile.full_name);
  const [email, setEmail] = React.useState<string>(profile.email ?? "");
  const [saving, setSaving] = React.useState(false);

  const dirty = name.trim() !== profile.full_name || email.trim() !== (profile.email ?? "");

  async function save() {
    setSaving(true);
    try {
      await api.updateProfile(name, email);
      await queryClient.invalidateQueries({ queryKey: keys.profile });
      toast.success("Profile updated");
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen
      title="Profile"
      footer={dirty ? <ActionButton label="Save changes" loading={saving} onPress={save} /> : null}
    >
      <Section
        title="Your account numbers"
        footer="People can pay you with your phone number. Drivers can also be paid with their cab number."
      >
        <CopyRow
          label="Account number (phone)"
          value={formatPhone(profile.phone)}
          copyValue={"0" + profile.phone.replace(/^\+234/, "")}
        />
        {driver ? <CopyRow label="Cab number" value={driver.cab_number} /> : null}
      </Section>
      <View className="mb-6 gap-5">
        <Field
          label="Full name"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          textContentType="name"
        />
        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          textContentType="emailAddress"
        />
      </View>
      <Section>
        <Row
          icon={SmartphoneIcon}
          label="Change phone number"
          sublabel="Your account number changes too"
          onPress={() => router.push("/settings/change-phone")}
        />
      </Section>
    </Screen>
  );
}
