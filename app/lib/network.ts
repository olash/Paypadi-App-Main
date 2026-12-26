import NetInfo, { useNetInfo } from "@react-native-community/netinfo";
import { onlineManager } from "@tanstack/react-query";

import { SUPABASE_URL } from "@/lib/supabase";

// Use our own backend as the reachability check (the default pings Google, which may be blocked).
if (SUPABASE_URL) {
  NetInfo.configure({
    reachabilityUrl: `${SUPABASE_URL}/auth/v1/health`,
    reachabilityTest: async (response) => response.status > 0 && response.status < 500,
    reachabilityShortTimeout: 5000,
    reachabilityLongTimeout: 60000,
  });
}

// Let React Query pause/resume queries and mutations with connectivity.
onlineManager.setEventListener((setOnline) =>
  NetInfo.addEventListener((state) =>
    setOnline(state.isConnected !== false && state.isInternetReachable !== false),
  ),
);

/** Reactive online state. Unknown (null) counts as online. */
export function useOnline() {
  const net = useNetInfo();
  return net.isConnected !== false && net.isInternetReachable !== false;
}

/** Non-reactive online check (for event handlers). */
export const isOnline = () => onlineManager.isOnline();
