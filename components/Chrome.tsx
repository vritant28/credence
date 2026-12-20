"use client";
import { useState } from "react";
import Link from "next/link";
import { Menu, X, Sparkles } from "lucide-react";

const links = [
  ["Home", "/#home"],
  ["Features", "/#features"],
  ["How It Works", "/#how"],
  ["Investing (Coming Soon)", "/#investing"],
  ["About Us", "/#about"],
];

export const Logo = () => (
  <Link href="/#home" className="flex items-center gap-2 font-display text-xl font-bold">
    <svg
      width="26"
      height="26"
      viewBox="0 0 26 26"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
    >
      <path d="M20 6a10 10 0 1 0 0 14" />
      <path d="M11 13h11" />
    </svg>
    Credence
  </Link>
);

export function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <header
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      className="sticky top-0 z-20 border-b border-ink/10 bg-white/90 px-5 text-ink backdrop-blur"
    >
      <div className="wrap flex h-16 items-center justify-between">
        <Logo />
        <button
          className="-mr-2 p-2 lg:hidden"
          aria-label="Menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav
          className={`${
            open ? "flex" : "hidden"
          } absolute inset-x-0 top-16 flex-col gap-5 border-b border-ink/10 bg-white p-5 text-sm lg:static lg:flex lg:flex-row lg:items-center lg:gap-6 lg:bg-transparent lg:p-0`}
        >
          {links.map(([l, h]) => (
            <a
              key={h}
              href={h}
              onClick={() => setOpen(false)}
              className="hover:text-iris"
            >
              {l}
            </a>
          ))}
          <Link
            href="/dashboard"
            onClick={() => setOpen(false)}
            className="btn inline-flex items-center justify-center gap-1.5 bg-iris py-2 text-center text-white"
          >
            <Sparkles size={15} />
            Live Demo
          </Link>
        </nav>
      </div>
    </header>
  );
}

const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
const socials = [
  ["LinkedIn", process.env.NEXT_PUBLIC_LINKEDIN_URL],
  ["Instagram", process.env.NEXT_PUBLIC_INSTAGRAM_URL],
  ["X", process.env.NEXT_PUBLIC_X_URL],
];

export function Footer() {
  return (
    <footer className="bg-ink px-5 py-12 text-sm text-white/70">
      <div className="wrap space-y-6">
        <div className="text-white">
          <Logo />
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-3">
          <Link href="/dashboard" className="text-mint hover:underline">
            Live Dashboard
          </Link>
          <a href="/#about">About</a>
          <a href="/#features">Features</a>
          <a href="/#investing">Investing – Coming Soon</a>
          {email ? <a href={`mailto:${email}`}>Contact</a> : <span>Contact: coming soon</span>}
          <a href="/privacy">Privacy Policy</a>
          <a href="/terms">Terms and Conditions</a>
          {socials.map(([n, u]) => (u ? <a key={n} href={u}>{n}</a> : null))}
        </div>
        <p className="max-w-3xl">
          Credence is an informational financial management product in development. It does not guarantee financial outcomes and does not provide personalised regulated investment advice.
        </p>
      </div>
    </footer>
  );
}
