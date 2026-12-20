"use client";
import { ArrowDownRight, ArrowUpRight, Wallet, Percent } from "lucide-react";
import { FinancialSummary, formatINR } from "@/lib/finance";

export function SummaryCards({ summary }: { summary: FinancialSummary }) {
  const rateColor =
    summary.savingsRate >= 20
      ? "text-emerald-600"
      : summary.savingsRate >= 10
      ? "text-amber-600"
      : "text-rose-600";

  const rateBg =
    summary.savingsRate >= 20
      ? "bg-emerald-500"
      : summary.savingsRate >= 10
      ? "bg-amber-500"
      : "bg-rose-500";

  const clampedRate = Math.max(0, Math.min(100, summary.savingsRate));

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div className="rounded-3xl bg-white p-5 ring-1 ring-ink/10">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-ink/55">
          <span>Total Income</span>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <ArrowUpRight size={16} />
          </span>
        </div>
        <p className="mt-3 font-display text-2xl font-bold text-ink md:text-3xl">
          {formatINR(summary.totalIncome)}
        </p>
        <p className="mt-1 text-xs text-ink/55">Monthly inflows tracked</p>
      </div>

      <div className="rounded-3xl bg-white p-5 ring-1 ring-ink/10">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-ink/55">
          <span>Total Expenses</span>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <ArrowDownRight size={16} />
          </span>
        </div>
        <p className="mt-3 font-display text-2xl font-bold text-ink md:text-3xl">
          {formatINR(summary.totalExpenses)}
        </p>
        <p className="mt-1 text-xs text-ink/55">
          {summary.topCategory
            ? `Top: ${summary.topCategory.category} (${summary.topCategory.percentage}%)`
            : "No expenses yet"}
        </p>
      </div>

      <div className="rounded-3xl bg-ink p-5 text-white shadow-lg shadow-ink/15">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-white/65">
          <span>Available Balance</span>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-mint">
            <Wallet size={16} />
          </span>
        </div>
        <p
          className={`mt-3 font-display text-2xl font-bold md:text-3xl ${
            summary.balance < 0 ? "text-rose-300" : "text-white"
          }`}
        >
          {formatINR(summary.balance)}
        </p>
        <p className="mt-1 text-xs text-white/65">
          {summary.balance >= 0
            ? "Available for savings & goals"
            : "Expenses exceed monthly income"}
        </p>
      </div>

      <div className="rounded-3xl bg-white p-5 ring-1 ring-ink/10">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-ink/55">
          <span>Savings Rate</span>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-paper text-iris">
            <Percent size={16} />
          </span>
        </div>
        <p className={`mt-3 font-display text-2xl font-bold md:text-3xl ${rateColor}`}>
          {summary.savingsRate}%
        </p>
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-ink/10">
          <div
            className={`h-full rounded-full transition-all duration-500 ${rateBg}`}
            style={{ width: `${Math.min(100, (clampedRate / 30) * 100)}%` }}
          />
        </div>
        <p className="mt-1 text-xs text-ink/55">Target benchmark: 20%+</p>
      </div>
    </div>
  );
}
