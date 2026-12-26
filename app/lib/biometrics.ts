import * as LocalAuthentication from "expo-local-authentication";
import * as SecureStore from "expo-secure-store";

const PIN_KEY = "pp.biometric-pin";

export type BiometricInfo = {
  available: boolean;
  label: string;
  kind: "face" | "fingerprint" | "other";
};

export async function getBiometricInfo(): Promise<BiometricInfo> {
  const [hasHardware, isEnrolled, types] = await Promise.all([
    LocalAuthentication.hasHardwareAsync(),
    LocalAuthentication.isEnrolledAsync(),
    LocalAuthentication.supportedAuthenticationTypesAsync(),
  ]);
  const face = types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION);
  const finger = types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT);
  const label = face && !finger ? "Face unlock" : finger ? "Fingerprint" : "Biometrics";
  return {
    available: hasHardware && isEnrolled,
    label,
    kind: face ? "face" : finger ? "fingerprint" : "other",
  };
}

export async function authenticate(promptMessage: string) {
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage,
    cancelLabel: "Cancel",
    disableDeviceFallback: true,
  });
  return result.success;
}

/** Stores the transaction PIN behind the device's biometric lock. */
export async function savePinForBiometrics(pin: string) {
  await SecureStore.setItemAsync(PIN_KEY, pin, {
    requireAuthentication: true,
    authenticationPrompt: "Confirm to enable biometric payments",
    keychainAccessible: SecureStore.WHEN_PASSCODE_SET_THIS_DEVICE_ONLY,
  });
}

/** Reads the PIN back (prompts for biometrics). Null if cancelled or not stored. */
export async function getPinWithBiometrics(prompt: string) {
  try {
    return await SecureStore.getItemAsync(PIN_KEY, {
      requireAuthentication: true,
      authenticationPrompt: prompt,
      keychainAccessible: SecureStore.WHEN_PASSCODE_SET_THIS_DEVICE_ONLY,
    });
  } catch {
    return null;
  }
}

export async function clearBiometricPin() {
  await SecureStore.deleteItemAsync(PIN_KEY).catch(() => {});
}
