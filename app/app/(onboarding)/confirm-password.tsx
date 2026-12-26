import { router } from "expo-router";

import { ConfirmPasswordStep } from "@/components/password-steps";
import { setPassword } from "@/lib/auth";

export default function ConfirmPassword() {
  return (
    <ConfirmPasswordStep
      title="Confirm your password"
      onConfirmed={async (password: string) => {
        await setPassword(password);
        router.replace("/start");
      }}
    />
  );
}
