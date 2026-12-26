// Shared domain types.
//
// NOTE(recovery): this module was type-only, so it compiled to nothing in the production bundle.
// These types were reconstructed from how lib/queries.ts, lib/api.ts, lib/receipt.ts and the
// screens read the data (column lists in the Supabase selects, RPC/edge-function payloads and the
// fields the UI touches). Amounts are always in kobo (integer) unless noted otherwise.

/* ------------------------------------------------------------------ */
/* Profiles & drivers                                                  */
/* ------------------------------------------------------------------ */

export type Role = "commuter" | "driver";

/** `profiles.settings` jsonb. Written via the `update_settings` RPC (merged server-side). */
export type ProfileSettings = {
  /** Driver's default fare for the "Receive" QR, in kobo. */
  default_fare?: number | null;
  notify_received?: boolean;
  notify_payouts?: boolean;
  notify_promotions?: boolean;
  /** Driver skipped the "add payout bank" onboarding step. */
  bank_step_skipped?: boolean;
  [key: string]: unknown;
};

/** Row of `profiles` (see PROFILE_COLS in lib/queries.ts). */
export type Profile = {
  id: string;
  role: Role;
  full_name: string;
  email: string | null;
  phone: string;
  has_pin: boolean;
  pin_locked_until: string | null;
  /** Daily transfer limit in kobo. */
  daily_limit: number;
  settings: ProfileSettings | null;
  created_at: string;
};

/** Row of `driver_details` (see DRIVER_COLS in lib/queries.ts). */
export type Driver = {
  user_id: string;
  cab_number: string;
  vehicle: string | null;
  plate_number: string | null;
  bank_code: string | null;
  bank_name: string | null;
  account_number: string | null;
  account_name: string | null;
  has_payout_account: boolean;
  auto_payout: boolean;
  /** Minimum balance (kobo) before an automatic payout is triggered. */
  min_payout: number;
  approved: boolean;
  sms_alerts: boolean;
};

/* ------------------------------------------------------------------ */
/* Wallet                                                              */
/* ------------------------------------------------------------------ */

/** Row of `ledger_accounts` (the user's wallet). */
export type Wallet = {
  id: string;
  /** Balance in kobo. */
  balance: number;
};

export type VirtualAccountStatus = "pending" | "active" | "failed";

/** Row of `virtual_accounts` (Paystack dedicated NUBAN). */
export type VirtualAccount = {
  user_id: string;
  account_number: string | null;
  bank_name: string | null;
  account_name: string | null;
  status: VirtualAccountStatus;
  last_error: string | null;
};

/* ------------------------------------------------------------------ */
/* Transactions (journal entries)                                      */
/* ------------------------------------------------------------------ */

export type TransactionType =
  | "funding"
  | "p2p"
  | "fare"
  | "withdrawal"
  | "reversal"
  | "referral_reward"
  | "sms_fee"
  | "payout_settled";

/** Free-form `journal_entries.meta` jsonb; which keys exist depends on the entry type. */
export type TransactionMeta = {
  // p2p / fare
  to_name?: string | null;
  from_name?: string | null;
  to_cab?: string | null;
  /** Fee charged on top of the amount (kobo). */
  fee?: number | null;
  /** Amount + fee actually deducted from the sender (kobo). */
  total?: number | null;
  // funding
  /** What the payer paid before Paystack fees (kobo). */
  gross?: number | null;
  /** Paystack channel: dedicated_nuban, card, bank, bank_transfer, ussd, qr, mobile_money, apple_pay. */
  channel?: string | null;
  sender_name?: string | null;
  sender_bank?: string | null;
  card_last4?: string | null;
  paystack_reference?: string | null;
  // withdrawal
  bank_name?: string | null;
  account_number?: string | null;
  account_name?: string | null;
  // reversal
  sms_refund?: boolean;
  reason?: string | null;
  // referral_reward
  referral_role?: "referrer" | "referee";
  other_name?: string | null;
  [key: string]: unknown;
};

/** Row of `journal_entries` (see TX_COLS in lib/queries.ts). */
export type Transaction = {
  id: string;
  type: TransactionType;
  reference: string;
  /** Amount in kobo. */
  amount: number;
  from_user: string | null;
  to_user: string | null;
  narration: string | null;
  meta: TransactionMeta;
  created_at: string;
};

/** Result of `describe()` in lib/queries.ts. */
export type TransactionDescription = {
  title: string;
  subtitle: string;
  incoming: boolean;
};

/* ------------------------------------------------------------------ */
/* Beneficiaries                                                       */
/* ------------------------------------------------------------------ */

