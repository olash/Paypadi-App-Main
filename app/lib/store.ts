import * as SecureStore from "expo-secure-store";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type ThemePref = "system" | "light" | "dark";

type PrefsData = {
  /** Unlock the app with biometrics instead of the PIN. */
  biometricUnlock: boolean;
  /** Authorize payments with biometrics. */
  biometricPayments: boolean;
  /** Authorize sensitive actions (limits, payout account…) with biometrics. */
  biometricSensitive: boolean;
  /** The user has already been offered biometrics during onboarding. */
  biometricsPrompted: boolean;
  /** Lock the app after it has been in the background this long. */
  autoLockSeconds: number;
  hideBalance: boolean;
  theme: ThemePref;
  /** Remembered for the "welcome back" sign-in screen. */
  lastPhone: string | null;
  lastUserId: string | null;
  lastFirstName: string | null;
};

type PrefsState = PrefsData & {
  set: (patch: Partial<PrefsData>) => void;
  reset: () => void;
};

const DEFAULT_PREFS: PrefsData = {
  biometricUnlock: false,
  biometricPayments: false,
  biometricSensitive: false,
  biometricsPrompted: false,
  autoLockSeconds: 60,
  hideBalance: false,
  theme: "system",
  lastPhone: null,
  lastUserId: null,
  lastFirstName: null,
};

/** Device preferences, persisted in SecureStore. */
export const usePrefs = create<PrefsState>()(
  persist(
    (set) => ({
      ...DEFAULT_PREFS,
      set: (patch) => set(patch),
      reset: () => set(DEFAULT_PREFS),
    }),
    {
      name: "pp.prefs",
      storage: createJSONStorage(() => ({
        getItem: (key) => SecureStore.getItemAsync(key),
        setItem: (key, value) => SecureStore.setItemAsync(key, value),
        removeItem: (key) => SecureStore.deleteItemAsync(key),
      })),
    },
  ),
);

export type OtpPurpose = "signup" | "reset-password";

type SessionData = {
  /** The app lock has been passed (PIN / biometrics) for this session. */
  unlocked: boolean;
  /** When the app went to the background (ms epoch), for auto-lock. */
  backgroundedAt: number | null;
  /** Phone number being verified during sign-up / password reset. */
  signupPhone: string | null;
  otpPurpose: OtpPurpose | null;
  /** PIN chosen during onboarding, kept in memory to enable biometrics without re-entry. */
  pendingPin: string | null;
  /** Password chosen in the create-password step, waiting for confirmation. */
  pendingPassword: string | null;
};

type SessionState = SessionData & {
  set: (patch: Partial<SessionData>) => void;
};

/** In-memory (non-persisted) session state. */
export const useSession = create<SessionState>()((set) => ({
  unlocked: false,
  backgroundedAt: null,
  signupPhone: null,
  otpPurpose: null,
  pendingPin: null,
  pendingPassword: null,
  set: (patch) => set(patch),
}));
