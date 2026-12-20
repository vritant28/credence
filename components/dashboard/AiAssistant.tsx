"use client";
import { FormEvent, useEffect, useRef, useState } from "react";
import { Sparkles, Send, Bot, User, Loader2, ShieldCheck } from "lucide-react";
import {
  FinancialSummary,
  SavingsGoal,
  Transaction,
  formatINR,
} from "@/lib/finance";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  meta?: string;
}

interface AiAssistantProps {
  summary: FinancialSummary;
  transactions: Transaction[];
  goals: SavingsGoal[];
  externalPrompt?: { id: number; text: string } | null;
}

const STARTER_PROMPTS = [
  "Why am I unable to save enough money this month?",
  "How do I boost my Health Score above 80?",
  "Audit my silent subscription leaks",
  "Build a 50/30/20 budget for my income",
];

function FormattedAnswer({ text }: { text: string }) {
  const lines = text.split("\n").filter((l) => l.trim().length > 0);

  const renderBold = (line: string) => {
    const parts = line.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={idx} className="font-semibold text-ink">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  };

  return (
    <div className="space-y-2 text-sm leading-relaxed text-ink/85">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          return (
            <div key={i} className="flex gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-iris" />
              <p>{renderBold(trimmed.slice(2))}</p>
            </div>
          );
        }
        return <p key={i}>{renderBold(trimmed)}</p>;
      })}
    </div>
  );
}

export function AiAssistant({
  summary,
  transactions,
  goals,
  externalPrompt,
}: AiAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: [
        "Hi! I am **Credence AI**. I read your live **Health Score**, **Subscription Leaks**, and exact ₹ totals in real time.",
        "- Paste a UPI SMS on the left or click **Boost with AI** to watch my advice adapt instantly.",
        "- Tap any quick question below or type your own.",
      ].join("\n"),
      meta: "Ready · Synced with live dashboard",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const lastExternalIdRef = useRef<number | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function askQuestion(questionText: string) {
    const q = questionText.trim();
    if (!q || loading) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      content: q,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q,
          summary,
          recentTransactions: transactions.slice(0, 12),
          goals,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: "assistant",
            content:
              data.error ||
              "Could not reach Credence AI right now. Please try again in a moment.",
            meta: "Connection issue",
          },
        ]);
      } else {
        const badge =
          data.modelUsed && data.modelUsed.startsWith("gemini")
            ? `Live Gemini AI (${data.modelUsed})`
            : data.notice || "Instant Smart Engine";

        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            content: data.answer,
            meta: badge,
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content:
            "Network error reaching `/api/assistant`. Make sure `npm run dev` is running in VS Code.",
          meta: "Offline",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (
      externalPrompt &&
      externalPrompt.id !== lastExternalIdRef.current &&
      !loading
    ) {
      lastExternalIdRef.current = externalPrompt.id;
      askQuestion(externalPrompt.text);
    }
  }, [externalPrompt]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    askQuestion(input);
  }

  return (
    <div
      id="credence-ai-panel"
      className="flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-xl shadow-ink/10 ring-1 ring-ink/10 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6.5rem)]"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-ink to-iris p-5 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-white/15">
              <Sparkles size={18} className="text-mint" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold">
                Credence AI Assistant
              </h2>
              <p className="text-xs text-white/75">
                Personalized financial intelligence
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-mint">
            <span className="h-2 w-2 rounded-full bg-emerald-400" /> Live
          </span>
        </div>

        {/* Live Context Pill */}
        <div className="mt-3.5 rounded-2xl bg-white/10 px-3 py-2 text-[11px] text-white/90">
          Score: <strong>{summary.healthScore.score}/100</strong> ·{" "}
          <strong>{formatINR(summary.totalExpenses)}</strong> spent ·{" "}
          <strong>{summary.savingsRate}%</strong> saved
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex gap-2.5 ${
              m.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            {m.role === "assistant" && (
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-paper text-iris">
                <Bot size={15} />
              </span>
            )}
            <div
              className={`max-w-[88%] rounded-2xl px-4 py-3 ${
                m.role === "user"
                  ? "bg-iris text-sm text-white"
                  : "bg-paper text-ink"
              }`}
            >
              {m.role === "user" ? (
                <p>{m.content}</p>
              ) : (
                <>
                  <FormattedAnswer text={m.content} />
                  {m.meta && (
                    <p className="mt-2 border-t border-ink/10 pt-1.5 text-[10px] font-medium text-ink/45">
                      {m.meta}
                    </p>
                  )}
                </>
              )}
            </div>
            {m.role === "user" && (
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-white">
                <User size={14} />
              </span>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-ink/60">
            <Loader2 size={14} className="animate-spin text-iris" />
            Analyzing your {formatINR(summary.totalExpenses)} in spending…
          </div>
        )}
        <div ref={scrollEndRef} />
      </div>

      {/* Starter Prompt Chips */}
      <div className="border-t border-ink/10 bg-paper/50 px-4 pt-3 pb-2">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-ink/50">
          One-click questions
        </p>
        <div className="flex flex-wrap gap-1.5">
          {STARTER_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={loading}
              onClick={() => askQuestion(prompt)}
              className="rounded-full bg-white px-3 py-1.5 text-left text-xs font-medium text-ink ring-1 ring-ink/15 transition hover:bg-ink hover:text-white disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Input Box */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-ink/10 bg-white p-3"
      >
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Ask anything about your finances..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            className="w-full rounded-2xl bg-paper px-4 py-2.5 text-sm text-ink placeholder:text-ink/45 ring-1 ring-ink/10 focus:bg-white focus:outline-none focus:ring-2 focus:ring-iris"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send message"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-iris text-white transition hover:bg-ink disabled:opacity-40"
          >
            <Send size={16} />
          </button>
        </div>
        <p className="mt-2 flex items-center gap-1.5 text-[10px] text-ink/50">
          <ShieldCheck size={12} className="shrink-0 text-iris" />
          Informational insights based on your entered data — not regulated financial or investment advice.
        </p>
      </form>
    </div>
  );
}
