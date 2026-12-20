import Link from "next/link";
import { Wallet, Target, Bot, PiggyBank, ArrowRight, Sparkles } from "lucide-react";
import { Nav, Footer } from "../components/Chrome";
import { Dashboard, Chat } from "../components/Demo";
import { Waitlist, NotifyButton } from "../components/Waitlist";

const features = [
  [
    Wallet,
    "Smart Expense Tracking",
    "Track income and spending, sort it into categories, see monthly patterns and spot costs you don’t need.",
    "Food delivery, ₹420, filed under Food",
  ],
  [
    Target,
    "Intelligent Budgeting",
    "Get a monthly budget shaped around you, set limits and hear from us before you cross them.",
    "Heads up: Food is at 82%",
  ],
  [
    Bot,
    "AI Financial Assistant",
    "Ask money questions and get insights drawn from your own spending.",
    "“Can I afford this?”",
  ],
  [
    PiggyBank,
    "Savings & Financial Goals",
    "Set a goal, follow your progress and get suggestions for reaching it.",
    "Goa trip: ₹19,500 of ₹30,000",
  ],
] as const;

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <section
          id="home"
          className="overflow-hidden bg-gradient-to-b from-white to-[#DCE8FF] pt-14 md:pt-24"
        >
          <div className="wrap">
            <div className="grid items-end gap-6 lg:grid-cols-[1.6fr_1fr]">
              <h1 className="text-[2.6rem] font-bold leading-[1.05] md:text-7xl">
                Your Money.
                <br />
                Your Intelligence.
                <br />
                Your Future.
              </h1>
              <div>
                <p className="text-lg text-ink/70">
                  Take control of your financial life with AI-powered insights, intelligent budgeting, and smarter money management.
                </p>
                <div className="mt-6 flex flex-col gap-3 text-center sm:flex-row">
                  <Link
                    href="/dashboard"
                    className="btn inline-flex items-center justify-center gap-2 bg-iris text-white"
                  >
                    <Sparkles size={18} />
                    Launch Live Demo
                  </Link>
                  <a href="#waitlist" className="btn bg-white ring-1 ring-ink/15">
                    Join Waitlist
                  </a>
                </div>
              </div>
            </div>
            <div className="mt-12">
              <Dashboard />
            </div>
          </div>
        </section>

        <section>
          <div className="wrap grid gap-10 md:grid-cols-2">
            <h2 className="h2">Managing money shouldn’t be complicated.</h2>
            <ul className="divide-y divide-ink/10 text-xl">
              {[
                "Where did this month’s salary go?",
                "Why can’t I stick to a budget?",
                "How do I even start planning?",
                "Can I actually afford this?",
              ].map((q) => (
                <li key={q} className="py-4">
                  {q}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="features" className="bg-white">
          <div className="wrap">
            <h2 className="h2">One intelligent home for your money</h2>
            <p className="mt-3 text-ink/60">Here is what we’re building.</p>
            <div className="mt-10 grid gap-5 md:grid-cols-6">
              {features.map(([Icon, t, d, peek], k) => (
                <article
                  key={t}
                  className={`flex flex-col rounded-3xl p-7 ${
                    k === 0 || k === 3 ? "md:col-span-4" : "md:col-span-2"
                  } ${k === 0 ? "bg-ink text-white" : "bg-paper"}`}
                >
                  <Icon className={k === 0 ? "text-mint" : "text-iris"} />
                  <h3 className="mt-5 text-2xl">{t}</h3>
                  <p className="mt-2 opacity-80">{d}</p>
                  <p className="mt-auto pt-6">
                    <span
                      className={`inline-block rounded-2xl px-4 py-3 text-sm ${
                        k === 0 ? "bg-white/10" : "bg-white"
                      }`}
                    >
                      {peek}
                    </span>
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-gradient-to-br from-ink to-iris text-white">
          <div className="wrap grid items-center gap-10 lg:grid-cols-2">
            <div>
              <h2 className="h2">Ask your money a question</h2>
              <p className="mt-4 text-white/70">
                See where it goes, where you can save, how your habits are changing and how to plan what’s next. Try the interactive preview or launch the live AI assistant with your own numbers.
              </p>
              <Link
                href="/dashboard"
                className="btn mt-6 inline-flex items-center gap-2 bg-white text-ink"
              >
                Try Live AI Assistant <ArrowRight size={17} />
              </Link>
            </div>
            <Chat />
          </div>
        </section>

        <section id="investing">
          <div className="wrap relative overflow-hidden rounded-[2rem] bg-ink p-7 text-white md:p-14">
            <div
              aria-hidden="true"
              className="absolute -right-24 -top-24 h-96 w-96 rounded-full border-[40px] border-iris/40"
            />
            <div className="relative">
              <span className="inline-block rounded-full bg-mint px-5 py-2 font-display font-bold text-ink">
                COMING SOON
              </span>
              <h2 className="h2 mt-6 max-w-2xl">
                Your next step towards smarter investing.
              </h2>
              <p className="mt-4 max-w-2xl text-white/75">
                We’re working on bringing intelligent investment insights and personalized investment planning to Credence. These services are not available yet.
              </p>
              <ul className="my-10 grid gap-3 md:grid-cols-2">
                {[
                  [
                    "Investment education",
                    "Plain-language lessons, from first principles.",
                  ],
                  [
                    "Personalized insights",
                    "Ideas to learn from, shaped around your goals.",
                  ],
                  [
                    "Portfolio intelligence",
                    "A clearer view of what you hold and why.",
                  ],
                  [
                    "Risk awareness",
                    "Understand what could go wrong before you decide.",
                  ],
                ].map(([t, d]) => (
                  <li
                    key={t}
                    className="rounded-2xl border border-dashed border-white/30 p-5"
                  >
                    <h3 className="text-lg">{t}</h3>
                    <p className="mt-1 text-sm text-white/70">{d}</p>
                    <p className="mt-3 text-xs text-mint">In development</p>
                  </li>
                ))}
              </ul>
              <NotifyButton />
            </div>
          </div>
        </section>

        <section id="how" className="bg-white">
          <div className="wrap">
            <h2 className="h2">How it works</h2>
            <ol className="mt-10 grid gap-8 md:grid-cols-3">
              {[
                ["Understand", "Get a clearer picture of your finances."],
                ["Analyze", "Let AI identify patterns and opportunities."],
                ["Improve", "Make more informed financial decisions."],
              ].map(([t, d], i) => (
                <li key={t} className="border-t border-ink/20 pt-5">
                  <span className="font-display text-4xl text-iris">{i + 1}</span>
                  <h3 className="mt-3 text-2xl">{t}</h3>
                  <p className="mt-2 text-ink/70">{d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="about">
          <div className="wrap grid gap-10 md:grid-cols-2">
            <div>
              <h2 className="h2">Why Credence?</h2>
              <p className="mt-4 max-w-md text-ink/70">
                We want to make personal finance intelligent, accessible and easier for everyone, starting with young people in India.
              </p>
            </div>
            <dl className="space-y-5">
              {[
                ["AI-powered intelligence", "Patterns surfaced for you, without spreadsheets."],
                ["Personalized insights", "Guidance based on how you earn and spend."],
                ["Simpler money management", "Plain language and clear next steps."],
                ["A unified experience", "Spending, budgets and goals in one place."],
              ].map(([t, d]) => (
                <div key={t}>
                  <dt className="font-display text-lg">{t}</dt>
                  <dd className="text-ink/70">{d}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="waitlist" className="bg-white text-center">
          <h2 className="h2 mx-auto max-w-2xl">
            Be among the first to experience Credence.
          </h2>
          <Waitlist />
        </section>
      </main>
      <Footer />
    </>
  );
}
