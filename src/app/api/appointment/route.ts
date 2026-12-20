import { NextResponse } from "next/server";
import { z } from "zod";
import { promises as fs } from "fs";
import path from "path";
import { bookableTreatments } from "@/content/treatments";

/**
 * Appointment REQUESTS (not confirmed bookings).
 * The response is `ok: true` only after at least one delivery channel has accepted the request.
 * Channels, in order: APPOINTMENT_WEBHOOK_URL → Resend email → local file store (dev / single server).
 * No medical history is collected.
 */

export const runtime = "nodejs";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[^\d+]/g, ""))
    .refine((v) => /^(\+?91)?[6-9]\d{9}$/.test(v), "Please enter a valid 10-digit Indian mobile number."),
  treatment: z.enum(bookableTreatments as [string, ...string[]]),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a date.")
    .refine((d) => {
      const day = new Date(d + "T00:00:00+05:30");
      const today = new Date(new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }) + "T00:00:00+05:30");
      return day >= today && day.getTime() - today.getTime() < 1000 * 60 * 60 * 24 * 180;
    }, "Please choose a date from today onward."),
  time: z.enum(["Morning", "Afternoon", "Evening"]),
  consent: z.literal(true, { message: "Please agree to be contacted." }),
  website: z.string().max(0).optional(), // honeypot
});

const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 5;
}

type Req = z.infer<typeof schema> & { id: string; receivedAt: string };

async function viaWebhook(r: Req) {
  const url = process.env.APPOINTMENT_WEBHOOK_URL;
  if (!url) return false;
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "appointment_request", ...r }) });
  if (!res.ok) throw new Error(`webhook ${res.status}`);
  return true;
}

async function viaResend(r: Req) {
  const key = process.env.RESEND_API_KEY, to = process.env.APPOINTMENT_EMAIL_TO;
  if (!key || !to) return false;
  const esc = (s: string) => s.replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" })[c]!);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.APPOINTMENT_EMAIL_FROM ?? "Endo Dental Website <onboarding@resend.dev>",
      to: [to],
      subject: `Appointment request — ${r.name} (${r.treatment})`,
      html: `<h2>New appointment request (not yet confirmed)</h2>
        <p><b>Name:</b> ${esc(r.name)}<br><b>Phone:</b> ${esc(r.phone)}<br><b>Treatment:</b> ${esc(r.treatment)}<br>
        <b>Preferred:</b> ${esc(r.date)}, ${esc(r.time)}<br><b>Reference:</b> ${r.id}</p>
        <p>Please call the patient to confirm a time.</p>`,
    }),
  });
  if (!res.ok) throw new Error(`resend ${res.status}`);
  return true;
}

async function viaFile(r: Req) {
  const allowed = process.env.ALLOW_FILE_STORE === "true" || (process.env.NODE_ENV !== "production" && process.env.ALLOW_FILE_STORE !== "false");
  if (!allowed) return false;
  const dir = path.join(process.cwd(), "data");
  await fs.mkdir(dir, { recursive: true });
  await fs.appendFile(path.join(dir, "appointment-requests.ndjson"), JSON.stringify(r) + "\n", "utf8");
  return true;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) return NextResponse.json({ ok: false, error: "Too many requests. Please call the clinic instead." }, { status: 429 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    parsed.error.issues.forEach((i) => (fields[String(i.path[0])] ??= i.message));
    return NextResponse.json({ ok: false, error: "Please check the highlighted fields.", fields }, { status: 422 });
  }
  if (parsed.data.website) return NextResponse.json({ ok: true, id: "ok" }); // silently drop bots

  const r: Req = { ...parsed.data, id: `EDC-${Date.now().toString(36).toUpperCase()}`, receivedAt: new Date().toISOString() };
  const channels: string[] = [];
  const errors: string[] = [];
  for (const [name, fn] of [["webhook", viaWebhook], ["email", viaResend], ["file", viaFile]] as const) {
    try {
      if (await fn(r)) channels.push(name);
    } catch (e) {
      errors.push(`${name}: ${(e as Error).message}`);
    }
  }
  if (!channels.length) {
    console.error("[appointment] not delivered", errors);
    return NextResponse.json(
      { ok: false, error: "We couldn't send your request right now. Please call or WhatsApp the clinic." },
      { status: errors.length ? 502 : 503 },
    );
  }
  return NextResponse.json({ ok: true, id: r.id });
}
