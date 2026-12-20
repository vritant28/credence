import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import type { FinancialSummary, SavingsGoal, Transaction } from "@/lib/finance";

const MODELS_TO_TRY = ["gemini-2.5-flash-lite", "gemini-2.5-flash"];

function inr(n: number): string {
  const sign = n < 0 ? "-" : "";
  return `${sign}₹${Math.abs(Math.round(n)).toLocaleString("en-IN")}`;
}

function buildSmartFallback(
  question: string,
  summary: FinancialSummary,
  goals: SavingsGoal[]
): string {
  const q = question.toLowerCase();
  const food = summary.categoryBreakdown.find((c) => c.category === "Food & Dining");
  const shopping = summary.categoryBreakdown.find((c) => c.category === "Shopping");
  const subs = summary.subscriptionLeaks;
  const overBudgetItems = summary.categoryBreakdown.filter((c) => c.overBudget);

  if (q.includes("score") || q.includes("health")) {
    return [
      `Your **Credence Financial Health Score** is **${summary.healthScore.score}/100 (${summary.healthScore.label})** — Savings ${summary.healthScore.savingsScore}/40, Budgets ${summary.healthScore.budgetScore}/35, Resilience ${summary.healthScore.resilienceScore}/25.`,
      `- **Fastest Score Jump:** ${summary.healthScore.topImprovement}`,
      subs.monthlyTotal > 0
        ? `- **Silent Subscription Drain:** Your recurring subscriptions cost **${inr(subs.monthlyTotal)}/mo (${inr(subs.annualizedDrain)}/year)** — cutting one unused plan boosts both cashflow and resilience.`
        : `- **Clean Subscriptions:** You have zero recurring subscription drag right now.`,
      `- **80+ Target:** Reaching a **20%+ savings rate (${inr(summary.recommended503020.savings)}/mo)** with zero over-budget categories pushes you into the Excellent zone.`,
    ].join("\n");
  }

  if (q.includes("subscription") || q.includes("leak")) {
    return [
      `Credence detected **${inr(subs.monthlyTotal)}/month** in recurring subscriptions — that adds up to **${inr(subs.annualizedDrain)}/year** (${subs.pctOfIncome}% of your income).`,
      subs.items.length > 0
        ? `- **Active Auto-Pays Found:** ${subs.items.map((i) => `${i.title} (${inr(i.amount)})`).join(", ")}.`
        : `- **Good News:** No high-cost subscription leaks were detected in your current transactions.`,
      `- **Annual Savings Opportunity:** Pausing or downgrading just 35% of recurring plans frees **${inr(Math.round(subs.annualizedDrain * 0.35))}/year**.`,
      `- **UPI Autopay Tip:** Check your PhonePe/GPay Autopay mandates once a month so free trials don't silently renew.`,
    ].join("\n");
  }

  if (q.includes("50/30/20") || q.includes("budget")) {
    return [
      `Based on your monthly income of **${inr(summary.totalIncome)}**, here is your personalized **50/30/20 budget**:`,
      `- **Needs (50% → ${inr(summary.recommended503020.needs)}):** Covers Rent, Groceries, Transport, and Bills.`,
      `- **Wants (30% → ${inr(summary.recommended503020.wants)}):** Caps Food Delivery, Shopping, Cafes, and Subscriptions.`,
      `- **Savings & Goals (20% → ${inr(summary.recommended503020.savings)}):** Automate this on salary day. You currently save **${inr(Math.max(0, summary.balance))}** (${summary.savingsRate}%).`,
      overBudgetItems.length > 0
        ? `- **Watchlist:** You are over budget in **${overBudgetItems.map((i) => i.category).join(", ")}** — tightening these first unlocks your savings target.`
        : `- **Great Discipline:** None of your categories are over their set limits right now.`,
    ].join("\n");
  }

  if (q.includes("goal") || q.includes("emergency") || q.includes("goa")) {
    const g = goals[0];
    if (g) {
      const remaining = Math.max(0, g.target - g.saved);
      const monthly = Math.max(0, summary.balance);
      const months = monthly > 0 ? Math.ceil(remaining / monthly) : null;
      return [
        `Looking at your **${g.name}** goal (**${inr(g.saved)}** saved of **${inr(g.target)}**, **${inr(remaining)}** to go):`,
        months
          ? `- **Current Pace:** At your current monthly surplus of **${inr(monthly)}**, you will hit this goal in roughly **${months} months**.`
          : `- **Current Blocker:** Your monthly balance is **${inr(summary.balance)}**, so you need to free up surplus cash first.`,
        food
          ? `- **Fastest Accelerator:** Cutting **${inr(Math.round(food.amount * 0.25))}** from Food & Dining (${inr(food.amount)}) lets you reach **${g.name}** significantly faster.`
          : `- **Quick Boost:** Trim 15–20% from discretionary spending to accelerate your timeline.`,
        `- **Automation Tip:** Move **${inr(Math.max(2000, Math.round(summary.totalIncome * 0.15)))}** into a dedicated savings bucket on the 2nd of every month.`,
      ].join("\n");
    }
  }

  if (q.includes("cut") || q.includes("3,000") || q.includes("3000") || q.includes("save more")) {
    const cutFood = food ? Math.min(1800, Math.round(food.amount * 0.25)) : 1200;
    const cutShop = shopping ? Math.min(1500, Math.round(shopping.amount * 0.35)) : 1000;
    const cutSubs = subs.monthlyTotal > 0 ? Math.min(550, Math.round(subs.monthlyTotal * 0.3)) : 400;
    const totalCut = cutFood + cutShop + cutSubs;
    return [
      `Here is a realistic **${inr(totalCut)}/month** savings plan from your **${inr(summary.totalExpenses)}** in expenses:`,
      food
        ? `- **Food & Dining (${inr(food.amount)}):** Save **${inr(cutFood)}** by swapping 3–4 weekly Swiggy/Zomato orders for home meals or Blinkit basics.`
        : `- **Daily Dining:** Save **${inr(cutFood)}** by setting a weekly UPI cap for food delivery.`,
      shopping
        ? `- **Shopping (${inr(shopping.amount)}):** Save **${inr(cutShop)}** by using a 48-hour wait rule on Myntra/Amazon impulse buys.`
        : `- **Discretionary Shopping:** Trim **${inr(cutShop)}** by pausing non-essential online orders this month.`,
      subs.monthlyTotal > 0
        ? `- **Subscriptions (${inr(subs.monthlyTotal)}/mo · ${inr(subs.annualizedDrain)}/yr):** Audit unused OTT or app mandates to reclaim **${inr(cutSubs)}/month**.`
        : `- **Recurring Bills:** Review auto-pay UPI mandates to save **${inr(cutSubs)}/month**.`,
    ].join("\n");
  }

  const targetSavings = summary.recommended503020.savings;
  const gap = Math.max(0, targetSavings - summary.balance);
  return [
    `With **${inr(summary.totalIncome)}** income and **${inr(summary.totalExpenses)}** spent, your balance is **${inr(summary.balance)}** (**${summary.savingsRate}% savings rate**, Health Score **${summary.healthScore.score}/100**).`,
    summary.topCategory
      ? `- **Biggest Cost Driver:** **${summary.topCategory.category}** takes **${inr(summary.topCategory.amount)}** (${summary.topCategory.percentage}% of expenses).`
      : `- **Overview:** Add transactions to unlock deeper category insights.`,
    overBudgetItems.length > 0
      ? `- **Budget Leaks:** You crossed your limit in **${overBudgetItems.map((i) => `${i.category} (${inr(i.amount)})`).join(", ")}** — that is the main reason savings feel tight.`
      : food
      ? `- **Lifestyle Spend:** Food & Dining is **${inr(food.amount)}** (${food.percentage}% of spending) — small UPI orders add up fast.`
      : `- **Spending Pattern:** Track recurring UPI transactions weekly to spot silent leaks.`,
    gap > 0
      ? `- **Next Action:** Trimming **${inr(gap)}** across dining and shopping moves you right up to the **20% savings mark (${inr(targetSavings)}/mo)**.`
      : `- **Strong Position:** You are already above the 20% savings benchmark—route your **${inr(summary.balance)}** surplus straight into your savings goals.`,
  ].join("\n");
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const question: string = String(body?.question ?? "").trim();
    const summary: FinancialSummary | undefined = body?.summary;
    const recentTransactions: Transaction[] = Array.isArray(body?.recentTransactions)
      ? body.recentTransactions
      : [];
    const goals: SavingsGoal[] = Array.isArray(body?.goals) ? body.goals : [];

    if (!question || !summary) {
      return NextResponse.json(
        { error: "Missing question or financial summary." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json({
        answer: buildSmartFallback(question, summary, goals),
        modelUsed: "smart-engine-no-key",
        notice: "Add GEMINI_API_KEY in .env.local to enable live Gemini AI responses.",
      });
    }

    const ai = new GoogleGenAI({ apiKey });

    const systemInstruction = `You are Credence AI, a sharp, empathetic personal finance assistant built for young professionals and students in India.
Rules:
1. ALWAYS cite the exact Indian Rupee (₹) figures, percentages, and Credence Health Score provided in the calculated summary. NEVER invent or recalculate totals.
2. Be concise, practical, and easy to scan: start with 1 crisp insight sentence, then give 3 short bullet points starting with **Bold Lead-In:**.
3. Tailor advice to Indian everyday habits (UPI, UPI Autopay, Swiggy/Zomato, Blinkit/Zepto, Myntra/Amazon, OTT subscriptions, PG/flat rent, emergency fund habits).
4. Quantify how many ₹ each concrete step saves.
5. Keep responses under 175 words so they read cleanly inside a fintech dashboard.
6. Never promise guaranteed returns or claim to provide SEBI-regulated investment advice.`;

    const categoryLines = summary.categoryBreakdown
      .map((c) => {
        const budgetInfo = c.budgetLimit
          ? ` | Budget: ${inr(c.budgetLimit)} (${c.budgetUsedPct}% used${c.overBudget ? " - OVER BUDGET" : ""})`
          : "";
        return `- ${c.category}: ${inr(c.amount)} (${c.percentage}% of expenses)${budgetInfo}`;
      })
      .join("\n");

    const recentLines = recentTransactions
      .slice(0, 12)
      .map((t) => `- [${t.type.toUpperCase()}] ${t.title} (${t.category}): ${inr(t.amount)} on ${t.date}`)
      .join("\n");

    const goalLines = goals
      .map((g) => `- ${g.name}: ${inr(g.saved)} saved of ${inr(g.target)} (${Math.round((g.saved / Math.max(1, g.target)) * 100)}%)`)
      .join("\n");

    const hs = summary.healthScore;
    const sub = summary.subscriptionLeaks;

    const userPrompt = `LIVE CALCULATED FINANCIAL SUMMARY (100% deterministic):
- Credence Financial Health Score: ${hs ? `${hs.score}/100 (${hs.label}) [Savings ${hs.savingsScore}/40, Budgets ${hs.budgetScore}/35, Resilience ${hs.resilienceScore}/25]` : "N/A"}
- Total Income: ${inr(summary.totalIncome)}
- Total Expenses: ${inr(summary.totalExpenses)}
- Available Balance: ${inr(summary.balance)}
- Savings Rate: ${summary.savingsRate}%
- Silent Subscription Leaks: ${sub ? `${inr(sub.monthlyTotal)}/month (${inr(sub.annualizedDrain)}/year, ${sub.pctOfIncome}% of income)` : "None"}
- 50/30/20 Benchmarks: Needs ${inr(summary.recommended503020.needs)} | Wants ${inr(summary.recommended503020.wants)} | Savings ${inr(summary.recommended503020.savings)}
- Active Alerts: ${summary.alerts.length ? summary.alerts.join(" | ") : "None"}

SPENDING BY CATEGORY:
${categoryLines || "No expenses recorded yet."}

SAVINGS GOALS:
${goalLines || "No savings goals set yet."}

RECENT TRANSACTIONS:
${recentLines || "None"}

USER QUESTION: "${question}"`;

    for (const model of MODELS_TO_TRY) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: userPrompt,
          config: {
            systemInstruction,
            temperature: 0.4,
          },
        });

        const answer = response.text?.trim();
        if (answer) {
          return NextResponse.json({ answer, modelUsed: model });
        }
      } catch (err) {
        console.warn(`Credence AI model ${model} unavailable, trying next...`, err);
      }
    }

    return NextResponse.json({
      answer: buildSmartFallback(question, summary, goals),
      modelUsed: "local-smart-fallback",
      notice: "Gemini API is currently busy — showing instant local analysis from your live numbers.",
    });
  } catch (error) {
    console.error("Credence AI Route Error:", error);
    return NextResponse.json(
      { error: "Unable to analyze finances right now. Please try again." },
      { status: 500 }
    );
  }
}
