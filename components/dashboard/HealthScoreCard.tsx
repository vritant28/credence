"use client";
import { ShieldAlert, Sparkles, Repeat, ArrowUpRight, Activity } from "lucide-react";
import { FinancialSummary, formatINR } from "@/lib/finance";

interface HealthScoreCardProps {
  summary: FinancialSummary;
  onAskAi: (prompt: string) => void;
}

export function HealthScoreCard({ summary, onAskAi }: HealthScoreCardProps) {
  const { healthScore, subscriptionLeaks } = summary;

  const strokeColor =
    healthScore.score >= 80
      ? "#10B981"
      : healthScore.score >= 65
      ? "#60A5FA"
      : healthScore.score >= 45
      ? "#F59E0B"
      : "#F43F5E";

  const badgeStyle =
    healthScore.score >= 80
      ? "bg-emerald-400/20 text-emerald-300 ring-emerald-400/30"
      : healthScore.score >= 65
      ? "bg-sky-400/20 text-sky-200 ring-sky-400/30"
      : healthScore.score >= 45
      ? "bg-amber-400/20 text-amber-200 ring-amber-400/30"
      : "bg-rose-400/20 text-rose-200 ring-rose-400/30";

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - healthScore.score / 100);

  return (
    <div className="grid gap-4 lg:grid-cols-[1.45fr_1fr]">
      {/* Left: Credence Health Score (0-100) */}
      <div className="relative overflow-hidden rounded-3xl bg-ink p-6 text-white shadow-xl shadow-ink/15">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full bg-iris/30 blur-2xl"
        />

        <div className="relative flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity size={17} className="text-mint" />
            <h2 className="font-display text-base font-bold">
              Credence Financial Health Score
            </h2>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${badgeStyle}`}
          >
            {healthScore.label}
          </span>
        </div>

        <div className="relative mt-5 grid items-center gap-6 sm:grid-cols-[140px_1fr]">
          {/* Animated Radial Score Ring */}
          <div className="relative mx-auto flex h-32 w-32 items-center justify-center">
            <svg viewBox="0 0 132 132" className="h-full w-full -rotate-90">
              <circle
                cx="66"
                cy="66"
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="12"
              />
              <circle
                cx="66"
                cy="66"
                r={radius}
                fill="none"
                stroke={strokeColor}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-700"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-3xl font-bold leading-none">
                {healthScore.score}
              </span>
              <span className="mt-1 text-[11px] text-white/60">out of 100</span>
            </div>
          </div>

          {/* 3 Deterministic Pillars */}
          <div className="space-y-3">
            {[
              {
                label: "Savings Discipline",
                val: healthScore.savingsScore,
                max: 40,
                color: "bg-emerald-400",
              },
              {
                label: "Budget Control",
                val: healthScore.budgetScore,
                max: 35,
                color: "bg-mint",
              },
              {
                label: "Resilience & Goals",
                val: healthScore.resilienceScore,
                max: 25,
                color: "bg-sky-400",
              },
            ].map((p) => (
              <div key={p.label}>
                <div className="flex justify-between text-xs">
                  <span className="text-white/75">{p.label}</span>
                  <span className="font-semibold text-white">
                    {p.val}/{p.max}
                  </span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${p.color}`}
                    style={{ width: `${(p.val / p.max) * 100}%` }}
                  />
                </div>
              </div>
            ))}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5">
              <p className="text-xs text-white/75">{healthScore.topImprovement}</p>
              <button
                type="button"
                onClick={() =>
                  onAskAi(
                    `My Credence Financial Health Score is ${healthScore.score}/100. Give me a step-by-step plan to cross 80+ next month.`
                  )
                }
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-mint transition hover:bg-white hover:text-ink"
              >
                <Sparkles size={12} /> Boost with AI
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Silent Subscription Leaks Detector */}
      <div className="flex flex-col justify-between rounded-3xl bg-white p-6 ring-1 ring-ink/10">
        <div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                  subscriptionLeaks.flagged
                    ? "bg-rose-50 text-rose-600"
                    : "bg-paper text-iris"
                }`}
              >
                {subscriptionLeaks.flagged ? (
                  <ShieldAlert size={16} />
                ) : (
                  <Repeat size={16} />
                )}
              </span>
              <h2 className="font-display text-base font-bold text-ink">
                Silent Subscription Leaks
              </h2>
            </div>
            {subscriptionLeaks.flagged && (
              <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600 ring-1 ring-rose-200">
                Leak Flagged
              </span>
            )}
          </div>

          <div className="mt-4 flex items-baseline gap-2">
            <p className="font-display text-3xl font-bold text-ink">
              {formatINR(subscriptionLeaks.annualizedDrain)}
            </p>
            <span className="text-xs font-medium text-ink/55">/ year drain</span>
          </div>
          <p className="mt-1 text-xs text-ink/60">
            <strong>{formatINR(subscriptionLeaks.monthlyTotal)}/month</strong> across{" "}
            {subscriptionLeaks.items.length} recurring{" "}
            {subscriptionLeaks.items.length === 1 ? "charge" : "charges"} (
            {subscriptionLeaks.pctOfIncome}% of income)
          </p>

          {subscriptionLeaks.items.length > 0 ? (
            <ul className="mt-4 space-y-2">
              {subscriptionLeaks.items.slice(0, 3).map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between rounded-2xl bg-paper/75 px-3 py-2 text-xs"
                >
                  <span className="truncate font-medium text-ink">{item.title}</span>
                  <span className="shrink-0 font-display font-bold text-ink">
                    {formatINR(item.amount)}/mo
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 rounded-2xl bg-emerald-50/70 p-3 text-xs text-emerald-800">
              No recurring subscription leaks detected right now.
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() =>
            onAskAi(
              `Analyze my silent subscription leaks (${formatINR(
                subscriptionLeaks.monthlyTotal
              )}/month = ${formatINR(
                subscriptionLeaks.annualizedDrain
              )}/year) and tell me what I should audit or pause.`
            )
          }
          className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-2xl bg-paper px-4 py-2.5 text-xs font-semibold text-iris transition hover:bg-iris hover:text-white"
        >
          Audit Subscriptions with Credence AI <ArrowUpRight size={14} />
        </button>
      </div>
    </div>
  );
}
