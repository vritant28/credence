"use client";
import { FormEvent, useState } from "react";
import { Target, Plus, Trash2 } from "lucide-react";
import { SavingsGoal, formatINR } from "@/lib/finance";

interface SavingsGoalsProps {
  goals: SavingsGoal[];
  monthlyBalance: number;
  onAddGoal: (name: string, target: number, saved: number) => void;
  onContributeGoal: (id: string, delta: number) => void;
  onDeleteGoal: (id: string) => void;
}

export function SavingsGoals({
  goals,
  monthlyBalance,
  onAddGoal,
  onContributeGoal,
  onDeleteGoal,
}: SavingsGoalsProps) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [saved, setSaved] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const targetNum = Number(target);
    const savedNum = Number(saved) || 0;
    if (!name.trim() || targetNum <= 0) return;
    onAddGoal(name.trim(), targetNum, Math.max(0, savedNum));
    setName("");
    setTarget("");
    setSaved("");
    setShowForm(false);
  }

  return (
    <div className="rounded-3xl bg-white p-6 ring-1 ring-ink/10">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Target size={18} className="text-iris" />
          <h2 className="font-display text-lg font-bold text-ink">Savings Goals</h2>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center gap-1 rounded-full bg-paper px-3 py-1.5 text-xs font-semibold text-iris hover:bg-iris hover:text-white transition"
        >
          <Plus size={14} /> New Goal
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-4 grid gap-2.5 rounded-2xl bg-paper p-3.5 sm:grid-cols-4"
        >
          <input
            type="text"
            placeholder="Goal name (e.g. MacBook)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-ink/15 sm:col-span-2"
          />
          <input
            type="number"
            placeholder="Target ₹"
            min={500}
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            required
            className="rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-ink/15"
          />
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="Saved ₹"
              min={0}
              value={saved}
              onChange={(e) => setSaved(e.target.value)}
              className="w-full rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-ink/15"
            />
            <button
              type="submit"
              className="rounded-xl bg-iris px-3.5 py-2 text-xs font-semibold text-white hover:bg-ink"
            >
              Add
            </button>
          </div>
        </form>
      )}

      <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
        {goals.map((g) => {
          const pct = Math.min(100, Math.round((g.saved / Math.max(1, g.target)) * 100));
          const remaining = Math.max(0, g.target - g.saved);
          const monthsNeeded =
            remaining === 0
              ? 0
              : monthlyBalance > 0
              ? Math.ceil(remaining / monthlyBalance)
              : null;

          return (
            <div
              key={g.id}
              className="flex flex-col justify-between rounded-2xl bg-paper/70 p-4 ring-1 ring-ink/10"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm font-bold text-ink">{g.name}</h3>
                    <p className="mt-0.5 text-xs text-ink/60">
                      {formatINR(g.saved)} of {formatINR(g.target)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteGoal(g.id)}
                    aria-label={`Delete ${g.name}`}
                    className="rounded-lg p-1 text-ink/35 hover:bg-white hover:text-rose-600"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <div className="mt-3 h-2 overflow-hidden rounded-full bg-white">
                  <div
                    className="h-full rounded-full bg-iris transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="text-ink/60">
                  {remaining === 0
                    ? "Goal reached!"
                    : monthsNeeded
                    ? `~${monthsNeeded} mo at current surplus`
                    : "Increase savings to estimate"}
                </span>
                <button
                  type="button"
                  onClick={() => onContributeGoal(g.id, 1000)}
                  disabled={remaining === 0}
                  className="rounded-full bg-white px-2.5 py-1 font-semibold text-iris ring-1 ring-ink/10 hover:bg-iris hover:text-white disabled:opacity-40 transition"
                >
                  + ₹1,000
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
