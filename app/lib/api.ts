import * as Crypto from "expo-crypto";

import { RpcError } from "@/lib/errors";
import { supabase } from "@/lib/supabase";
import type {
  ApplyReferralResult,
  Bank,
  CardFundingResult,
  CreatedPaymentRequest,
  DeletionBlocker,
  OkResult,
  PaymentRequest,
  ProblemReport,
  ProfileSettings,
  ReceiptInfo,
  ReferralSummary,
  ResolvedAccount,
  ResolvedBankAccount,
  Role,
  RpcResult,
  SavePayoutAccountInput,
  SavePayoutAccountResult,
  SendMoneyResult,
  WithdrawResult,
} from "@/lib/types";

type Args = Record<string, unknown>;

/** Calls a Postgres function and returns its data; throws RpcError on a PostgREST error. */
async function rpc<T = unknown>(fn: string, args: Args = {}): Promise<T> {
  const { data, error } = await supabase.rpc(fn, args);
  if (error) throw new RpcError(error.message);
  return data as T;
}

/** Like `rpc`, for functions returning `{ ok, error?, ... }`; throws RpcError when `ok` is false. */
async function rpcOk<T = object>(fn: string, args: Args = {}): Promise<OkResult<T>> {
  const res = await rpc<RpcResult<T>>(fn, args);
  if (!res.ok) throw new RpcError(res.error ?? "UNKNOWN", res);
  return res;
}

/** Invokes a Supabase edge function returning `{ ok, error?, ... }`. */
async function edge<T = object>(name: string, body: Args): Promise<OkResult<T>> {
  const { data, error } = await supabase.functions.invoke<RpcResult<T>>(name, { body });
  if (error) {
    // Non-2xx responses still carry our `{ ok: false, error }` JSON in the response body.
    const payload = await error.context?.json?.().catch(() => null);
    throw new RpcError(payload?.error ?? error.message, payload ?? {});
  }
  const res = data as RpcResult<T>;
  if (!res.ok) throw new RpcError(res.error ?? "UNKNOWN", res);
  return res;
}

/** Idempotency key for money-moving calls, so a retried request is never applied twice. */
export const newIdempotencyKey = () => Crypto.randomUUID();

export const api = {
  /* ---------------- Account / onboarding ---------------- */

  completeSignup: (fullName: string, email: string | null, role: Role) =>
    rpc<{ phone: string }>("complete_signup", { p_full_name: fullName, p_email: email, p_role: role }),

  setPin: (pin: string) => rpcOk("set_transaction_pin", { p_pin: pin }),

  changePin: (oldPin: string, newPin: string) =>
    rpcOk("change_transaction_pin", { p_old_pin: oldPin, p_new_pin: newPin }),

  resetPin: (password: string, newPin: string) =>
    rpcOk("reset_transaction_pin", { p_password: password, p_new_pin: newPin }),

  verifyPin: (pin: string) => rpcOk("verify_transaction_pin", { p_pin: pin }),

  isCabAvailable: (cab: string) => rpc<boolean>("is_cab_available", { p_cab: cab }),

  saveDriverProfile: (cab: string, vehicle: string | null, plate: string | null) =>
    rpc("save_driver_profile", { p_cab: cab, p_vehicle: vehicle, p_plate: plate }),

  referralSummary: () => rpc<ReferralSummary>("my_referral_summary"),

  applyReferralCode: (code: string) =>
    rpcOk<ApplyReferralResult>("apply_referral_code", { p_code: code }),

  updateProfile: (fullName: string, email: string | null) =>
    rpc("update_profile", { p_full_name: fullName, p_email: email }),

  /** Merges `settings` into `profiles.settings`. */
  updateSettings: (settings: Partial<ProfileSettings>) =>
    rpc("update_settings", { p_settings: settings }),

  /** `limit` in kobo. */
  setDailyLimit: (limit: number, pin: string) =>
    rpcOk("set_daily_limit", { p_limit: limit, p_pin: pin }),

  setSmsAlerts: (on: boolean) => rpc("set_sms_alerts", { p_on: on }),

  /** `min` in kobo. */
  setPayoutPreferences: (auto: boolean, min: number) =>
    rpc("set_payout_preferences", { p_auto: auto, p_min: min }),

  registerPushToken: (token: string) => rpc("register_push_token", { p_token: token }),

  deletionBlockers: () => rpc<DeletionBlocker[]>("my_deletion_blockers"),

  deleteAccount: (password: string) => edge("delete-account", { password }),

  /* ---------------- Payments ---------------- */

  /** Looks up a recipient by phone number, cab number or user id. */
  resolveAccount: (identifier: string) =>
    rpcOk<ResolvedAccount>("resolve_account", { p_identifier: identifier }),

  getPaymentRequest: (id: string) => rpcOk<PaymentRequest>("get_payment_request", { p_id: id }),

  /** `amount` in kobo. */
  createPaymentRequest: (amount: number, note?: string | null) =>
    rpc<CreatedPaymentRequest>("create_payment_request", {
      p_amount: amount,
      p_note: note ?? null,
    }),

  sendMoney: (p: {
    recipient: string;
    /** kobo */
    amount: number;
    pin: string;
    key: string;
    narration?: string | null;
    requestId?: string | null;
  }) =>
    rpcOk<SendMoneyResult>("send_money", {
      p_recipient: p.recipient,
      p_amount: p.amount,
      p_pin: p.pin,
      p_idempotency_key: p.key,
      p_narration: p.narration ?? null,
      p_request_id: p.requestId ?? null,
    }),

  // TODO(recovery): not used by any screen in the bundle; return type is a guess.
  transferFee: (amount: number) => rpc<number>("transfer_fee", { p_amount: amount }),

  receipt: (entryId: string) => rpcOk<ReceiptInfo>("my_receipt", { p_entry: entryId }),

  async reportProblem(r: ProblemReport) {
    const { error } = await supabase.from("problem_reports").insert({
      category: r.category,
      message: r.message,
      entry_id: r.entryId ?? null,
      reference: r.reference ?? null,
      app_version: r.appVersion ?? null,
      device: r.device ?? null,
    });
    if (error) throw new RpcError(error.message);
  },

  /* ---------------- Funding (Paystack) ---------------- */

  /** Creates the user's dedicated virtual account (bank transfer top-up). */
  assignVirtualAccount: () => edge("assign-dva", {}),

  /** `amount` in kobo. Returns the Paystack checkout `url`. */
  startCardFunding: (amount: number) => edge<CardFundingResult>("init-card-funding", { amount }),

  /* ---------------- Payouts (drivers) ---------------- */

  banks: () => edge<{ banks: Bank[] }>("payout-account", { action: "banks" }),

  resolveBankAccount: (accountNumber: string, bankCode: string) =>
    edge<ResolvedBankAccount>("payout-account", {
      action: "resolve",
      account_number: accountNumber,
      bank_code: bankCode,
    }),

  savePayoutAccount: (p: SavePayoutAccountInput) =>
    edge<SavePayoutAccountResult>("payout-account", {
      action: "save",
      account_number: p.accountNumber,
      bank_code: p.bankCode,
      bank_name: p.bankName,
      pin: p.pin,
    }),

  /** `amount` in kobo. */
  withdraw: (amount: number, pin: string, idempotencyKey: string) =>
    edge<WithdrawResult>("withdraw", { amount, pin, idempotency_key: idempotencyKey }),
};
