const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type ParsedQr = { kind: "user" | "request"; id: string };

/**
 * Hosts whose /pay links are Paypadi pay codes. The first one is used for new codes.
 * A phone camera opens these links straight in the app (iOS universal links, Android app
 * links); without the app they open the website's /pay page, which offers the download.
 * When the domain changes, put the new host first and keep the old ones: stickers already
 * printed with them must still scan in the app. Keep this list in step with
 * ios.associatedDomains and the android intent filter in app.json.
 */
export const PAY_LINK_HOSTS = ["paypadi-website-main.vercel.app"];

const payLink = (key: "u" | "r", id: string) => `https://${PAY_LINK_HOSTS[0]}/pay?${key}=${id}`;

/** QR that identifies a Paypadi user (pay me any amount). */
export const userQr = (userId: string) => payLink("u", userId);

/** QR for a driver's payment request (fixed amount). */
export const requestQr = (requestId: string) => payLink("r", requestId);

const escapeHost = (h: string) => h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const HTTPS_PAY = new RegExp(
  `^https://(?:${PAY_LINK_HOSTS.map(escapeHost).join("|")})/pay/?\\?([ur])=([0-9a-f-]{36})$`,
  "i",
);
/** Codes made before the web links: still on every QR shown in older app versions. */
const LEGACY_PAY = /^paypadi:\/\/pay\?([ur])=([0-9a-f-]{36})$/i;

export function parseQr(data: string): ParsedQr | null {
  const text = data.trim();
  const m = HTTPS_PAY.exec(text) ?? LEGACY_PAY.exec(text);
  if (!m || !UUID.test(m[2])) return null;
  return { kind: m[1].toLowerCase() === "u" ? "user" : "request", id: m[2] };
}
