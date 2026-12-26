import { router } from "expo-router";

import { CreatePinStep } from "@/components/pin-step";

export default function CreatePin() {
  return (
    <CreatePinStep
      title="Create your transaction PIN"
      subtitle="You'll use these 4 digits to approve every payment. Avoid 1234, repeats, or your birthday."
      onNext={() => router.push("/confirm-pin")}
    />
  );
}