/** Row of `beneficiaries`. */
export type Beneficiary = {
  id: string;
  recipient_id: string;
  display_name: string;
  nickname: string | null;
  label: string | null;
  is_favorite: boolean;
  created_at: string;
};

/* ------------------------------------------------------------------ */
/* Payouts                                                             */
/* ------------------------------------------------------------------ */

export type PayoutStatus = "pending" | "processing" | "success" | "failed" | "reversed";
export type PayoutSource = "manual" | "auto";

/** Row of `payouts`. */
export type Payout = {
  id: string;
  amount: number;
  fee: number;
  source: PayoutSource;
  status: PayoutStatus;
  reference: string;
  hold_entry_id: string;
  bank_name: string | null;
  account_number: string | null;
  failure_reason: string | null;
  created_at: string;
};

/* ------------------------------------------------------------------ */
/* Banks (edge function `payout-account`)                              */
/* ------------------------------------------------------------------ */

export type Bank = {
  name: string;
  code: string;
};

/* ------------------------------------------------------------------ */
/* Referrals                                                           */
/* ------------------------------------------------------------------ */

export type ReferralStatus = "pending" | "rewarded" | "referrer_capped";

export type Referral = {
  name: string;
  status: ReferralStatus;
  /** Number of fares the referred commuter has paid so far. */
  fares_paid: number;
};

/** Result of the `my_referral_summary` RPC. */
export type ReferralSummary = {
  eligible: boolean;
  code: string | null;
  rules: {
    /** Reward per referral (kobo). */
    reward: number;
    /** Fares the referred commuter must pay before the reward is released. */
    threshold: number;
    /** Max rewards per month. */
    monthly_cap: number;
  };
  /** Total earned from referrals (kobo). */
  earned: number;
  rewarded_this_month: number;
  referred_by: Referral | null;
  can_apply_code: boolean;
  referrals: Referral[];
};

/* ------------------------------------------------------------------ */
/* RPC / edge function results                                         */
/* ------------------------------------------------------------------ */

/** RPCs called through `rpcOk` and all edge functions return `{ ok, error?, ... }`. */
export type OkResult<T = object> = { ok: true } & T;
export type ErrResult = { ok: false; error?: string; [key: string]: unknown };
export type RpcResult<T = object> = OkResult<T> | ErrResult;

/** Account resolved from a phone number / cab number / user id (`resolve_account`). */
export type ResolvedAccount = {
  user_id: string;
  name: string;
  role: Role;
  cab_number: string | null;
  phone_masked: string | null;
};

/** Driver payment request (QR with an amount), from `get_payment_request`. */
export type PaymentRequest = {
  user_id: string;
  name: string;
  role: Role;
  cab_number: string | null;
  request_id: string;
  amount: number;
  note: string | null;
};

/** Result of `create_payment_request`. */
export type CreatedPaymentRequest = {
  id: string;
  amount: number;
};

export type SendMoneyResult = {
  entry_id: string;
  fee: number;
};

/** Extra info returned by `my_receipt` for a journal entry. */
export type ReceiptPayout = {
  status: PayoutStatus;
  fee: number | null;
  sent_to_bank: number | null;
  failure_reason: string | null;
};

export type ReceiptInfo = {
  payout?: ReceiptPayout | null;
  /** SMS alert fee charged after this transaction (kobo). */
  sms_fee?: number | null;
  /** Wallet balance right after this entry (kobo). */
  balance_after?: number | null;
};

export type DeletionBlocker = "BALANCE_NOT_ZERO" | "PAYOUT_PENDING" | (string & {});

export type ProblemCategory = "payment" | "top_up" | "withdrawal" | "account" | "app" | "other";

export type ProblemReport = {
  category: ProblemCategory;
  message: string;
  entryId?: string | null;
  reference?: string | null;
  appVersion?: string | null;
  device?: string | null;
};

export type CardFundingResult = {
  url: string;
  reference?: string;
};

export type ResolvedBankAccount = {
  account_name: string;
};

export type SavePayoutAccountInput = {
  accountNumber: string;
  bankCode: string;
  bankName: string;
  /** Required when replacing an existing payout account; omitted for the first one. */
  pin?: string;
};

export type SavePayoutAccountResult = {
  needs_reapproval?: boolean;
};

export type WithdrawResult = {
  // TODO(recovery): only `payout.hold_entry_id` is read by the app; the rest of the shape is a guess.
  payout: Pick<Payout, "hold_entry_id"> & Partial<Payout>;
};

export type ApplyReferralResult = {
  referrer_name: string;
};

/** Error details attached to some RPC failures (e.g. INVALID_PIN). */
export type RpcErrorDetails = {
  attempts_left?: number;
  [key: string]: unknown;
};
