import { router } from "expo-router";

import { CreatePasswordStep } from "@/components/password-steps";

export default function CreatePassword() {
  return (
    <CreatePasswordStep
      title="Create a password"
      subtitle="You'll use your phone number and this password to sign in."
      onNext={() => router.push("/confirm-password")}
    />
  );
}
