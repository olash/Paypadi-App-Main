import type { Session } from "@supabase/supabase-js";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { api } from "@/lib/api";
import { supabase } from "@/lib/supabase";
import type {
  Beneficiary,
  Driver,
  Payout,
  Profile,
  Transaction,
  TransactionDescription,
  VirtualAccount,
  Wallet,
} from "@/lib/types";

export const keys = {
  profile: ["profile"],
  driver: ["driver"],
  wallet: ["wallet"],
  virtualAccount: ["virtual-account"],
  transactions: ["transactions"],
  transaction: (id: string) => ["transaction", id],
  beneficiaries: ["beneficiaries"],
  payouts: ["payouts"],
  referrals: ["referrals"],
  receipt: (id: string) => ["receipt", id],
};

const PROFILE_COLS =
  "id, role, full_name, email, phone, has_pin, pin_locked_until, daily_limit, settings, created_at";
const DRIVER_COLS =
  "user_id, cab_number, vehicle, plate_number, bank_code, bank_name, account_number, account_name, has_payout_account, auto_payout, min_payout, approved, sms_alerts";
const TX_COLS = "id, type, reference, amount, from_user, to_user, narration, meta, created_at";

async function requireSession() {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error("NOT_SIGNED_IN");
  return data.session;
}

/** Current Supabase session: `undefined` while loading, `null` when signed out. */
export function useAuthSession() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  return session;
}

export function useProfile(enabled = true) {
  return useQuery({
    queryKey: keys.profile,
    enabled,
    queryFn: async () => {
      await requireSession();
      const { data, error } = await supabase.from("profiles").select(PROFILE_COLS).maybeSingle();
      if (error) throw error;
      return data as Profile | null;
    },
  });
}

export function useDriver(enabled = true) {
  return useQuery({
    queryKey: keys.driver,
    enabled,
    queryFn: async () => {
      await requireSession();
      const { data, error } = await supabase
        .from("driver_details")
        .select(DRIVER_COLS)
        .maybeSingle();
      if (error) throw error;
      return data as Driver | null;
    },
  });
}

export function useBalance() {
  return useQuery({
    queryKey: keys.wallet,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ledger_accounts")
        .select("id, balance")
        .maybeSingle();
      if (error) throw error;
      return data as Wallet | null;
    },
  });
}

/** Keeps the wallet balance live: listens for UPDATEs on the user's ledger account. */
export function useWalletRealtime() {
  const qc = useQueryClient();
  const walletId = useBalance().data?.id;

  useEffect(() => {
    if (!walletId) return;
    const channel = supabase
      .channel(`wallet-${walletId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "ledger_accounts",
          filter: `id=eq.${walletId}`,
        },
        (payload) => {
          qc.setQueryData(keys.wallet, payload.new);
          qc.invalidateQueries({ queryKey: keys.transactions });
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [walletId, qc]);
}

export function useVirtualAccount() {
  return useQuery({
    queryKey: keys.virtualAccount,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("virtual_accounts")
        .select("user_id, account_number, bank_name, account_name, status, last_error")
        .maybeSingle();
      if (error) throw error;
      return data as VirtualAccount | null;
    },
  });
}

export function useTransactions(limit = 100) {
  return useQuery({
    queryKey: [...keys.transactions, limit],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("journal_entries")
        .select(TX_COLS)
        .neq("type", "payout_settled")
        .order("created_at", { ascending: false })
        .limit(limit);
      if (error) throw error;
      return data as Transaction[];
    },
  });
}

export function useTransaction(id: string) {
  return useQuery({
    queryKey: keys.transaction(id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("journal_entries")
        .select(TX_COLS)
        .eq("id", id)
        .single();
      if (error) throw error;
      return data as Transaction;
    },
  });
}

export function useReceipt(id: string) {
  return useQuery({
    queryKey: keys.receipt(id),
    queryFn: () => api.receipt(id),
  });
}

export function useBeneficiaries() {
  return useQuery({
    queryKey: keys.beneficiaries,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("beneficiaries")
        .select("id, recipient_id, display_name, nickname, label, is_favorite, created_at")
        .order("is_favorite", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Beneficiary[];
    },
  });
}

export function usePayouts() {
  return useQuery({
    queryKey: keys.payouts,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("payouts")
        .select(
          "id, amount, fee, source, status, reference, hold_entry_id, bank_name, account_number, failure_reason, created_at",
        )
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data as Payout[];
    },
  });
}

export function useReferralSummary(enabled = true) {
  return useQuery({
    queryKey: keys.referrals,
    enabled,
    queryFn: api.referralSummary,
  });
}

/** Title / subtitle / direction of a journal entry from the point of view of user `me`. */
export function describe(e: Transaction, me: string | undefined): TransactionDescription {
  const incoming = e.to_user === me && e.from_user !== me;
  switch (e.type) {
    case "funding":
      return {
        title: e.meta.channel === "card" ? "Card top-up" : "Bank top-up",
        subtitle: e.meta.sender_name ?? e.meta.sender_bank ?? "Added to wallet",
        incoming: true,
      };
    case "withdrawal": {
      const bank = e.meta.bank_name ?? "bank";
      const acct = e.meta.account_number ? "•••" + e.meta.account_number.slice(-4) : "";
      return { title: "Withdrawal", subtitle: `To ${bank} ${acct}`.trim(), incoming: false };
    }
    case "reversal":
      return e.meta.sms_refund
        ? {
            title: "SMS alert fee refunded",
            subtitle: "The alert could not be sent",
            incoming: true,
          }
        : { title: "Withdrawal reversed", subtitle: "Returned to your wallet", incoming: true };
    case "sms_fee":
      return { title: "SMS alert fee", subtitle: "Transaction alert by SMS", incoming: false };
    case "referral_reward":
      return e.meta.referral_role === "referrer"
        ? {
            title: "Referral bonus",
            subtitle: `For inviting ${e.meta.other_name ?? "a friend"}`,
            incoming: true,
          }
        : {
            title: "Welcome bonus",
            subtitle: `Invited by ${e.meta.other_name ?? "a friend"}`,
            incoming: true,
          };
    case "fare":
      return incoming
        ? { title: e.meta.from_name ?? "Fare", subtitle: "Fare received", incoming: true }
        : {
            title: e.meta.to_name ?? "Driver",
            subtitle: e.meta.to_cab ? `Fare · ${e.meta.to_cab}` : "Fare",
            incoming: false,
          };
    default:
      return incoming
        ? {
            title: e.meta.from_name ?? "Transfer",
            subtitle: e.narration ?? "Received",
            incoming: true,
          }
        : { title: e.meta.to_name ?? "Transfer", subtitle: e.narration ?? "Sent", incoming: false };
  }
}

/** How much the entry moved the user's wallet (outgoing transfers include the fee). */
export function walletAmount(e: Transaction, me: string | undefined) {
  const outgoing = e.from_user === me && e.to_user !== me;
  return outgoing ? (e.meta.total ?? e.amount) : e.amount;
}
