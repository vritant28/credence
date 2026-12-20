export type TransactionType = "income" | "expense";

export type Category =
  | "Salary"
  | "Freelance"
  | "Rent"
  | "Food & Dining"
  | "Shopping"
  | "Transport"
  | "Subscriptions"
  | "Bills & Utilities"
  | "Other";

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: Category;
  date: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  saved: number;
  target: number;
}

export type BudgetLimits = Partial<Record<Category, number>>;

export interface CategoryBreakdown {
  category: Category;
  amount: number;
  percentage: number;
  budgetLimit?: number;
  budgetUsedPct?: number;
  overBudget: boolean;
  color: string;
}

export interface HealthScore {
  score: number; // 0 to 100
  label: "Excellent" | "Healthy" | "Needs Attention" | "At Risk";
  savingsScore: number; // max 40
  budgetScore: number; // max 35
  resilienceScore: number; // max 25
  topImprovement: string;
}

export interface SubscriptionLeakSummary {
  monthlyTotal: number;
  annualizedDrain: number;
  pctOfIncome: number;
  flagged: boolean;
  items: Transaction[];
}

export interface FinancialSummary {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  savingsRate: number;
  categoryBreakdown: CategoryBreakdown[];
  topCategory: CategoryBreakdown | null;
  alerts: string[];
  recommended503020: {
    needs: number;
    wants: number;
    savings: number;
  };
  healthScore: HealthScore;
  subscriptionLeaks: SubscriptionLeakSummary;
}

export const EXPENSE_CATEGORIES: Category[] = [
  "Rent",
  "Food & Dining",
  "Shopping",
  "Transport",
  "Subscriptions",
  "Bills & Utilities",
  "Other",
];

export const INCOME_CATEGORIES: Category[] = ["Salary", "Freelance", "Other"];

export const CATEGORY_COLORS: Record<Category, string> = {
  Rent: "#0B1F4B",
  "Food & Dining": "#1D4ED8",
  Shopping: "#3B82F6",
  "Bills & Utilities": "#60A5FA",
  Transport: "#0EA5E9",
  Subscriptions: "#6366F1",
  Other: "#94A3B8",
  Salary: "#10B981",
  Freelance: "#14B8A6",
};

export const DEFAULT_BUDGETS: BudgetLimits = {
  Rent: 12000,
  "Food & Dining": 6500,
  Shopping: 3500,
  Transport: 2200,
  Subscriptions: 1500,
  "Bills & Utilities": 2500,
  Other: 1500,
};

// Realistic demo profile: Rahul (25, young professional in India earning ₹35,000/month)
export const SAMPLE_TRANSACTIONS: Transaction[] = [
  {
    id: "tx-1",
    title: "Monthly Salary Credit",
    amount: 35000,
    type: "income",
    category: "Salary",
    date: "2026-12-01",
  },
  {
    id: "tx-2",
    title: "PG / Flat Rent (UPI)",
    amount: 12000,
    type: "expense",
    category: "Rent",
    date: "2026-12-02",
  },
  {
    id: "tx-3",
    title: "Swiggy & Zomato Delivery",
    amount: 4200,
    type: "expense",
    category: "Food & Dining",
    date: "2026-12-05",
  },
  {
    id: "tx-4",
    title: "Blinkit Groceries & Milk",
    amount: 2800,
    type: "expense",
    category: "Food & Dining",
    date: "2026-12-08",
  },
  {
    id: "tx-5",
    title: "Myntra & Amazon Shopping",
    amount: 4800,
    type: "expense",
    category: "Shopping",
    date: "2026-12-10",
  },
  {
    id: "tx-6",
    title: "Uber, Rapido & Metro Card",
    amount: 1900,
    type: "expense",
    category: "Transport",
    date: "2026-12-12",
  },
  {
    id: "tx-7",
    title: "Netflix, Spotify & Gym Auto-Pay",
    amount: 1650,
    type: "expense",
    category: "Subscriptions",
    date: "2026-12-14",
  },
  {
    id: "tx-8",
    title: "Electricity, Wi-Fi & Mobile",
    amount: 2150,
    type: "expense",
    category: "Bills & Utilities",
    date: "2026-12-15",
  },
  {
    id: "tx-9",
    title: "Weekend Cafe & Movies",
    amount: 2400,
    type: "expense",
    category: "Food & Dining",
    date: "2026-12-18",
  },
];

export const SAMPLE_GOALS: SavingsGoal[] = [
  {
    id: "goal-1",
    name: "Emergency Fund (3 Months)",
    saved: 18000,
    target: 50000,
  },
  {
    id: "goal-2",
    name: "Goa Trip with Friends",
    saved: 19500,
    target: 30000,
  },
];

