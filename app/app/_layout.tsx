import "../global.css";
import "@/lib/network";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { PortalHost } from "@rn-primitives/portal";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import { QueryClient } from "@tanstack/react-query";
import {
  PersistQueryClientProvider,
  type PersistQueryClientProviderProps,
} from "@tanstack/react-query-persist-client";
import * as Application from "expo-application";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { ThemeProvider } from "expo-router/react-navigation";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useColorScheme } from "nativewind";
import { useEffect, useRef } from "react";
import { AppState } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Toaster } from "sonner-native";

import { AuthorizeProvider } from "@/components/authorize";
import { useOnboardingStep } from "@/lib/onboarding";
import { useAuthSession, useDriver, useProfile } from "@/lib/queries";
import { usePrefs, useSession } from "@/lib/store";
import { NAV_THEME } from "@/lib/theme";

export { ErrorBoundary } from "expo-router";

SplashScreen.preventAutoHideAsync();

const WEEK = 1000 * 60 * 60 * 24 * 7;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1, gcTime: WEEK },
  },
});

// Only these query roots are persisted to disk for offline viewing.
const PERSISTED_ROOTS = new Set([
  "profile",
  "driver",
  "wallet",
  "virtual-account",
  "transactions",
  "transaction",
  "receipt",
  "beneficiaries",
  "payouts",
  "referrals",
]);

const persistOptions: PersistQueryClientProviderProps["persistOptions"] = {
  persister: createAsyncStoragePersister({
    storage: AsyncStorage,
    key: "paypadi-offline-cache",
    throttleTime: 2000,
  }),
  maxAge: WEEK,
  // A new app version invalidates the persisted cache.
  buster: Application.nativeApplicationVersion ?? "1",
  dehydrateOptions: {
    shouldDehydrateQuery: (query) =>
      query.state.status === "success" && PERSISTED_ROOTS.has(String(query.queryKey[0])),
  },
};

const FONTS = {
  "Archivo-Regular": require("../assets/fonts/Archivo-Regular.ttf"),
  "Archivo-Medium": require("../assets/fonts/Archivo-Medium.ttf"),
  "Archivo-SemiBold": require("../assets/fonts/Archivo-SemiBold.ttf"),
  "Archivo-Bold": require("../assets/fonts/Archivo-Bold.ttf"),
  "ArchivoExpanded-ExtraBold": require("../assets/fonts/ArchivoExpanded-ExtraBold.ttf"),
};

export default function RootLayout() {
  const [loaded, error] = useFonts(FONTS);
  if (!loaded && !error) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>
        <ThemedApp />
      </PersistQueryClientProvider>
    </GestureHandlerRootView>
  );
}

function ThemedApp() {
  const { colorScheme, setColorScheme } = useColorScheme();
  const theme = usePrefs((s) => s.theme);

  useEffect(() => {
    setColorScheme(theme);
  }, [theme, setColorScheme]);

  const scheme = colorScheme ?? "light";

  return (
    <ThemeProvider value={NAV_THEME[scheme]}>
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      <AuthorizeProvider>
        <Gate />
      </AuthorizeProvider>
      <Toaster
        position="top-center"
        theme={scheme}
        richColors
        toastOptions={{
          titleStyle: { fontFamily: "Archivo-SemiBold" },
          descriptionStyle: { fontFamily: "Archivo-Regular" },
        }}
      />
      <PortalHost />
    </ThemeProvider>
  );
}

function Gate() {
  const session = useAuthSession();
  const authed = !!session;
  const { unlocked, otpPurpose, set } = useSession();
  const profile = useProfile(authed);
  const driver = useDriver(authed && profile.data?.role === "driver");
  const step = useOnboardingStep(session ?? null, profile.data, driver.data);

  // Auto-lock: remember when the app went to the background and lock on return if it's been too long.
  useEffect(() => {
    if (!authed) return;
    const sub = AppState.addEventListener("change", (state) => {
      const s = useSession.getState();
      if (state === "background") {
        s.set({ backgroundedAt: Date.now() });
      } else if (state === "active" && s.backgroundedAt) {
        if (
          (Date.now() - s.backgroundedAt) / 1000 >= usePrefs.getState().autoLockSeconds &&
          s.otpPurpose !== "reset-password"
        ) {
          s.set({ unlocked: false });
        }
        s.set({ backgroundedAt: null });
      }
    });
    return () => sub.remove();
  }, [authed]);

  // Signed out: drop all cached data and transient session state.
  useEffect(() => {
    if (session === null) {
      queryClient.clear();
      set({ unlocked: false, otpPurpose: null, pendingPin: null, pendingPassword: null });
    }
  }, [session, set]);

  // A different user signed in on this device: don't show the previous user's cached data.
  const userId = session?.user.id;
  const prevUserId = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!userId) return;
    const prev = prevUserId.current ?? usePrefs.getState().lastUserId;
    if (prev && prev !== userId) queryClient.resetQueries();
    prevUserId.current = userId;
    usePrefs.getState().set({ lastUserId: userId });
  }, [userId]);

  const profileIsStale = !!profile.data && profile.data.id !== userId;
  const booting =
    session === undefined ||
    (authed &&
      ((profile.data === undefined && (profile.isPending || profile.fetchStatus === "fetching")) ||
        profileIsStale ||
        (profile.data?.role === "driver" &&
          driver.data === undefined &&
          (driver.isPending || driver.fetchStatus === "fetching"))));

  useEffect(() => {
    if (!booting) SplashScreen.hideAsync();
  }, [booting]);

  if (booting) return null;

  const recovering = authed && otpPurpose === "reset-password";
  const locked = authed && !recovering && !unlocked;
  const onboarding = authed && !recovering && unlocked && step !== "done";
  const ready = authed && !recovering && unlocked && step === "done";

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!authed}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={recovering}>
        <Stack.Screen name="(recovery)" />
      </Stack.Protected>
      <Stack.Protected guard={locked}>
        <Stack.Screen name="lock" options={{ animation: "fade" }} />
      </Stack.Protected>
      <Stack.Protected guard={onboarding}>
        <Stack.Screen name="(onboarding)" />
      </Stack.Protected>
      <Stack.Protected guard={ready}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
    </Stack>
  );
}
