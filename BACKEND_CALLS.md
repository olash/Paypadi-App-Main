# Paypadi backend surface (recovered from the app bundle)

The Supabase backend source was lost. This is everything the mobile app calls, recovered from
the decompiled bundle (mainly `lib/api.ts`, `lib/queries.ts`, `lib/auth.ts`, `lib/supabase.ts`
and a few screens). Use it as a checklist when rebuilding the database, RPCs and edge functions.

All money amounts are **integers in kobo** (₦1 = 100 kobo).

## Project

- Production project URL (from the bundle): `https://pqxenzdifgcizldarwye.supabase.co`
- Client key in the bundle: publishable key `sb_publishable_7xRhIRafhYNST5GcAApXSA_LzuN4rla`
  (the app reads it from `EXPO_PUBLIC_SUPABASE_ANON_KEY`; the URL from `EXPO_PUBLIC_SUPABASE_URL`)
- NetInfo reachability check: `GET {SUPABASE_URL}/auth/v1/health`
- Deep link scheme: `paypadi://`. QR payloads: `paypadi://pay?u=<user uuid>` (pay a user),
  `paypadi://pay?r=<payment request uuid>` (pay a driver's request)

## Auth (Supabase Auth, phone + password)

- `auth.signInWithOtp({ phone, options: { shouldCreateUser } })` — SMS OTP (sign-up / reset password)
- `auth.verifyOtp({ phone, token, type: 'sms' })`
- `auth.verifyOtp({ phone, token, type: 'phone_change' })` — change phone number
- `auth.updateUser({ phone })` — start a phone change
- `auth.updateUser({ password, data: { password_set: true } })` — set/change password;
  onboarding checks `user.user_metadata.password_set`
- `auth.signInWithPassword({ phone, password })` — sign-in, lock screen, re-auth in change-password / forgot-pin
- `auth.signOut()` and `auth.signOut({ scope: 'global' })` (sign out of all devices)
- So: phone provider + SMS OTP must be enabled; phone-change confirmation enabled.

## Tables read/written directly by the app (RLS must scope them to `auth.uid()`)

The app never filters by user id on these selects — **RLS is expected to return only the
caller's rows** (`maybeSingle()` is used for the per-user singletons).

- `profiles` — select `id, role, full_name, email, phone, has_pin, pin_locked_until, daily_limit, settings, created_at`
  - `role` in (`commuter`, `driver`); `settings` jsonb with keys `default_fare`, `notify_received`,
    `notify_payouts`, `notify_promotions`, `bank_step_skipped`
  - `has_pin` is presumably derived (PIN hash lives server-side; never selected)
- `driver_details` — select `user_id, cab_number, vehicle, plate_number, bank_code, bank_name, account_number, account_name, has_payout_account, auto_payout, min_payout, approved, sms_alerts`
- `ledger_accounts` — select `id, balance` (the user's wallet). **Realtime**: the app subscribes to
  `postgres_changes` `UPDATE` on `public.ledger_accounts` with filter `id=eq.<wallet id>`
  (channel name `wallet-<id>`), so the table must be in the `supabase_realtime` publication.
- `virtual_accounts` — select `user_id, account_number, bank_name, account_name, status, last_error`
  (`status`: `pending` / `active` / …)
- `journal_entries` — select `id, type, reference, amount, from_user, to_user, narration, meta, created_at`
  - filtered `.neq('type','payout_settled')`, ordered by `created_at desc`, `limit(100)` (default);
    single entry by `id`
  - `type` values: `funding`, `p2p`, `fare`, `withdrawal`, `reversal`, `referral_reward`,
    `sms_fee`, `payout_settled`
  - `meta` keys used: `to_name, from_name, to_cab, fee, total, gross, channel, sender_name,
    sender_bank, card_last4, paystack_reference, bank_name, account_number, account_name,
    sms_refund, reason, referral_role ('referrer'|…), other_name`
- `beneficiaries` — select `id, recipient_id, display_name, nickname, label, is_favorite, created_at`
  ordered by `is_favorite desc, created_at desc`
  - insert `{ recipient_id, display_name, label }` (success screen, "save beneficiary")
  - update `{ is_favorite }` / `{ nickname }` `.eq('id', …)`
  - delete `.eq('id', …)`
- `payouts` — select `id, amount, fee, source, status, reference, hold_entry_id, bank_name, account_number, failure_reason, created_at`,
  ordered `created_at desc`, `limit(50)`
  - `status`: `pending`, `processing`, `success`, `failed`, `reversed`; `source`: `auto` / manual
- `problem_reports` — insert `{ category, message, entry_id, reference, app_version, device }`
  - `category`: `payment`, `top_up`, `withdrawal`, `account`, `app`, `other`

## Postgres RPCs (`supabase.rpc(name, args)`)

"ok-style" = returns json `{ ok: true, ... }` or `{ ok: false, error: '<CODE>', ...details }`.
Plain = returns the value directly / raises a Postgres error.

| RPC | Args | Returns |
| --- | --- | --- |
| `complete_signup` | `p_full_name, p_email, p_role` | plain |
| `set_transaction_pin` | `p_pin` | ok-style |
| `change_transaction_pin` | `p_old_pin, p_new_pin` | ok-style |
| `reset_transaction_pin` | `p_password, p_new_pin` | ok-style |
| `verify_transaction_pin` | `p_pin` | ok-style (on `INVALID_PIN` includes `attempts_left`) |
| `is_cab_available` | `p_cab` | boolean |
| `save_driver_profile` | `p_cab, p_vehicle, p_plate` | plain |
| `my_referral_summary` | — | `{ eligible, code, rules: { reward, threshold, monthly_cap }, earned, rewarded_this_month, referred_by: { name, status, fares_paid } \| null, can_apply_code, referrals: [{ name, status, fares_paid }] }`; referral `status` in `pending`, `rewarded`, `referrer_capped` |
| `apply_referral_code` | `p_code` | ok-style `{ referrer_name }` |
| `update_profile` | `p_full_name, p_email` | plain |
| `update_settings` | `p_settings` (jsonb, merged into `profiles.settings`) | plain |
| `set_daily_limit` | `p_limit, p_pin` | ok-style |
| `set_sms_alerts` | `p_on` | plain |
| `set_payout_preferences` | `p_auto, p_min` | plain |
| `register_push_token` | `p_token` (Expo push token) | plain |
| `my_deletion_blockers` | — | text[] e.g. `BALANCE_NOT_ZERO`, `PAYOUT_PENDING` |
| `resolve_account` | `p_identifier` (phone / cab number / user id) | ok-style `{ user_id, name, role, cab_number, phone_masked }` |
| `get_payment_request` | `p_id` | ok-style `{ user_id, name, role, cab_number, request_id, amount, note }` |
| `create_payment_request` | `p_amount, p_note` | plain `{ id, amount }` |
| `send_money` | `p_recipient, p_amount, p_pin, p_idempotency_key, p_narration, p_request_id` | ok-style `{ entry_id, fee }` |
| `transfer_fee` | `p_amount` | plain (not used by any screen) |
| `my_receipt` | `p_entry` | ok-style `{ payout: { status, fee, sent_to_bank, failure_reason } \| null, sms_fee, balance_after }` |

## Edge functions (`supabase.functions.invoke(name, { body })`)

All return ok-style JSON (`{ ok: true, ... }` / `{ ok: false, error: '<CODE>' }`); on non-2xx
the app reads the JSON error body.

| Function | Body | Returns |
| --- | --- | --- |
| `delete-account` | `{ password }` | ok |
| `assign-dva` | `{}` | ok (creates Paystack dedicated virtual account → `virtual_accounts`) |
| `init-card-funding` | `{ amount }` | `{ url }` Paystack checkout URL; app opens it with `WebBrowser.openAuthSessionAsync(url, 'paypadi://')` |
| `payout-account` | `{ action: 'banks' }` | `{ banks: [{ name, code }] }` |
| `payout-account` | `{ action: 'resolve', account_number, bank_code }` | `{ account_name }` |
| `payout-account` | `{ action: 'save', account_number, bank_code, bank_name, pin }` | `{ needs_reapproval? }` |
| `withdraw` | `{ amount, pin, idempotency_key }` | `{ payout: { hold_entry_id, … } }` |

Not called by the app but implied: a Paystack webhook function (funding via card / dedicated
NUBAN → `journal_entries` type `funding` with the `meta` keys above; transfer success/failure →
`payouts.status`, `payout_settled` / `reversal` entries), auto-payout for drivers
(`driver_details.auto_payout` / `min_payout`), SMS alerts (`sms_fee` entries / `sms_refund`
reversals), push notifications to registered tokens, referral rewards (`referral_reward`).

## Error codes the app knows (from `lib/errors.ts`)

`INVALID_PIN, PIN_LOCKED, PIN_NOT_SET, PIN_ALREADY_SET, WEAK_PIN, INSUFFICIENT_FUNDS,
DAILY_LIMIT_EXCEEDED, AMOUNT_TOO_LOW, ACCOUNT_NOT_FOUND, CANNOT_PAY_SELF, TOO_MANY_LOOKUPS,
REQUEST_EXPIRED, REQUEST_MISMATCH, REQUEST_NOT_FOUND, DRIVERS_ONLY, DRIVER_NOT_APPROVED,
NO_PAYOUT_ACCOUNT, PAYOUT_FAILED, CAB_NUMBER_TAKEN, ACCOUNT_NOT_RESOLVED, INVALID_PASSWORD,
OTP_REQUIRED, DELETION_BLOCKED, DVA_FAILED, INVALID_AMOUNT, NOT_AUTHENTICATED,
REFERRAL_CODE_INVALID, REFERRAL_OWN_CODE, REFERRAL_ALREADY_USED, REFERRAL_TOO_LATE,
REFERRAL_COMMUTERS_ONLY` (plus `UNKNOWN` fallback). Codes may be returned in `error` of an
ok-style result or embedded in a raised Postgres error message (the app does substring matching).

Business rules visible in the app: PIN lock is 30 minutes after too many wrong attempts; weak
PINs are rejected; commuter transfer/fare fee is ₦5 (`FEES.commuterTx = 500`); SMS alert fee ₦6
(`FEES.smsAlert = 600`); referral codes only within the first 7 days and only for commuters.
