import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

import { formatDate, formatNaira } from "@/lib/format";
import { describe, walletAmount } from "@/lib/queries";
import type { PayoutStatus, ReceiptInfo, Transaction } from "@/lib/types";

export type ReceiptTone = "success" | "pending" | "failed";
export type ReceiptStatus = { text: string; tone: ReceiptTone };

/** `[label, value, strong?]` — `strong` rows are emphasised (totals). */
export type ReceiptRow = [label: string, value: string, strong?: boolean];

export type ReceiptModel = {
  label: string;
  /** kobo */
  amount: number;
  incoming: boolean;
  status: ReceiptStatus;
  breakdown: ReceiptRow[];
  details: ReceiptRow[];
};

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Human names for Paystack payment channels. */
const CHANNELS: Record<string, string> = {
  dedicated_nuban: "Bank transfer to your Paypadi account",
  card: "Debit card",
  bank: "Bank account (Paystack)",
  bank_transfer: "Bank transfer (Paystack)",
  ussd: "USSD",
  qr: "QR",
  mobile_money: "Mobile money",
  apple_pay: "Apple Pay",
};

const PAYOUT_STATUS: Record<PayoutStatus, ReceiptStatus> = {
  pending: { text: "Processing", tone: "pending" },
  processing: { text: "Processing", tone: "pending" },
  success: { text: "Paid to bank", tone: "success" },
  failed: { text: "Failed · refunded", tone: "failed" },
  reversed: { text: "Reversed · refunded", tone: "failed" },
};

const minus = (kobo: number) => `−${formatNaira(kobo)}`;

/** Builds the receipt (headline, money breakdown and details) for a journal entry. */
export function receiptModel(
  entry: Transaction,
  me: string | undefined,
  info?: ReceiptInfo | null,
): ReceiptModel {
  const d = describe(entry, me);
  const amount = walletAmount(entry, me);
  let label = d.incoming ? "You received" : "You sent";
  let status: ReceiptStatus = { text: "Successful", tone: "success" };
  const breakdown: ReceiptRow[] = [];
  const details: ReceiptRow[] = [];
  const meta = entry.meta;

  switch (entry.type) {
    case "funding": {
      const fee = meta.fee ?? 0;
      breakdown.push(["You paid", formatNaira(meta.gross ?? entry.amount + fee)]);
      breakdown.push(["Paystack fee", fee ? minus(fee) : formatNaira(0)]);
      breakdown.push(["Paypadi fee", "Free"]);
      breakdown.push(["Added to wallet", formatNaira(entry.amount), true]);
      details.push(["Paid with", CHANNELS[meta.channel ?? ""] ?? meta.channel ?? "Paystack"]);
      if (meta.sender_name) details.push(["From", meta.sender_name]);
      if (meta.sender_bank) details.push(["Sender bank", meta.sender_bank]);
      if (meta.card_last4) details.push(["Card", `•••• ${meta.card_last4}`]);
      if (meta.paystack_reference) details.push(["Paystack reference", meta.paystack_reference]);
      label = "Added to your wallet";
      break;
    }

    case "fare":
    case "p2p": {
      if (d.incoming) {
        breakdown.push(["Amount received", formatNaira(entry.amount)]);
        breakdown.push(["Fees", "None"]);
        breakdown.push(["Added to wallet", formatNaira(entry.amount), true]);
        details.push(["From", meta.from_name ?? d.title]);
      } else {
        if (entry.type === "fare") label = "You paid";
        const fee = meta.fee ?? 0;
        breakdown.push([entry.type === "fare" ? "Fare" : "Amount sent", formatNaira(entry.amount)]);
        breakdown.push(["Paypadi fee", fee ? formatNaira(fee) : "Free"]);
        breakdown.push(["Total deducted", formatNaira(meta.total ?? entry.amount + fee), true]);
        details.push(["To", meta.to_name ?? d.title]);
        if (meta.to_cab) details.push(["Cab number", meta.to_cab]);
      }
      details.push(["Type", entry.type === "fare" ? "Fare payment" : "Transfer"]);
      break;
    }

    case "withdrawal": {
      const payout = info?.payout;
      const fee = payout?.fee ?? meta.fee ?? 0;
      breakdown.push(["Taken from wallet", formatNaira(entry.amount)]);
      breakdown.push(["Bank transfer fee (Paystack)", minus(fee)]);
      breakdown.push([
        "Sent to your bank",
        formatNaira(payout?.sent_to_bank ?? entry.amount - fee),
        true,
      ]);
      details.push(["Bank", meta.bank_name ?? "—"]);
      if (meta.account_number) {
        details.push(["Account", `${meta.account_name ?? ""} ${meta.account_number}`.trim()]);
      }
      details.push(["Type", entry.narration ?? "Withdrawal"]);
      label = "Withdrawn from wallet";
      if (payout) {
        status = PAYOUT_STATUS[payout.status] ?? status;
        if (payout.failure_reason) details.push(["Reason", payout.failure_reason]);
      }
      break;
    }

    case "reversal": {
      label = meta.sms_refund ? "Refunded" : "Returned to your wallet";
      breakdown.push([
        meta.sms_refund ? "SMS alert fee refunded" : "Withdrawal returned",
        formatNaira(entry.amount),
        true,
      ]);
      if (meta.reason) details.push(["Reason", meta.reason]);
      break;
    }

    case "referral_reward":
      breakdown.push([d.title, formatNaira(entry.amount), true]);
      details.push(["Details", d.subtitle]);
      label = "Bonus received";
      break;

    case "sms_fee":
      breakdown.push(["SMS alert", formatNaira(entry.amount), true]);
      details.push([
        "Why",
        "You get an SMS for every transaction. Turn it off in Settings → Notifications.",
      ]);
      label = "SMS alert fee";
      break;
  }

  if (info?.sms_fee) breakdown.push(["SMS alert fee (charged after)", minus(info.sms_fee)]);
  if (info?.balance_after != null) {
    breakdown.push(["Wallet balance after", formatNaira(info.balance_after)]);
  }
  if (
    entry.narration &&
    !["funding", "withdrawal", "reversal", "referral_reward", "sms_fee"].includes(entry.type)
  ) {
    details.push(["Note", entry.narration]);
  }
  details.push(["Date", formatDate(entry.created_at)]);
  details.push(["Reference", entry.reference]);

  return { label, amount, incoming: d.incoming, status, breakdown, details };
}

