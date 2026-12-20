import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import type { Category, TransactionType } from "@/lib/finance";

const MODELS_TO_TRY = ["gemini-2.5-flash-lite", "gemini-2.5-flash"];

const VALID_CATEGORIES: Category[] = [
  "Salary",
  "Freelance",
  "Rent",
  "Food & Dining",
  "Shopping",
  "Transport",
  "Subscriptions",
  "Bills & Utilities",
  "Other",
];

interface ParsedSmsTransaction {
  title: string;
  amount: number;
  type: TransactionType;
  category: Category;
  date: string;
  paymentMode: string;
}

function normalizeCategory(raw: string, type: TransactionType): Category {
  const found = VALID_CATEGORIES.find(
    (c) => c.toLowerCase() === String(raw || "").trim().toLowerCase()
  );
  if (found) return found;
  return type === "income" ? "Freelance" : "Other";
}

function guessCategoryFromText(text: string, type: TransactionType): Category {
  const t = text.toLowerCase();
  if (type === "income") {
    if (t.includes("salary") || t.includes("payroll")) return "Salary";
    return "Freelance";
  }
  if (/(swiggy|zomato|blinkit|zepto|starbucks|cafe|dominos|kfc|mcdonald|restaurant|dining|grocer|instamart|bigbasket)/.test(t)) {
    return "Food & Dining";
  }
  if (/(myntra|amazon|flipkart|ajio|nykaa|zara|mall|store|shopping|meesho|croma)/.test(t)) {
    return "Shopping";
  }
  if (/(netflix|spotify|hotstar|prime|youtube|gym|cult|autopay|auto-debit|subscription|icloud|apple)/.test(t)) {
    return "Subscriptions";
  }
  if (/(uber|ola|rapido|metro|irctc|petrol|fuel|fastag|indigo|flight|cab)/.test(t)) {
    return "Transport";
  }
  if (/(rent|nobroker|landlord|pg |flat|housing)/.test(t)) {
    return "Rent";
  }
  if (/(electricity|bescom|wifi|wi-fi|airtel|jio|vi |broadband|water|gas|recharge|bill)/.test(t)) {
    return "Bills & Utilities";
  }
  return "Other";
}

function extractMerchantTitle(line: string, category: Category, type: TransactionType): string {
  const knownMerchants: [RegExp, string][] = [
    [/swiggy/i, "Swiggy Order (UPI)"],
    [/zomato/i, "Zomato Delivery (UPI)"],
    [/blinkit/i, "Blinkit Groceries (UPI)"],
    [/zepto/i, "Zepto Quick Delivery (UPI)"],
    [/myntra/i, "Myntra Shopping (UPI)"],
    [/amazon/i, "Amazon Purchase (UPI)"],
    [/flipkart/i, "Flipkart Order (UPI)"],
    [/netflix/i, "Netflix Auto-Pay Subscription"],
    [/spotify/i, "Spotify Premium Auto-Pay"],
    [/hotstar|jiohotstar/i, "JioHotstar Subscription"],
    [/uber/i, "Uber Ride (UPI)"],
    [/rapido/i, "Rapido Ride (UPI)"],
    [/ola/i, "Ola Cab (UPI)"],
    [/airtel/i, "Airtel Mobile / Broadband Bill"],
    [/jio/i, "Jio Fiber / Recharge"],
    [/bescom|electricity/i, "Electricity Bill (UPI)"],
    [/salary/i, "Monthly Salary Credit"],
    [/freelance|client|invoice/i, "Freelance Client Payment (IMPS)"],
    [/rent|nobroker/i, "Monthly Rent (UPI)"],
  ];

  for (const [pattern, label] of knownMerchants) {
    if (pattern.test(line)) return label;
  }

  const vpaMatch = line.match(/(?:to|towards|at|by|from)\s+(?:VPA\s+)?([A-Za-z0-9._&-]{2,28})/i);
  if (vpaMatch && vpaMatch[1]) {
    const cleaned = vpaMatch[1].replace(/@.*$/, "").replace(/[._-]+/g, " ").trim();
    if (cleaned.length >= 2 && !/^(a\/c|acct|account|rs|inr|upi)$/i.test(cleaned)) {
      const titled = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
      return `${titled} (${type === "income" ? "Credit" : "UPI"})`;
    }
  }

  return type === "income" ? `${category} Credit` : `${category} UPI Spend`;
}

