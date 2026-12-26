import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { CheckCircle2Icon, MessageSquareTextIcon } from "lucide-react-native";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { toast } from "sonner-native";

import { ActionButton } from "@/components/action-button";
import { Field } from "@/components/field";
import { Screen } from "@/components/screen";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { FEES } from "@/lib/fees";
import { formatNaira, isCabNumber, normalizeCab } from "@/lib/format";
import { keys } from "@/lib/queries";

export default function DriverCab() {
  const qc = useQueryClient();
  const [cab, setCab] = useState("");
  const [vehicle, setVehicle] = useState("");
  const [plate, setPlate] = useState("");
  const [available, setAvailable] = useState<boolean | null>(null);
  const [checking, setChecking] = useState(false);
  const [saving, setSaving] = useState(false);
  const cabOk = isCabNumber(cab);

  // Debounced availability check for the cab number.
  useEffect(() => {
    setAvailable(null);
    if (!cabOk) return;
    setChecking(true);
    const t = setTimeout(() => {
      api
        .isCabAvailable(cab)
        .then(setAvailable)
        .catch(() => setAvailable(null))
        .finally(() => setChecking(false));
    }, 400);
    return () => clearTimeout(t);
  }, [cab, cabOk]);

  const save = async () => {
    setSaving(true);
    try {
      await api.saveDriverProfile(cab, vehicle, plate);
      await qc.invalidateQueries({ queryKey: keys.driver });
      router.replace("/start");
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      title="Your cab"
      subtitle="Commuters can pay you by typing your cab number or your phone number."
      footer={
        <ActionButton
          label="Continue"
          loading={saving}
          disabled={!cabOk || available !== true}
          onPress={save}
        />
      }
    >
      <View className="gap-5">
        <Field
          label="Cab number"
          placeholder="e.g. CAB-045"
          autoCapitalize="characters"
          autoCorrect={false}
          autoFocus
          maxLength={14}
          value={cab}
          onChangeText={(t) => setCab(t.toUpperCase())}
          hint={
            cabOk
              ? `Shown to commuters as ${normalizeCab(cab)}`
              : "3–12 letters and numbers, with at least one letter"
          }
          error={available === false ? "That cab number is already registered" : null}
          right={
            checking ? (
              <ActivityIndicator />
            ) : available ? (
              <Icon as={CheckCircle2Icon} size={20} className="text-success" />
            ) : null
          }
        />
        <Field
          label="Vehicle (optional)"
          placeholder="e.g. Toyota Hiace, white"
          autoCorrect={false}
          value={vehicle}
          onChangeText={setVehicle}
        />
        <Field
          label="Plate number (optional)"
          placeholder="e.g. LAG 123 XY"
          autoCapitalize="characters"
          autoCorrect={false}
          value={plate}
          onChangeText={(t) => setPlate(t.toUpperCase())}
        />
        <View className="flex-row gap-3 rounded-2xl bg-accent p-4">
          <Icon as={MessageSquareTextIcon} size={18} className="mt-0.5 text-accent-foreground" />
          <Text className="flex-1 text-[14px] leading-5 text-accent-foreground">
            SMS alerts are on: you'll get a text for every fare, transfer and withdrawal, even on a
            phone without data. {formatNaira(FEES.smsAlert, { decimals: false })} per SMS from your
            wallet. Turn it off anytime in Settings → Notifications.
          </Text>
        </View>
      </View>
    </Screen>
  );
}
