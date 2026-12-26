import { toast } from "sonner-native";

import { ConfirmPasswordStep } from "@/components/password-steps";
import { setPassword } from "@/lib/auth";
import { useSession } from "@/lib/store";

export default function ConfirmNewPassword() {
  return (
    <ConfirmPasswordStep
      title="Confirm new password"
      onConfirmed={async (password: string) => {
        await setPassword(password);
        toast.success("Password updated");
        // Clearing the OTP purpose lets the root layout route back into the app.
        useSession.getState().set({ otpPurpose: null });
      }}
    />
  );
}
