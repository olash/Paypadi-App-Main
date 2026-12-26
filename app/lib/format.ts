/** Formats a kobo amount as Naira, e.g. 150000 -> "₦1,500.00" (or "₦1,500" with decimals: false). */
export function formatNaira(kobo: number, { decimals = true }: { decimals?: boolean } = {}) {
  return (
    "₦" +
    (kobo / 100).toLocaleString("en-NG", {
      minimumFractionDigits: decimals ? 2 : 0,
      maximumFractionDigits: decimals ? 2 : 0,
    })
  );
}

export const koboToNaira = (kobo: number) => kobo / 100;

export const nairaToKobo = (naira: number) => Math.round(naira * 100);

/** Normalises a Nigerian mobile number to E.164 (+234…). Returns null if it isn't one. */
export function normalizePhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  if (/^0[789]\d{9}$/.test(digits)) return "+234" + digits.slice(1);
  if (/^234[789]\d{9}$/.test(digits)) return "+" + digits;
  if (/^[789]\d{9}$/.test(digits)) return "+234" + digits;
  return null;
}

/** "+2348012345678" -> "0801 234 5678". */
export function formatPhone(phone?: string | null) {
  if (!phone) return "";
  const local = "0" + phone.replace(/^\+234/, "");
  return `${local.slice(0, 4)} ${local.slice(4, 7)} ${local.slice(7)}`;
}

export const normalizeCab = (cab: string) => cab.toUpperCase().replace(/[^A-Z0-9]/g, "");

export const isCabNumber = (cab: string) => {
  const c = normalizeCab(cab);
  return /^[A-Z0-9]{3,12}$/.test(c) && /[A-Z]/.test(c);
};

const WEAK_PINS = new Set([
  "0123",
  "1234",
  "2345",
  "3456",
  "4567",
  "5678",
  "6789",
  "9876",
  "8765",
  "7654",
  "6543",
  "5432",
  "4321",
  "3210",
  "1212",
  "2020",
  "1122",
  "6969",
  "1004",
  "2000",
]);

export const isWeakPin = (pin: string) =>
  !/^\d{4}$/.test(pin) || /^(\d)\1{3}$/.test(pin) || WEAK_PINS.has(pin);

export const passwordRules = (password: string) => [
  { label: "At least 8 characters", ok: password.length >= 8 },
  { label: "A letter", ok: /[A-Za-z]/.test(password) },
  { label: "A number", ok: /\d/.test(password) },
];

export function formatDate(iso: string, withTime = true) {
  return new Date(iso).toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? ({ hour: "numeric", minute: "2-digit" } as const) : {}),
  });
}

/** "Today", "Yesterday" or e.g. "Mon, 3 Jun" — used for grouping the history list. */
export function dayLabel(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString("en-NG", { weekday: "short", day: "numeric", month: "short" });
}

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
