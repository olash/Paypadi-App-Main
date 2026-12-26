import { ActionButton } from "@/components/action-button";
import { Field } from "@/components/field";
import { Screen } from "@/components/screen";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { isCabNumber, normalizeCab } from "@/lib/format";
import { keys, useDriver } from "@/lib/queries";
import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import * as React from "react";
import { View } from "react-native";
import { toast } from "sonner-native";

export default function CabDetails() {
  const qc = useQueryClient();
  // The bytecode reads driver fields without a null check: this screen is only reachable
  // once the driver profile has loaded.
  const driver = useDriver().data!;
  const [cab, setCab] = React.useState<string>(driver.cab_number);
  const [vehicle, setVehicle] = React.useState<string>(driver.vehicle ?? "");
  const [plate, setPlate] = React.useState<string>(driver.plate_number ?? "");
  const [busy, setBusy] = React.useState(false);

  const cabChanged = normalizeCab(cab) !== driver.cab_number;

  async function save() {
    setBusy(true);
    try {
      await api.saveDriverProfile(cab, vehicle, plate);
      await qc.invalidateQueries({ queryKey: keys.driver });
      toast.success(cabChanged ? "Saved. Your new cab number will be reviewed." : "Saved");
      router.back();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen
      title="Cab details"
      footer={
        <ActionButton label="Save" loading={busy} disabled={!isCabNumber(cab)} onPress={save} />
      }
    >
      <View className="gap-5">
        <Field
          label="Cab number"
          autoCapitalize="characters"
          autoCorrect={false}
          value={cab}
          onChangeText={(t) => setCab(t.toUpperCase())}
          hint={
            cabChanged
              ? "Changing your cab number pauses withdrawals until it is re-approved."
              : "Commuters can pay you with this number."
          }
        />
        <Field label="Vehicle" autoCorrect={false} value={vehicle} onChangeText={setVehicle} />
        <Field
          label="Plate number"
          autoCapitalize="characters"
          autoCorrect={false}
          value={plate}
          onChangeText={(t) => setPlate(t.toUpperCase())}
        />
      </View>
    </Screen>
  );
}
