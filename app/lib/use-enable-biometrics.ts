import { useAuthorize } from "@/components/authorize";
import { api } from "@/lib/api";
import { clearBiometricPin, getBiometricInfo, savePinForBiometrics } from "@/lib/biometrics";
import { usePrefs, useSession } from "@/lib/store";

/**
 * Returns an async function that turns on biometric unlock + payments. It needs the transaction
 * PIN to store behind the biometric lock: it uses the PIN just chosen during onboarding if there is
 * one, otherwise asks for it. Resolves to true when biometrics were enabled.
 */
export function useEnableBiometrics() {
  const authorize = useAuthorize();

  return async () => {
    const info = await getBiometricInfo();
    if (!info.available) return false;

    let pin = useSession.getState().pendingPin;
    if (!pin) {
      pin = await authorize({
        title: `Enable ${info.label}`,
        subtitle: "Enter your transaction PIN to confirm",
        run: async (p: string) => {
          await api.verifyPin(p);
          return p;
        },
      });
      if (!pin) return false;
    }

    try {
      await savePinForBiometrics(pin);
    } catch {
      return false;
    }

    useSession.getState().set({ pendingPin: null });
    usePrefs.getState().set({
      biometricUnlock: true,
      biometricPayments: true,
      biometricSensitive: true,
      biometricsPrompted: true,
    });
    return true;
  };
}

/** After a PIN change, re-store the new PIN for biometrics (or turn biometric auth off on failure). */
export async function updateBiometricPin(pin: string) {
  const prefs = usePrefs.getState();
  if (!prefs.biometricPayments && !prefs.biometricSensitive && !prefs.biometricUnlock) return;
  try {
    await savePinForBiometrics(pin);
  } catch {
    await clearBiometricPin();
    prefs.set({ biometricPayments: false, biometricSensitive: false });
  }
}
