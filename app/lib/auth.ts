import AsyncStorage from "@react-native-async-storage/async-storage";

import { clearBiometricPin } from "@/lib/biometrics";
import { usePrefs, useSession } from "@/lib/store";
import { supabase } from "@/lib/supabase";

/** Sends an SMS one-time code to `phone` (E.164). */
export async function sendOtp(phone: string, shouldCreateUser: boolean) {
  const { error } = await supabase.auth.signInWithOtp({ phone, options: { shouldCreateUser } });
  if (error) throw error;
}

export async function verifyOtp(phone: string, token: string) {
  const { error } = await supabase.auth.verifyOtp({ phone, token, type: "sms" });
  if (error) throw error;
}

/** Sets (or changes) the account password and marks it as set in the user metadata. */
export async function setPassword(password: string) {
  const { error } = await supabase.auth.updateUser({ password, data: { password_set: true } });
  if (error) throw error;
}

/** Signs out and wipes everything tied to the account on this device. */
export async function signOut() {
  await clearBiometricPin();
  usePrefs.getState().set({
    biometricPayments: false,
    biometricSensitive: false,
    biometricUnlock: false,
    biometricsPrompted: false,
  });
  useSession.getState().set({ unlocked: false });
  await AsyncStorage.removeItem("paypadi-offline-cache").catch(() => {});
  await supabase.auth.signOut();
}
