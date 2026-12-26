import { useAuthorize } from "@/components/authorize";
import { ConfirmPinStep, CreatePinStep } from "@/components/pin-step";
import { api } from "@/lib/api";
import { useSession } from "@/lib/store";
import { updateBiometricPin } from "@/lib/use-enable-biometrics";
import { router } from "expo-router";
import * as React from "react";
import { toast } from "sonner-native";

export default function ChangePin() {
  const authorize = useAuthorize();
  const [currentPin, setCurrentPin] = React.useState<string | null>(null);
  const [step, setStep] = React.useState<"new" | "confirm">("new");

  React.useEffect(() => {
    authorize({
      title: "Enter current PIN",
      subtitle: "Confirm it’s you before choosing a new PIN",
      run: async (pin: string) => {
        await api.verifyPin(pin);
        return pin;
      },
    }).then((pin) => (pin ? setCurrentPin(pin) : router.back()));
  }, []);

  if (!currentPin) return null;

  if (step !== "new") {
    return (
      <ConfirmPinStep
        title="Confirm new PIN"
        onConfirmed={async (pin: string) => {
          await api.changePin(currentPin, pin);
          await updateBiometricPin(pin);
          useSession.getState().set({ pendingPin: null });
          toast.success("Transaction PIN changed");
          router.back();
        }}
      />
    );
  }

  return (
    <CreatePinStep
      title="New transaction PIN"
      subtitle="Choose 4 digits you haven't used before."
      onNext={() => setStep("confirm")}
    />
  );
}
