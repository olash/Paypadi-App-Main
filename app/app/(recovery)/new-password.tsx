import { router } from "expo-router";

import { CreatePasswordStep } from "@/components/password-steps";

export default function NewPassword() {
  return (
    <CreatePasswordStep
      title="Create a new password"
      subtitle="Use something you haven't used here before."
      onNext={() => router.push("/confirm-new-password")}
    />
  );
}
