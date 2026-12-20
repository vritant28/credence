# Credence — AI-Powered Personal Finance Intelligence (v4 Hackathon Build)

**Your Money. Your Intelligence. Your Future.**

## Quick Launch (2 Minutes)

1. Unzip `credence-website-v4.zip` and open the folder that directly contains `package.json` in VS Code.
2. Add your `.env.local` file next to `package.json`:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```
3. Run:
   ```bash
   npm install
   npm run dev
   ```
4. Open `http://localhost:3000/dashboard`.

## Features Included

- **Credence Financial Health Score (0–100):** Deterministic 3-pillar score (Savings Discipline, Budget Control, Resilience & Goals) with a 1-click **Boost with AI** bridge.
- **Silent Subscription Leaks Detector:** Flags recurring OTT/Gym/UPI Autopay charges and shows their annualized rupee drain (`₹/year`).
- **Magic UPI & Bank SMS Auto-Parser (`/api/parse-sms`):** Paste single or batch Indian bank/UPI SMS alerts (HDFC, SBI, ICICI, Axis, Swiggy, Zomato, Myntra, Netflix Autopay) and extract merchant, ₹ amount, type, and category via Gemini AI with instant deterministic fallback.
- **Live Interactive Dashboard, Donut Chart, Editable Budgets, Savings Goals & Credence AI Assistant (`/api/assistant`).**
