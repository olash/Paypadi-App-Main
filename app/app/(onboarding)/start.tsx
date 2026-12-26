import { Redirect } from "expo-router";

import { useOnboardingStep } from "@/lib/onboarding";
import { useAuthSession, useDriver, useProfile } from "@/lib/queries";

/**
 * Invisible router screen: works out which onboarding step the user is on and redirects to it.
 */
export default function OnboardingStart() {
  const session = useAuthSession();
  const profile = useProfile(!!session);
  const driver = useDriver(!!session && profile.data?.role === "driver");
  const step = useOnboardingStep(session ?? null, profile.data, driver.data);

  if (session !== undefined && !profile.isLoading && !driver.isLoading && step !== "done") {
    return <Redirect href={`/${step}`} />;
  }
  return null;
}