/** Renders the receipt to an A4 PDF and opens the share sheet. */
export async function shareReceiptPdf(
  entry: Transaction,
  me: string | undefined,
  info?: ReceiptInfo | null,
) {
  const m = receiptModel(entry, me, info);
  const table = (rows: ReceiptRow[]) =>
    rows
      .map(
        ([k, v, strong]) =>
          `<tr class="${strong ? "strong" : ""}"><td class="k">${escape(k)}</td><td class="v">${escape(v)}</td></tr>`,
      )
      .join("");

  const html = `<!doctype html><html><head><meta charset="utf-8" />
  <style>
    body { font-family: -apple-system, Roboto, Helvetica, sans-serif; color: #1a1714; padding: 40px; }
    .card { max-width: 440px; margin: 0 auto; border: 1px solid #e4e1dc; border-radius: 20px; padding: 32px; }
    .brand { font-weight: 900; font-size: 20px; color: #1a1714; letter-spacing: -0.3px; }
    .stripe { height: 6px; background: #f39200; margin: 10px -32px 0; }
    .label { color: #6b645c; font-size: 13px; margin-top: 28px; }
    .amount { font-size: 36px; font-weight: 800; letter-spacing: -1px; margin: 4px 0 6px; }
    .status { display: inline-block; font-size: 12px; font-weight: 700; padding: 3px 10px; border-radius: 99px; background: #fdebd0; color: #935706; }
    h2 { font-size: 12px; text-transform: uppercase; letter-spacing: 0.6px; color: #6b645c; margin: 26px 0 4px; }
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    td { padding: 9px 0; border-top: 1px solid #f0ede8; vertical-align: top; }
    .k { color: #6b645c; } .v { text-align: right; font-weight: 600; }
    tr.strong td { font-weight: 800; color: #1a1714; }
    .foot { color: #8a837b; font-size: 11px; margin-top: 24px; text-align: center; line-height: 1.5; }
  </style></head><body><div class="card">
    <div class="brand">paypadi</div>
    <div class="stripe"></div>
    <div class="label">${escape(m.label)}</div>
    <div class="amount">${formatNaira(m.amount)}</div>
    <div class="status">${escape(m.status.text)}</div>
    <h2>Money breakdown</h2>
    <table>${table(m.breakdown)}</table>
    <h2>Details</h2>
    <table>${table(m.details)}</table>
    <div class="foot">Transaction receipt · Generated ${escape(formatDate(new Date().toISOString()))}<br/>Funds held with Paystack, a licensed payment provider.</div>
  </div></body></html>`;

  const { uri } = await Print.printToFileAsync({ html, width: 595, height: 842 });
  await Sharing.shareAsync(uri, {
    mimeType: "application/pdf",
    UTI: "com.adobe.pdf",
    dialogTitle: `Receipt ${entry.reference}`,
  });
}
