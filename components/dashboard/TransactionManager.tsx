"use client";
import { FormEvent, useState } from "react";
import { PlusCircle, Trash2, Zap } from "lucide-react";
import {
  Category,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  Transaction,
  TransactionType,
  formatINR,
} from "@/lib/finance";

interface TransactionManagerProps {
  transactions: Transaction[];
  onAdd: (tx: Omit<Transaction, "id">) => void;
  onDelete: (id: string) => void;
}

const QUICK_PRESETS: Omit<Transaction, "id" | "date">[] = [
  { title: "Zomato Dinner Order", amount: 550, type: "expense", category: "Food & Dining" },
  { title: "Weekend Mall Shopping", amount: 6000, type: "expense", category: "Shopping" },
  { title: "Freelance Design Gig", amount: 5000, type: "income", category: "Freelance" },
];

export function TransactionManager({
  transactions,
  onAdd,
  onDelete,
}: TransactionManagerProps) {
  const [type, setType] = useState<TransactionType>("expense");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<Category>("Food & Dining");
  const [filter, setFilter] = useState<"all" | "income" | "expense">("all");

  const categories = type === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  function handleTypeSwitch(nextType: TransactionType) {
    setType(nextType);
    setCategory(nextType === "expense" ? "Food & Dining" : "Salary");
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!title.trim() || numericAmount <= 0) return;

    onAdd({
      title: title.trim(),
      amount: Math.round(numericAmount),
      type,
      category,
      date: new Date().toISOString().slice(0, 10),
    });

    setTitle("");
    setAmount("");
  }

  const filtered = transactions.filter((t) =>
    filter === "all" ? true : t.type === filter
  );

  return (
    <div className="rounded-3xl bg-white p-6 ring-1 ring-ink/10">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-bold text-ink">
            Transactions
          </h2>
          <p className="text-xs text-ink/60">
            Add income or expenses — every KPI, chart, and AI insight updates immediately
          </p>
        </div>

        <div className="inline-flex rounded-full bg-paper p-1 text-xs font-semibold">
          {(["all", "expense", "income"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full px-3 py-1 capitalize transition ${
                filter === f ? "bg-ink text-white" : "text-ink/60 hover:text-ink"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Add Transaction Form */}
      <form
        onSubmit={handleSubmit}
        className="mt-4 rounded-2xl bg-paper/75 p-4 ring-1 ring-ink/10"
      >
        <div className="mb-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleTypeSwitch("expense")}
            className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
              type === "expense"
                ? "bg-rose-600 text-white"
                : "bg-white text-ink/65 ring-1 ring-ink/10"
            }`}
          >
            − Expense
          </button>
          <button
            type="button"
            onClick={() => handleTypeSwitch("income")}
            className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
              type === "income"
                ? "bg-emerald-600 text-white"
                : "bg-white text-ink/65 ring-1 ring-ink/10"
            }`}
          >
            + Income
          </button>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-12">
          <input
            type="text"
            placeholder={
              type === "expense"
                ? "Description (e.g. Swiggy dinner, UPI rent)"
                : "Source (e.g. Salary, Freelance)"
            }
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="rounded-xl bg-white px-3.5 py-2.5 text-sm ring-1 ring-ink/15 sm:col-span-5"
          />
          <input
            type="number"
            placeholder="Amount (₹)"
            min={1}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            className="rounded-xl bg-white px-3.5 py-2.5 text-sm ring-1 ring-ink/15 sm:col-span-2"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
            className="rounded-xl bg-white px-3 py-2.5 text-sm ring-1 ring-ink/15 sm:col-span-3"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-iris px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink sm:col-span-2"
          >
            <PlusCircle size={16} /> Add
          </button>
        </div>

        {/* 1-Click Live Pitch Presets */}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 font-semibold text-ink/55">
            <Zap size={12} className="text-iris" /> Quick add:
          </span>
          {QUICK_PRESETS.map((p) => (
            <button
              key={p.title}
              type="button"
              onClick={() =>
                onAdd({
                  ...p,
                  date: new Date().toISOString().slice(0, 10),
                })
              }
              className="rounded-full bg-white px-3 py-1 text-ink/75 ring-1 ring-ink/15 transition hover:border-iris hover:text-iris"
            >
              {p.type === "income" ? "+" : "−"} {formatINR(p.amount)} {p.title}
            </button>
          ))}
        </div>
      </form>

      {/* Transaction History List */}
      <div className="mt-4 max-h-80 divide-y divide-ink/10 overflow-y-auto pr-1">
        {filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-ink/50">
            No transactions match this filter.
          </p>
        ) : (
          filtered.map((tx) => (
            <div
              key={tx.id}
              className="flex items-center justify-between gap-3 py-3 text-sm"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-ink">{tx.title}</p>
                <p className="text-xs text-ink/55">
                  {tx.category} · {tx.date}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span
                  className={`font-display font-bold ${
                    tx.type === "income" ? "text-emerald-600" : "text-ink"
                  }`}
                >
                  {tx.type === "income" ? "+" : "−"}
                  {formatINR(tx.amount)}
                </span>
                <button
                  type="button"
                  onClick={() => onDelete(tx.id)}
                  aria-label={`Delete ${tx.title}`}
                  className="rounded-lg p-1.5 text-ink/35 transition hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