// Deterministic fallback parser for Indian Bank & UPI SMS alerts
function fallbackParseSms(smsText: string): ParsedSmsTransaction[] {
  const today = new Date().toISOString().slice(0, 10);
  const chunks = smsText
    .split(/\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 8);

  const results: ParsedSmsTransaction[] = [];

  for (const line of chunks) {
    const amountMatch = line.match(
      /(?:rs\.?|inr|₹)\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)/i
    );
    if (!amountMatch) continue;

    const amount = Math.round(Number(amountMatch[1].replace(/,/g, "")));
    if (!Number.isFinite(amount) || amount <= 0) continue;

    const isDebit =
      /(debited|spent|paid|sent|auto-debit|autopay|deducted|purchase|dr\b)/i.test(line);
    const isCredit =
      /(credited|received|deposited|refund|salary|cr\b)/i.test(line) && !isDebit;

    const type: TransactionType = isCredit ? "income" : "expense";
    const category = guessCategoryFromText(line, type);
    const title = extractMerchantTitle(line, category, type);
    const paymentMode = /autopay|auto-debit/i.test(line)
      ? "UPI Autopay"
      : /imps|neft/i.test(line)
      ? "IMPS/NEFT"
      : /card|credit card|debit card/i.test(line)
      ? "Card"
      : "UPI";

    results.push({
      title,
      amount,
      type,
      category,
      date: today,
      paymentMode,
    });
  }

  return results;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const smsText = String(body?.smsText ?? "").trim();

    if (!smsText || smsText.length < 6) {
      return NextResponse.json(
        { error: "Paste at least one bank or UPI SMS alert to parse." },
        { status: 400 }
      );
    }

    const today = new Date().toISOString().slice(0, 10);
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (apiKey) {
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `Extract every financial transaction from the following Indian bank/UPI SMS message(s).
Return ONLY valid JSON matching this exact structure (no markdown fences, no commentary):
{
  "transactions": [
    {
      "title": "Short clean merchant/description (e.g. Swiggy Order (UPI), Netflix Auto-Pay)",
      "amount": 640,
      "type": "expense",
      "category": "Food & Dining",
      "date": "${today}",
      "paymentMode": "UPI"
    }
  ]
}
Rules:
- "amount" must be a positive integer in INR (round decimals).
- "type" must be either "expense" (debited/paid/spent/auto-debit) or "income" (credited/received/salary/refund).
- "category" MUST be one of: ${VALID_CATEGORIES.join(", ")}.
- If multiple SMS messages are present, return an object for each transaction.
- If no explicit date is found, use "${today}".

SMS TEXT:
---
${smsText}
---`;

      for (const model of MODELS_TO_TRY) {
        try {
          const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
              temperature: 0.1,
              responseMimeType: "application/json",
            },
          });

          const rawText = response.text?.trim() || "";
          const jsonText = rawText
            .replace(/^```json\s*/i, "")
            .replace(/^```\s*/i, "")
            .replace(/```$/i, "")
            .trim();

          const parsed = JSON.parse(jsonText);
          const rawList = Array.isArray(parsed?.transactions) ? parsed.transactions : [];

          const cleaned: ParsedSmsTransaction[] = rawList
            .map((item: Record<string, unknown>) => {
              const amount = Math.round(Number(item?.amount));
              const type: TransactionType =
                item?.type === "income" ? "income" : "expense";
              const category = normalizeCategory(String(item?.category ?? ""), type);
              const title = String(item?.title ?? "").trim() || `${category} (${type})`;
              const paymentMode = String(item?.paymentMode ?? "UPI").trim() || "UPI";
              const date =
                typeof item?.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(item.date)
                  ? item.date
                  : today;

              return { title, amount, type, category, date, paymentMode };
            })
            .filter((t: ParsedSmsTransaction) => Number.isFinite(t.amount) && t.amount > 0);

          if (cleaned.length > 0) {
            return NextResponse.json({
              transactions: cleaned,
              engine: `Live Gemini AI (${model})`,
            });
          }
        } catch (err) {
          console.warn(`SMS parser model ${model} failed, trying fallback...`, err);
        }
      }
    }

    const fallback = fallbackParseSms(smsText);
    if (fallback.length === 0) {
      return NextResponse.json(
        {
          error:
            "Couldn't detect a rupee amount (e.g. Rs. 640 or INR 1,299) in that text. Try one of the sample UPI alerts!",
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      transactions: fallback,
      engine: "Instant SMS Regex Engine",
    });
  } catch (error) {
    console.error("Parse SMS Route Error:", error);
    return NextResponse.json(
      { error: "Unable to parse SMS right now. Please try again." },
      { status: 500 }
    );
  }
}
