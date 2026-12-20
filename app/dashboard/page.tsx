"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  RotateCcw,
  ArrowLeft,
  AlertCircle,
  Lock,
  Sparkles,
} from "lucide-react";
import { Logo } from "@/components/Chrome";
import { SummaryCards } from "@/components/dashboard/SummaryCards";
import { HealthScoreCard } from "@/components/dashboard/HealthScoreCard";
import { UpiSmsParser } from "@/components/dashboard/UpiSmsParser";
import { SpendingChart } from "@/components/dashboard/SpendingChart";
import { SavingsGoals } from "@/components/dashboard/SavingsGoals";
import { TransactionManager } from "@/components/dashboard/TransactionManager";
import { AiAssistant } from "@/components/dashboard/AiAssistant";
import {
  BudgetLimits,
  Category,
  DEFAULT_BUDGETS,
  SAMPLE_GOALS,
  SAMPLE_TRANSACTIONS,
  SavingsGoal,
  Transaction,
  calculateFinancialSummary,
  loadBudgets,
  loadGoals,
  loadTransactions,
  resetAllDemoData,
  saveBudgets,
  saveGoals,
  saveTransactions,
} from "@/lib/finance";

export default function DashboardPage() {
  const [transactions, setTransactions] =
    useState<Transaction[]>(SAMPLE_TRANSACTIONS);
  const [goals, setGoals] = useState<SavingsGoal[]>(SAMPLE_GOALS);
  const [budgets, setBudgets] = useState<BudgetLimits>(DEFAULT_BUDGETS);
  const [hydrated, setHydrated] = useState(false);
  const [externalPrompt, setExternalPrompt] = useState<{
    id: number;
    text: string;
  } | null>(null);

  useEffect(() => {
    setTransactions(loadTransactions());
    setGoals(loadGoals());
    setBudgets(loadBudgets());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveTransactions(transactions);
  }, [transactions, hydrated]);

  useEffect(() => {
    if (hydrated) saveGoals(goals);
  }, [goals, hydrated]);

  useEffect(() => {
    if (hydrated) saveBudgets(budgets);
  }, [budgets, hydrated]);

  const summary = useMemo(
    () => calculateFinancialSummary(transactions, budgets, goals),
    [transactions, budgets, goals]
  );

  function handleAddTransaction(tx: Omit<Transaction, "id">) {
    const newTx: Transaction = {
      ...tx,
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setTransactions((prev) => [newTx, ...prev]);
  }

  function handleImportSmsTransactions(items: Omit<Transaction, "id">[]) {
    const now = Date.now();
    const newTxs: Transaction[] = items.map((tx, idx) => ({
      ...tx,
      id: `sms-${now}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
    }));
    setTransactions((prev) => [...newTxs, ...prev]);
  }

  function handleDeleteTransaction(id: string) {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  }

  function handleUpdateBudget(category: Category, limit: number) {
    setBudgets((prev) => ({ ...prev, [category]: limit }));
  }

  function handleAddGoal(name: string, target: number, saved: number) {
    setGoals((prev) => [
      ...prev,
      { id: `goal-${Date.now()}`, name, target, saved },
    ]);
  }

  function handleContributeGoal(id: string, delta: number) {
    setGoals((prev) =>
      prev.map((g) =>
        g.id === id
          ? { ...g, saved: Math.min(g.target, g.saved + delta) }
          : g
      )
    );
  }

  function handleDeleteGoal(id: string) {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  }

  function handleResetDemo() {
    const fresh = resetAllDemoData();
    setTransactions(fresh.transactions);
    setGoals(fresh.goals);
    setBudgets(fresh.budgets);
  }

  function handleAskAiFromCard(promptText: string) {
    setExternalPrompt({ id: Date.now(), text: promptText });
    const el = document.getElementById("credence-ai-panel");
    if (el && window.innerWidth < 1024) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 border-b border-ink/10 bg-white/90 px-5 backdrop-blur">
        <div className="wrap flex h-16 items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="hidden items-center gap-1 rounded-full bg-paper px-3 py-1 text-xs font-semibold text-iris ring-1 ring-iris/20 sm:inline-flex">
              <Sparkles size={12} /> Live Prototype
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1.5 rounded-full bg-paper px-3.5 py-2 text-xs font-semibold text-ink/75 ring-1 ring-ink/10 transition hover:bg-ink hover:text-white"
              title="Reset back to Rahul's ₹35,000/month demo data"
            >
              <RotateCcw size={13} /> Reset Demo
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-ink ring-1 ring-ink/15 transition hover:border-iris hover:text-iris"
            >
              <ArrowLeft size={13} /> Home
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="wrap px-5 py-7">
        {/* Welcome Row */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-iris">
              Personal Finance Intelligence · Demo Profile: Rahul (India)
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-ink md:text-3xl">
              Your Monthly Financial Command Center
            </h1>
          </div>
          <p className="text-xs text-ink/55">
            Synthetic demo data saved locally in your browser · No bank login required
          </p>
        </div>

        {/* Deterministic Alerts Strip */}
        {summary.alerts.length > 0 && (
          <div className="mb-6 flex flex-wrap items-center gap-2 rounded-2xl bg-amber-50/90 px-4 py-3 text-xs text-amber-950 ring-1 ring-amber-200">
            <AlertCircle size={16} className="shrink-0 text-amber-600" />
            <span className="font-semibold">Live Signals:</span>
            <span className="text-amber-900/90">
              {summary.alerts.slice(0, 2).join("  •  ")}
            </span>
          </div>
        )}

        {/* KPI Cards */}
        <SummaryCards summary={summary} />

        {/* Feature #3: Credence Financial Health Score (0-100) + Silent Subscription Leaks */}
        <div className="mt-6">
          <HealthScoreCard summary={summary} onAskAi={handleAskAiFromCard} />
        </div>

        {/* Two-Column Interactive Workspace */}
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.45fr_1fr]">
          <div className="space-y-6">
            {/* Feature #1: Magic UPI & Bank SMS Auto-Parser */}
            <UpiSmsParser onImportTransactions={handleImportSmsTransactions} />

            <SpendingChart
              summary={summary}
              budgets={budgets}
              onUpdateBudget={handleUpdateBudget}
            />
            <TransactionManager
              transactions={transactions}
              onAdd={handleAddTransaction}
              onDelete={handleDeleteTransaction}
            />
            <SavingsGoals
              goals={goals}
              monthlyBalance={summary.balance}
              onAddGoal={handleAddGoal}
              onContributeGoal={handleContributeGoal}
              onDeleteGoal={handleDeleteGoal}
            />

            {/* Investing Coming Soon Banner */}
            <div className="relative overflow-hidden rounded-3xl bg-ink p-6 text-white">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1 font-display text-[11px] font-bold text-ink">
                    <Lock size={11} /> COMING SOON
                  </span>
                  <h3 className="mt-2 font-display text-lg font-bold">
                    Investing Intelligence
                  </h3>
                  <p className="mt-1 max-w-lg text-xs text-white/70">
                    Personalized SIP insights, portfolio clarity, and risk awareness are currently in development and not active in this MVP.
                  </p>
                </div>
                <Link
                  href="/#waitlist"
                  className="rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white ring-1 ring-white/20 transition hover:bg-white hover:text-ink"
                >
                  Notify Me
                </Link>
              </div>
            </div>
          </div>

          {/* Right Column: Live AI Assistant */}
          <AiAssistant
            summary={summary}
            transactions={transactions}
            goals={goals}
            externalPrompt={externalPrompt}
          />
        </div>
      </main>
    </div>
  );
}