const TX_STORAGE_KEY = "credence_transactions_v4";
const GOALS_STORAGE_KEY = "credence_goals_v4";
const BUDGETS_STORAGE_KEY = "credence_budgets_v4";

export function loadTransactions(): Transaction[] {
  if (typeof window === "undefined") return SAMPLE_TRANSACTIONS;
  try {
    const raw = window.localStorage.getItem(TX_STORAGE_KEY);
    if (!raw) return SAMPLE_TRANSACTIONS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : SAMPLE_TRANSACTIONS;
  } catch {
    return SAMPLE_TRANSACTIONS;
  }
}

export function saveTransactions(transactions: Transaction[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(TX_STORAGE_KEY, JSON.stringify(transactions));
  } catch {
    // ignore storage quota errors
  }
}

export function loadGoals(): SavingsGoal[] {
  if (typeof window === "undefined") return SAMPLE_GOALS;
  try {
    const raw = window.localStorage.getItem(GOALS_STORAGE_KEY);
    if (!raw) return SAMPLE_GOALS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : SAMPLE_GOALS;
  } catch {
    return SAMPLE_GOALS;
  }
}

export function saveGoals(goals: SavingsGoal[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(goals));
  } catch {
    // ignore storage quota errors
  }
}

export function loadBudgets(): BudgetLimits {
  if (typeof window === "undefined") return DEFAULT_BUDGETS;
  try {
    const raw = window.localStorage.getItem(BUDGETS_STORAGE_KEY);
    if (!raw) return DEFAULT_BUDGETS;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : DEFAULT_BUDGETS;
  } catch {
    return DEFAULT_BUDGETS;
  }
}

export function saveBudgets(budgets: BudgetLimits): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(BUDGETS_STORAGE_KEY, JSON.stringify(budgets));
  } catch {
    // ignore storage quota errors
  }
}

export function resetAllDemoData(): {
  transactions: Transaction[];
  goals: SavingsGoal[];
  budgets: BudgetLimits;
} {
  saveTransactions(SAMPLE_TRANSACTIONS);
  saveGoals(SAMPLE_GOALS);
  saveBudgets(DEFAULT_BUDGETS);
  return {
    transactions: SAMPLE_TRANSACTIONS,
    goals: SAMPLE_GOALS,
    budgets: DEFAULT_BUDGETS,
  };
}

export function formatINR(amount: number): string {
  const sign = amount < 0 ? "-" : "";
  const formatted = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.abs(amount));
  return `${sign}${formatted}`;
}

const SUBSCRIPTION_KEYWORDS = [
  "netflix",
  "spotify",
  "prime",
  "hotstar",
  "youtube",
  "gym",
  "autopay",
  "auto-pay",
  "auto-debit",
  "subscription",
  "icloud",
  "apple",
  "swiggy one",
  "zomato gold",
  "cult",
  "chatgpt",
];

function isSubscriptionTx(tx: Transaction): boolean {
  if (tx.type !== "expense") return false;
  if (tx.category === "Subscriptions") return true;
  const lower = tx.title.toLowerCase();
  return SUBSCRIPTION_KEYWORDS.some((kw) => lower.includes(kw));
}

