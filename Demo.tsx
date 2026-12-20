
"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Sparkles } from "lucide-react";

const flows: [string, number, string][] = [
  ["Rent", 14000, "#60A5FA"],
  ["Food", 8200, "#93C5FD"],
  ["Travel", 4100, "#60A5FA"],
  ["Shopping", 3300, "#93C5FD"],
  ["Other", 2800, "#60A5FA"],
  ["Left over", 22600, "#FFFFFF"],
];

const rupees = (n: number) => "₹" + n.toLocaleString("en-IN");

export function Dashboard() {
  const still = useReducedMotion();
  let from = 10, to = 10;

  return (
    <figure className="rounded-[2rem] bg-ink p-3 text-white shadow-2xl shadow-iris/30 md:p-5">
      <div className="grid gap-3 lg:grid-cols-[1.5fr_1fr]">
        <div className="glass">
          <p className="text-sm text-white/70">
            Where March’s ₹55,000 went
          </p>

          <svg
            viewBox="0 0 360 270"
            className="mt-2 w-full"
            role="img"
            aria-label={
              "Sample money flow: " +
              flows.map(([n, v]) => `${n} ${rupees(v)}`).join(", ")
            }
          >
            {flows.map(([n, v, c], k) => {
              const h = v / 250;
              const a = from + h / 2;
              const b = to + h / 2;

              from += h;
              to += h + 8;

              return (
                <g key={n}>
                  <motion.path
                    d={`M8 ${a} C110 ${a} 130 ${b} 236 ${b}`}
                    fill="none"
                    stroke={c}
                    strokeWidth={h}
                    initial={still ? false : { opacity: 0 }}
                    animate={{ opacity: 0.85 }}
                    transition={{
                      duration: 1,
                      delay: k * 0.12,
                    }}
                  />

                  <text
                    x={244}
                    y={b + 4}
                    fill="#fff"
                    fontSize={11}
                  >
                    {n} {rupees(v)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <div className="glass">
            <p className="text-sm text-white/70">Food budget</p>
            <p className="font-display text-2xl">₹1,800 left</p>
            <div className="mt-2 h-2 rounded-full bg-white/10">
              <div className="h-2 w-[82%] rounded-full bg-mint" />
            </div>
            <p className="mt-1 text-xs text-white/60">
              82% of ₹10,000 used
            </p>
          </div>

          <div className="glass">
            <p className="text-sm text-white/70">Goa trip goal</p>
            <p className="font-display text-2xl">₹19,500</p>
            <div className="mt-2 h-2 rounded-full bg-white/10">
              <div className="h-2 w-[65%] rounded-full bg-mint" />
            </div>
            <p className="mt-1 text-xs text-white/60">
              65% of ₹30,000 saved
            </p>
          </div>

          <p className="flex gap-2 rounded-2xl bg-white p-4 text-sm text-ink sm:col-span-2 lg:col-span-1">
            <Sparkles size={18} className="shrink-0 text-iris" />
            Food is your fastest-moving budget. Two fewer delivery orders
            this week could keep it on track.
          </p>
        </div>
      </div>

      <figcaption className="pt-3 text-center text-xs text-white/60">
        Product concept with sample data
      </figcaption>
    </figure>
  );
}

type QA = {
  q: string;
  a: string;
  used: string;
  rows: [string, number][];
};

const qa: QA[] = [
  {
    q: "Where does my money go?",
    a: "Rent leads, then food and travel. Together they are about 81% of March’s spending.",
    used: "March spending by category",
    rows: [["Rent", 14000], ["Food", 8200], ["Travel", 4100]],
  },
  {
    q: "Where can I save?",
    a: "You pay for three streaming plans. Pausing one you rarely use would free about ₹499 a month.",
    used: "Recurring payments",
    rows: [["Plan A", 649], ["Plan B", 499], ["Plan C", 299]],
  },
  {
    q: "What changed this month?",
    a: "Food is up ₹1,100 on February, mostly weekend delivery orders.",
    used: "February and March food spending",
    rows: [["February", 7100], ["March", 8200]],
  },
  {
    q: "Help me reach ₹30,000",
    a: "You have ₹19,500. Saving ₹3,500 a month closes the gap in three months.",
    used: "Your Goa trip goal",
    rows: [["Saved", 19500], ["To go", 10500]],
  },
];

export function Chat() {
  const [i, setI] = useState(0);
  const [thinking, setThinking] = useState(false);

  useEffect(() => {
    if (!thinking) return;

    const t = setTimeout(() => setThinking(false), 700);
    return () => clearTimeout(t);
  }, [thinking, i]);

  const x = qa[i];
  const max = Math.max(...x.rows.map((r) => r[1]));

  return (
    <div className="rounded-3xl bg-white p-4 text-ink shadow-2xl md:p-6">
      <p className="flex items-center gap-2 border-b border-ink/10 pb-3 font-display">
        <Sparkles size={18} className="text-iris" />
        Credence assistant
      </p>

      <div className="min-h-[21rem] space-y-4 py-4" aria-live="polite">
        <p className="ml-auto w-fit max-w-[85%] rounded-2xl bg-iris px-4 py-2 text-white">
          {x.q}
        </p>

        {thinking ? (
          <p className="animate-pulse text-sm text-ink/60">
            Looking at {x.used.toLowerCase()}…
          </p>
        ) : (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3 rounded-2xl bg-paper p-4"
          >
            <p>{x.a}</p>

            {x.rows.map(([n, v]) => (
              <div key={n} className="text-xs">
                <div className="flex justify-between">
                  <span>{n}</span>
                  <span>{rupees(v)}</span>
                </div>

                <div
                  className="mt-1 h-1.5 rounded-full bg-iris"
                  style={{ width: `${(v / max) * 100}%` }}
                />
              </div>
            ))}

            <p className="text-xs text-ink/60">
              Based on: {x.used}
            </p>
          </motion.div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {qa.map((o, k) => (
          <button
            key={o.q}
            aria-pressed={i === k}
            onClick={() => {
              if (k !== i) {
                setI(k);
                setThinking(true);
              }
            }}
            className="min-h-11 rounded-full px-4 text-sm ring-1 ring-ink/20 aria-pressed:bg-ink aria-pressed:text-white"
          >
            {o.q}
          </button>
        ))}
      </div>

      <p className="mt-3 text-xs text-ink/60">
        Scripted preview with sample data, not a live assistant.
      </p>
    </div>
  );
}
