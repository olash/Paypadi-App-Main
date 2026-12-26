import type { RpcErrorDetails } from "@/lib/types";

/** User-facing copy for the error codes raised by the Postgres RPCs and edge functions. */
const MESSAGES: Record<string, string> = {
  INVALID_PIN: "That PIN is incorrect.",
  PIN_LOCKED: "Too many wrong PIN attempts. Your PIN is locked for 30 minutes.",
  PIN_NOT_SET: "Set a transaction PIN first.",
  PIN_ALREADY_SET: "You already have a transaction PIN.",
  WEAK_PIN: "That PIN is too easy to guess. Avoid repeats and sequences like 1234.",
  INSUFFICIENT_FUNDS: "You don't have enough money in your wallet.",
  DAILY_LIMIT_EXCEEDED: "This would take you over today's transfer limit.",
  AMOUNT_TOO_LOW: "The amount is too low.",
  ACCOUNT_NOT_FOUND: "We couldn't find a Paypadi account with that number.",
  CANNOT_PAY_SELF: "That's your own account.",
  TOO_MANY_LOOKUPS: "Too many lookups. Wait a minute and try again.",
  REQUEST_EXPIRED: "This QR code has expired. Ask the driver for a new one.",
  REQUEST_MISMATCH: "This QR code doesn't match the payment.",
  REQUEST_NOT_FOUND: "This QR code isn't valid.",
  DRIVERS_ONLY: "Only drivers can do this.",
  DRIVER_NOT_APPROVED:
    "Your driver account is still being reviewed. You can withdraw once it's approved.",
  NO_PAYOUT_ACCOUNT: "Add a payout bank account first.",
  PAYOUT_FAILED: "The bank transfer couldn't start. Your money is back in your wallet.",
  CAB_NUMBER_TAKEN: "That cab number is already registered.",
  ACCOUNT_NOT_RESOLVED: "We couldn't verify that bank account. Check the number and bank.",
  INVALID_PASSWORD: "That password is incorrect.",
  OTP_REQUIRED: "Verify the code we sent to your phone first.",
  DELETION_BLOCKED: "Withdraw or spend your balance before deleting your account.",
  DVA_FAILED: "We couldn't create your account number yet. Try again shortly.",
  INVALID_AMOUNT: "Enter a valid amount.",
  NOT_AUTHENTICATED: "Your session has ended. Please sign in again.",
  REFERRAL_CODE_INVALID: "That referral code isn't valid. Check it with your friend.",
  REFERRAL_OWN_CODE: "You can't use your own referral code.",
  REFERRAL_ALREADY_USED: "You've already used a referral code.",
  REFERRAL_TOO_LATE: "Referral codes can only be added in your first 7 days.",
  REFERRAL_COMMUTERS_ONLY: "Referral codes are for commuter accounts.",
};

/**
 * Error thrown by `lib/api.ts` when an RPC / edge function fails. `code` is the machine-readable
 * error code (e.g. `INVALID_PIN`), `details` is the rest of the error payload
 * (e.g. `{ attempts_left }`).
 *
 * TODO(recovery): the class body could not be decompiled (Hermes `CreateDerivedClass`); this is
 * reconstructed from its call sites: `new RpcError(code)` / `new RpcError(code, payload)`, and
 * consumers reading `err.code` and `err.details.attempts_left`.
 */
export class RpcError extends Error {
  code: string;
  details: RpcErrorDetails;

  constructor(code: string, details: RpcErrorDetails = {}) {
    super(code);
    this.name = "RpcError";
    this.code = code;
    this.details = details;
  }
}

/** Turns anything thrown (RpcError, Supabase error, string code…) into a friendly message. */
export function errorMessage(e: unknown): string {
  if (!e) return "Something went wrong. Please try again.";
  if (typeof e === "string") return MESSAGES[e] ?? e;

  const err = e as { error?: string | null; message?: string | null };
  const raw = err.error ?? err.message ?? "";
  for (const code of Object.keys(MESSAGES)) {
    if (raw === code || raw.includes(code)) return MESSAGES[code];
  }
  if (/network|fetch/i.test(raw)) return "You're offline. Check your connection and try again.";
  if (/invalid login credentials/i.test(raw)) return "Phone number or password is incorrect.";
  if (/token has expired|invalid.*otp/i.test(raw)) return "That code is wrong or has expired.";
  return raw || "Something went wrong. Please try again.";
}
