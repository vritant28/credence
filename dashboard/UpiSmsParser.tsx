"use client";
import { useState } from "react";
import {
  MessageSquareText,
  Sparkles,
  CheckCircle2,
  Loader2,
  Plus,
  X,
} from "lucide-react";
import { Category, Transaction, TransactionType, formatINR } from "@/lib/finance";

interface ParsedItem {
  title: string;
  amount: number;
  type: TransactionType;
  category: Category;
  date: string;
  paymentMode: string;
}

interface UpiSmsParserProps {
  onImportTransactions: (items: Omit<Transaction, "id">[]) => void;
}

const SAMPLE_SMS_PRESETS = [
  {
    label: "Swiggy UPI (₹640)",
    text: "HDFC Bank: Rs. 640.00 debited from A/c **4821 on 20-Dec-26 to VPA swiggy@okaxis (UPI Ref 6354129801).",
  },
  {
    label: "Myntra Spend (₹4,299)",
    text: "ICICI Bank Acct XX901 debited for Rs 4,299.00 on 20-Dec-26; MYNTRA DESIGNS credited via UPI.",
  },
  {
    label: "Netflix Auto-Pay (₹649)",
    text: "SBI Alert: Auto-debit of INR 649.00 via UPI Autopay towards NETFLIX.COM subscription successful.",
  },
  {
    label: "Batch: 3 UPI Alerts",
    text: [
      "HDFC Bank: Rs. 485.00 debited from A/c **4821 to VPA zepto@ybl via UPI.",
      "Axis Bank: INR 260 spent on UBER INDIA via UPI Ref 78123901.",
      "HDFC Bank: A/c **4821 credited by Rs 4,500.00 via IMPS from Freelance Client.",
    ].join("\n"),
  },
];

export function UpiSmsParser({ onImportTransactions }: UpiSmsParserProps) {
  const [smsText, setSmsText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [engineLabel, setEngineLabel] = useState("");
  const [preview, setPreview] = useState<ParsedItem[]>([]);
  const [justImportedCount, setJustImportedCount] = useState(0);

  async function handleParse(overrideText?: string) {
    const textToParse = (overrideText ?? smsText).trim();
    if (!textToParse || loading) return;

    setLoading(true);
    setError("");
    setJustImportedCount(0);

    try {
      const res = await fetch("/api/parse-sms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ smsText: textToParse }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Could not extract transactions from that SMS.");
        setPreview([]);
      } else {
        setPreview(data.transactions || []);
        setEngineLabel(data.engine || "Credence AI");
      }
    } catch {
      setError("Network error reaching /api/parse-sms. Make sure npm run dev is running.");
    } finally {
      setLoading(false);
    }
  }

  function handleConfirmImport() {
    if (preview.length === 0) return;
    onImportTransactions(
      preview.map(({ title, amount, type, category, date }) => ({
        title,
        amount,
        type,
        category,
        date,
      }))
    );
    setJustImportedCount(preview.length);
    setPreview([]);
    setSmsText("");
  }

  return (
    <div className="rounded-3xl bg-white p-6 ring-1 ring-ink/10">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-iris/10 text-iris">
            <MessageSquareText size={19} />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-lg font-bold text-ink">
                Magic UPI & Bank SMS Auto-Parser
              </h2>
              <span className="rounded-full bg-iris/10 px-2.5 py-0.5 text-[11px] font-semibold text-iris">
                Zero Manual Entry
              </span>
            </div>
            <p className="mt-0.5 text-xs text-ink/60">
              Paste any Indian bank or UPI SMS alert (or tap a sample below) — Credence AI extracts merchant, ₹ amount, and category automatically.
            </p>
          </div>
        </div>
      </div>

      {/* 1-Click Sample SMS Chips */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-ink/50">Try real SMS:</span>
        {SAMPLE_SMS_PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            disabled={loading}
            onClick={() => {
              setSmsText(preset.text);
              handleParse(preset.text);
            }}
            className="rounded-full bg-paper px-3 py-1.5 text-xs font-semibold text-ink ring-1 ring-ink/10 transition hover:bg-iris hover:text-white disabled:opacity-50"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Textarea + Action */}
      <div className="mt-3.5 space-y-2.5">
        <textarea
          rows={3}
          value={smsText}
          onChange={(e) => setSmsText(e.target.value)}
          placeholder='Paste bank/UPI SMS here, e.g. "HDFC Bank: Rs. 640.00 debited to VPA swiggy@okaxis via UPI..."'
          className="w-full rounded-2xl bg-paper/75 px-4 py-3 text-sm text-ink placeholder:text-ink/40 ring-1 ring-ink/15 focus:bg-white focus:outline-none focus:ring-2 focus:ring-iris"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] text-ink/50">
            Supports HDFC, SBI, ICICI, Axis, GPay, PhonePe, Paytm & batch multi-line SMS
          </span>
          <button
            type="button"
            disabled={loading || !smsText.trim()}
            onClick={() => handleParse()}
            className="inline-flex items-center gap-2 rounded-full bg-iris px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-ink disabled:opacity-45"
          >
            {loading ? (
              <>
                <Loader2 size={14} className="animate-spin" /> Extracting…
              </>
            ) : (
              <>
                <Sparkles size={14} /> Extract with Credence AI
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <p className="mt-3 rounded-2xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 ring-1 ring-rose-200">
          {error}
        </p>
      )}

      {justImportedCount > 0 && (
        <div className="mt-3 flex items-center gap-2 rounded-2xl bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
          <CheckCircle2 size={15} className="shrink-0 text-emerald-600" />
          Added {justImportedCount} parsed{" "}
          {justImportedCount === 1 ? "transaction" : "transactions"}! Your Health Score, charts, and AI Assistant updated live.
        </div>
      )}

      {/* Extracted Preview Card */}
      {preview.length > 0 && (
        <div className="mt-4 rounded-2xl border border-iris/25 bg-paper p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-ink">
                Detected {preview.length}{" "}
                {preview.length === 1 ? "Transaction" : "Transactions"}
              </p>
              <p className="text-[11px] text-ink/55">Powered by {engineLabel}</p>
            </div>
            <button
              type="button"
              onClick={() => setPreview([])}
              aria-label="Dismiss preview"
              className="rounded-lg p-1 text-ink/40 hover:bg-white hover:text-ink"
            >
              <X size={15} />
            </button>
          </div>

          <div className="mt-3 space-y-2">
            {preview.map((item, idx) => (
              <div
                key={`${item.title}-${idx}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-3.5 py-2.5 text-sm ring-1 ring-ink/10"
              >
                <div>
                  <p className="font-semibold text-ink">{item.title}</p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-ink/60">
                    <span className="rounded-full bg-paper px-2 py-0.5 font-semibold text-iris">
                      {item.category}
                    </span>
                    <span>{item.paymentMode}</span>
                    <span>· {item.date}</span>
                  </div>
                </div>
                <span
                  className={`font-display text-base font-bold ${
                    item.type === "income" ? "text-emerald-600" : "text-ink"
                  }`}
                >
                  {item.type === "income" ? "+" : "−"}
                  {formatINR(item.amount)}
                </span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleConfirmImport}
            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-ink px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-iris"
          >
            <Plus size={14} /> Add{" "}
            {preview.length === 1
              ? "Transaction"
              : `All ${preview.length} Transactions`}{" "}
            to Live Dashboard
          </button>
        </div>
      )}
    </div>
  );
}
