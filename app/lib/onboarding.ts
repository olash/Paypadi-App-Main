import type { Session } from "@supabase/supabase-js";

import { usePrefs } from "@/lib/store";
import type { Driver, Profile } from "@/lib/types";

export type OnboardingStep =
  | "create-password"
  | "details"
  | "create-pin"
  | "biometrics"
  | "driver-cab"
  | "driver-bank"
  | "done";

/** Works out which onboarding screen the signed-in user still has to complete. */
export function useOnboardingStep(
  session: Session | null | undefined,
  profile: Profile | null | undefined,
  driver: Driver | null | undefined,
): OnboardingStep {
  const biometricsPrompted = usePrefs((s) => s.biometricsPrompted);

  if (!session) return "done";
  if (!session.user.user_metadata?.password_set) return "create-password";
  if (!profile) return "details";
  if (!profile.has_pin) return "create-pin";
  if (!biometricsPrompted) return "biometrics";
  if (profile.role === "driver") {
    if (!driver) return "driver-cab";
    if (!driver.has_payout_account && !profile.settings?.bank_step_skipped) return "driver-bank";
  }
  return "done";
}
