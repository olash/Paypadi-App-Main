import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";

import { ConfirmPinStep } from "@/components/pin-step";
import { api } from "@/lib/api";
import { keys } from "@/lib/queries";

export default function ConfirmPin() {
  const qc = useQueryClient();
  return (
    <ConfirmPinStep
      title="Confirm your PIN"
      onConfirmed={async (pin: string) => {
        await api.setPin(pin);
        await qc.invalidateQueries({ queryKey: keys.profile });
        router.replace("/start");
      }}
    />
  );
}
