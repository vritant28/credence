
"use client";

import { FormEvent, useState } from "react";

export function Waitlist() {
  const [state, setState] = useState({
    busy: false,
    ok: false,
    msg: "",
  });

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const form = e.currentTarget;

    setState({ busy: true, ok: false, msg: "" });

    try {
      const formData = new FormData(form);

      const data = {
        name: String(formData.get("name") || ""),
        email: String(formData.get("email") || ""),
        investing: formData.get("investing") === "on",
      };

      const r = await fetch("/api/waitlist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const d = await r.json();

      setState({
        busy: false,
        ok: r.ok,
        msg: d.message || (r.ok ? "Successfully joined!" : "Something went wrong."),
      });

      if (r.ok) {
        form.reset();
      }
    } catch {
      setState({
        busy: false,
        ok: false,
        msg: "Not saved. Check your connection and try again.",
      });
    }
  }

  const field = "w-full rounded-xl px-4 py-3 ring-1 ring-ink/20";

  return (
    <form
      onSubmit={submit}
      className="card mx-auto mt-8 max-w-md space-y-4 text-left"
    >
      <label className="block">
        Name
        <input
          name="name"
          required
          minLength={2}
          maxLength={80}
          autoComplete="name"
          className={field}
        />
      </label>

      <label className="block">
        Email address
        <input
          name="email"
          type="email"
          required
          maxLength={120}
          autoComplete="email"
          className={field}
        />
      </label>

      <label className="flex gap-2 text-sm">
        <input
          id="investing-interest"
          name="investing"
          type="checkbox"
        />
        Also tell me when investing launches
      </label>

      <p className="text-sm text-ink/60">
        We use these details only to contact you about Credence. See our{" "}
        <a className="underline" href="/privacy">
          Privacy Policy
        </a>.
      </p>

      <button
        disabled={state.busy}
        className="btn w-full bg-iris text-white disabled:opacity-60"
      >
        {state.busy ? "Joining…" : "Join Waitlist"}
      </button>

      <p
        role="status"
        className={state.ok ? "text-emerald-700" : "text-red-700"}
      >
        {state.msg}
      </p>
    </form>
  );
}

export const NotifyButton = () => (
  <a
    href="#waitlist"
    onClick={() => {
      const c = document.getElementById(
        "investing-interest"
      ) as HTMLInputElement | null;

      if (c) c.checked = true;
    }}
    className="btn bg-white text-ink"
  >
    Get Notified at Launch
  </a>
);
