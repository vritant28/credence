"use client";
import { useState } from "react";
import { PieChart, SlidersHorizontal, AlertTriangle } from "lucide-react";
import {
  BudgetLimits,
  Category,
  EXPENSE_CATEGORIES,
  FinancialSummary,
  formatINR,
} from "@/lib/finance";

interface SpendingChartProps {
  summary: FinancialSummary;
  budgets: BudgetLimits;
  onUpdateBudget: (category: Category, limit: number) => void;
}

export function SpendingChart({
  summary,
  budgets,
  onUpdateBudget,
}: SpendingChartProps) {
  const [tab, setTab] = useState<"chart" | "budgets">("chart");
  const [activeCat, setActiveCat] = useState<string | null>(null);

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  let accumulatedPct = 0;

  const activeItem = activeCat
    ? summary.categoryBreakdown.find((c) => c.category === activeCat)
    : null;

  return (
    <div className="rounded-3xl bg-white p-6 ring-1 ring-ink/10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-ink">
            Spending & Budget Intelligence
          </h2>
          <p className="text-xs text-ink/60">
            Live breakdown updated automatically from your transactions
          </p>
        </div>

        <div className="inline-flex rounded-full bg-paper p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setTab("chart")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 transition ${
              tab === "chart"
                ? "bg-ink text-white shadow-sm"
                : "text-ink/65 hover:text-ink"
            }`}
          >
            <PieChart size={14} /> Breakdown
          </button>
          <button
            type="button"
            onClick={() => setTab("budgets")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 transition ${
              tab === "budgets"
                ? "bg-ink text-white shadow-sm"
                : "text-ink/65 hover:text-ink"
            }`}
          >
            <SlidersHorizontal size={14} /> Budgets
          </button>
        </div>
      </div>

      {tab === "chart" ? (
        summary.categoryBreakdown.length === 0 ? (
          <div className="py-12 text-center text-sm text-ink/55">
            Add an expense below to see your live spending breakdown.
          </div>
        ) : (
          <div className="mt-6 grid items-center gap-6 md:grid-cols-[200px_1fr]">
            {/* Custom Responsive Interactive SVG Donut Chart */}
            <div className="relative mx-auto flex h-44 w-44 items-center justify-center">
              <svg
                viewBox="0 0 180 180"
                className="h-full w-full -rotate-90"
                role="img"
                aria-label="Category spending donut chart"
              >
                <circle
                  cx="90"
                  cy="90"
                  r={radius}
                  fill="none"
                  stroke="#EEF2FF"
                  strokeWidth="22"
                />
                {summary.categoryBreakdown.map((item) => {
                  const sliceLength = (item.percentage / 100) * circumference;
                  const dashOffset = -(accumulatedPct / 100) * circumference;
                  accumulatedPct += item.percentage;
                  const isHovered = activeCat === item.category;

                  return (
                    <circle
                      key={item.category}
                      cx="90"
                      cy="90"
                      r={radius}
                      fill="none"
                      stroke={item.color}
                      strokeWidth={isHovered ? 26 : 22}
                      strokeDasharray={`${Math.max(0, sliceLength - 1.5)} ${circumference}`}
                      strokeDashoffset={dashOffset}
                      className="cursor-pointer transition-all duration-300"
                      opacity={activeCat && !isHovered ? 0.35 : 1}
                      onMouseEnter={() => setActiveCat(item.category)}
                      onMouseLeave={() => setActiveCat(null)}
                    />
                  );
                })}
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
                <span className="text-[11px] font-medium text-ink/55">
                  {activeItem ? activeItem.category : "Total Spent"}
                </span>
                <span className="font-display text-lg font-bold text-ink">
                  {formatINR(activeItem ? activeItem.amount : summary.totalExpenses)}
                </span>
                {activeItem && (
                  <span className="text-[11px] font-semibold text-iris">
                    {activeItem.percentage}%
                  </span>
                )}
              </div>
            </div>

            {/* Category Progress List */}
            <div className="space-y-3">
              {summary.categoryBreakdown.map((item) => (
                <div
                  key={item.category}
                  onMouseEnter={() => setActiveCat(item.category)}
                  onMouseLeave={() => setActiveCat(null)}
                  className="rounded-2xl p-2 transition hover:bg-paper/70"
                >
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 font-medium text-ink">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span>{item.category}</span>
                      {item.overBudget && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-600">
                          <AlertTriangle size={10} /> Over limit
                        </span>
                      )}
                    </div>
                    <div className="text-right">
                      <span className="font-semibold text-ink">
                        {formatINR(item.amount)}
                      </span>
                      <span className="ml-2 text-xs text-ink/50">
                        {item.percentage}%
                      </span>
                    </div>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-paper">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, item.percentage)}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      ) : (
        <div className="mt-5 space-y-3.5">
          <p className="text-xs text-ink/60">
            Adjust monthly category limits below — Credence alerts you immediately when spending crosses a limit.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {EXPENSE_CATEGORIES.map((cat) => {
              const spent =
                summary.categoryBreakdown.find((c) => c.category === cat)?.amount || 0;
              const limit = budgets[cat] ?? 2000;
              const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
              const over = spent > limit;

              return (
                <div
                  key={cat}
                  className={`rounded-2xl p-3.5 ring-1 ${
                    over
                      ? "bg-rose-50/50 ring-rose-200"
                      : "bg-paper/60 ring-ink/10"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-ink">{cat}</span>
                    <div className="flex items-center gap-1 text-xs">
                      <span className="text-ink/50">Limit ₹</span>
                      <input
                        type="number"
                        min={500}
                        step={500}
                        value={limit}
                        onChange={(e) =>
                          onUpdateBudget(cat, Math.max(0, Number(e.target.value) || 0))
                        }
                        aria-label={`${cat} monthly budget limit`}
                        className="w-20 rounded-lg bg-white px-2 py-1 text-right font-semibold text-ink ring-1 ring-ink/15"
                      />
                    </div>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
                    <div
                      className={`h-full rounded-full transition-all ${
                        over ? "bg-rose-500" : pct >= 80 ? "bg-amber-500" : "bg-iris"
                      }`}
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex justify-between text-[11px]">
                    <span className="text-ink/60">
                      Spent: <strong>{formatINR(spent)}</strong>
                    </span>
                    <span className={over ? "font-semibold text-rose-600" : "text-ink/60"}>
                      {over
                        ? `${formatINR(spent - limit)} over`
                        : `${formatINR(limit - spent)} left (${pct}%)`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