// Deterministic financial engine (100% exact math, never left to an LLM)
export function calculateFinancialSummary(
  transactions: Transaction[],
  budgets: BudgetLimits = DEFAULT_BUDGETS,
  goals: SavingsGoal[] = SAMPLE_GOALS
): FinancialSummary {
  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const expenses = transactions.filter((t) => t.type === "expense");
  const totalExpenses = expenses.reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpenses;
  const savingsRate =
    totalIncome > 0
      ? Number(((balance / totalIncome) * 100).toFixed(1))
      : 0;

  const categoryMap: Partial<Record<Category, number>> = {};
  for (const tx of expenses) {
    categoryMap[tx.category] = (categoryMap[tx.category] || 0) + tx.amount;
  }

  const categoryBreakdown: CategoryBreakdown[] = (
    Object.entries(categoryMap) as [Category, number][]
  )
    .map(([category, amount]) => {
      const percentage =
        totalExpenses > 0
          ? Number(((amount / totalExpenses) * 100).toFixed(1))
          : 0;
      const limit = budgets[category];
      const budgetUsedPct =
        limit && limit > 0
          ? Number(((amount / limit) * 100).toFixed(0))
          : undefined;
      const overBudget = Boolean(limit && amount > limit);

      return {
        category,
        amount,
        percentage,
        budgetLimit: limit,
        budgetUsedPct,
        overBudget,
        color: CATEGORY_COLORS[category] || "#64748B",
      };
    })
    .sort((a, b) => b.amount - a.amount);

  const topCategory = categoryBreakdown[0] || null;

  // Silent Subscription Leaks Detector
  const subItems = expenses.filter(isSubscriptionTx);
  const subMonthlyTotal = subItems.reduce((sum, t) => sum + t.amount, 0);
  const subAnnualizedDrain = subMonthlyTotal * 12;
  const subPctOfIncome =
    totalIncome > 0
      ? Number(((subMonthlyTotal / totalIncome) * 100).toFixed(1))
      : 0;
  const subFlagged = subMonthlyTotal >= 1200 || subPctOfIncome >= 4;

  const subscriptionLeaks: SubscriptionLeakSummary = {
    monthlyTotal: subMonthlyTotal,
    annualizedDrain: subAnnualizedDrain,
    pctOfIncome: subPctOfIncome,
    flagged: subFlagged,
    items: subItems,
  };

  // Credence Financial Health Score (0-100)
  let savingsScore = 0;
  if (totalIncome > 0 && savingsRate > 0) {
    savingsScore = Math.min(40, Math.round((savingsRate / 25) * 40));
  }

  const overBudgetCats = categoryBreakdown.filter((c) => c.overBudget);
  let budgetPenalty = 0;
  for (const item of overBudgetCats) {
    const limit = item.budgetLimit || 1;
    const excessRatio = (item.amount - limit) / limit;
    budgetPenalty += 6 + Math.min(6, Math.round(excessRatio * 12));
  }
  const budgetScore = Math.max(0, 35 - budgetPenalty);

  const cashflowPts = balance > 0 ? 10 : 0;
  const totalGoalTarget = goals.reduce((s, g) => s + g.target, 0);
  const totalGoalSaved = goals.reduce((s, g) => s + g.saved, 0);
  const goalProgressRatio =
    totalGoalTarget > 0 ? Math.min(1, totalGoalSaved / totalGoalTarget) : 0;
  const goalPts = Math.round(goalProgressRatio * 10);
  const subDisciplinePts = subPctOfIncome <= 4 ? 5 : subPctOfIncome <= 7 ? 2 : 0;
  const resilienceScore = Math.min(25, cashflowPts + goalPts + subDisciplinePts);

  const totalScore = Math.max(
    0,
    Math.min(100, savingsScore + budgetScore + resilienceScore)
  );

  const label: HealthScore["label"] =
    totalScore >= 80
      ? "Excellent"
      : totalScore >= 65
      ? "Healthy"
      : totalScore >= 45
      ? "Needs Attention"
      : "At Risk";

  let topImprovement = "Keep saving consistently above 20% to lock in an 80+ score.";
  if (balance < 0) {
    topImprovement = `Eliminate your ${formatINR(
      Math.abs(balance)
    )} deficit to immediately recover +15 points.`;
  } else if (overBudgetCats.length > 0) {
    const worst = overBudgetCats[0];
    topImprovement = `Bring ${worst.category} back under ${formatINR(
      worst.budgetLimit || 0
    )} to boost your score by +${Math.min(18, budgetPenalty)} pts.`;
  } else if (savingsRate < 20 && totalIncome > 0) {
    const gap = Math.round(totalIncome * 0.2 - balance);
    topImprovement = `Save ${formatINR(
      gap
    )} more this month to cross the 20% savings benchmark.`;
  } else if (subFlagged) {
    topImprovement = `Trimming unused auto-pay subscriptions saves up to ${formatINR(
      Math.round(subAnnualizedDrain * 0.35)
    )}/year.`;
  }

  const healthScore: HealthScore = {
    score: totalScore,
    label,
    savingsScore,
    budgetScore,
    resilienceScore,
    topImprovement,
  };

  const alerts: string[] = [];
  if (balance < 0) {
    alerts.push(
      `Overspending alert: Expenses exceed income by ${formatINR(Math.abs(balance))}.`
    );
  } else if (totalIncome > 0 && savingsRate < 20) {
    const gap = Math.round(totalIncome * 0.2 - balance);
    alerts.push(
      `Savings rate is ${savingsRate}% (below 20% target). Saving ${formatINR(
        gap
      )} more gets you to 20%.`
    );
  }

  for (const item of overBudgetCats) {
    if (item.budgetLimit) {
      alerts.push(
        `${item.category} is ${formatINR(item.amount - item.budgetLimit)} over your ${formatINR(
          item.budgetLimit
        )} budget.`
      );
    }
  }

  return {
    totalIncome,
    totalExpenses,
    balance,
    savingsRate,
    categoryBreakdown,
    topCategory,
    alerts,
    recommended503020: {
      needs: Math.round(totalIncome * 0.5),
      wants: Math.round(totalIncome * 0.3),
      savings: Math.round(totalIncome * 0.2),
    },
    healthScore,
    subscriptionLeaks,
  };
}
