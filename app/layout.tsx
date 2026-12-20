import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Credence | AI personal finance", description: "Understand your money, budget with ease and plan ahead with AI-powered insights.", openGraph: { title: "Credence", description: "Your Money. Your Intelligence. Your Future.", type: "website" } };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en-IN"><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;600&family=Sora:wght@600;700&display=swap" /></head><body>{children}</body></html>;
}
