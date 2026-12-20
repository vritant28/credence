// Integration point: set WAITLIST_WEBHOOK_URL to an endpoint that stores the JSON and returns 2xx only once saved.
export async function POST(req: Request) {
  const reply = (status: number, message: string) => Response.json({ message }, { status });
  const b = await req.json().catch(() => null);
  const name = String(b?.name ?? "").trim(), email = String(b?.email ?? "").trim().toLowerCase();
  if (name.length < 2 || name.length > 80 || email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply(400, "Enter your name and a valid email address.");
  const url = process.env.WAITLIST_WEBHOOK_URL;
  if (!url) return reply(503, "The waitlist isn’t open yet, so your details were not saved.");
  try {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, investing: b.investing === "on", at: new Date().toISOString() }), signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error();
  } catch { return reply(502, "Your details were not saved. Please try again later."); }
  return reply(200, "You’re on the waitlist.");
}
