"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { bookableTreatments } from "@/content/treatments";
import { clinic, telUrl, whatsappUrl } from "@/content/site";

type Data = { treatment: string; date: string; time: "Morning" | "Afternoon" | "Evening" | ""; name: string; phone: string; consent: boolean; website: string };
const steps = ["Treatment", "Date & time", "Your details", "Review"] as const;

const todayIST = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

function validate(step: number, d: Data) {
  const e: Partial<Record<keyof Data, string>> = {};
  if (step === 0 && !d.treatment) e.treatment = "Please choose a treatment or a general consultation.";
  if (step === 1) {
    if (!d.date) e.date = "Please choose a preferred date.";
    else if (d.date < todayIST()) e.date = "Please choose a date from today onward.";
    if (!d.time) e.time = "Please choose a preferred time of day.";
  }
  if (step === 2) {
    if (d.name.trim().length < 2) e.name = "Please enter your name.";
    if (!/^(\+?91)?[6-9]\d{9}$/.test(d.phone.replace(/[^\d+]/g, ""))) e.phone = "Please enter a valid 10-digit mobile number.";
    if (!d.consent) e.consent = "Please agree to be contacted about this request.";
  }
  return e;
}

const field = "w-full min-h-[52px] border border-pearl/20 bg-pearl/[.04] px-4 py-3 text-[15px] text-pearl placeholder:text-silver/70 focus:border-pearl/60";
const label = "mb-2 block text-[12px] uppercase tracking-[.16em] text-silver";

/** Stepped appointment REQUEST form. Shows success only after the server confirms the request was recorded. */
export function AppointmentForm() {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [d, setD] = useState<Data>({ treatment: "", date: "", time: "", name: "", phone: "", consent: false, website: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof Data, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [serverError, setServerError] = useState("");
  const [ref, setRef] = useState("");
  const set = <K extends keyof Data>(k: K, v: Data[K]) => setD((x) => ({ ...x, [k]: v }));

  const prettyDate = useMemo(
    () => (d.date ? new Date(d.date + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : ""),
    [d.date],
  );
  const waText = `Hello Endo Dental Clinic, I'd like to request an appointment.\nName: ${d.name}\nTreatment: ${d.treatment}\nPreferred: ${prettyDate} (${d.time})`;

  const next = () => {
    const e = validate(step, d);
    setErrors(e);
    if (Object.keys(e).length) return;
    setDir(1);
    setStep((s) => Math.min(steps.length - 1, s + 1));
  };
  const back = () => {
    setDir(-1);
    setStep((s) => Math.max(0, s - 1));
  };

  const submit = async () => {
    setStatus("sending");
    setServerError("");
    try {
      const res = await fetch("/api/appointment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...d, phone: d.phone.replace(/[^\d+]/g, "") }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        setRef(json.id);
        setStatus("done");
      } else {
        if (json.fields) setErrors(json.fields);
        setServerError(json.error ?? "We couldn't send your request. Please try again or contact the clinic directly.");
        setStatus("error");
      }
    } catch {
      setServerError("Network problem — your request was not sent. Please try again or call the clinic.");
      setStatus("error");
    }
  };

  if (status === "done") {
    return (
      <motion.div role="status" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-5">
        <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
          <motion.circle cx="32" cy="32" r="30" fill="none" stroke="#a9c4d6" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9 }} />
          <motion.path d="M20 33 L29 41 L45 24" fill="none" stroke="#f2f0eb" strokeWidth="2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.6, duration: 0.5 }} />
        </svg>
        <h3 className="font-serif text-[40px] leading-[1.05]">Request received — not yet confirmed.</h3>
        <p className="text-[15px] leading-relaxed text-platinum">
          Thank you, {d.name.split(" ")[0]}. Endo Dental Clinic will call {d.phone} to confirm a time for {d.treatment.toLowerCase()} ({prettyDate}, {d.time.toLowerCase()}).
        </p>
        <p className="text-sm text-silver">Reference: {ref}</p>
        <button
          type="button"
          onClick={() => {
            setStatus("idle");
            setStep(0);
            setD({ treatment: "", date: "", time: "", name: "", phone: "", consent: false, website: "" });
          }}
          className="self-start rounded-full border border-pearl/25 px-6 py-3.5 text-sm"
        >
          Send another request
        </button>
      </motion.div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (step < steps.length - 1) next();
        else submit();
      }}
      className="flex flex-col"
      aria-describedby="form-note"
    >
      {/* Progress */}
      <ol className="mb-8 grid grid-cols-4 gap-2" aria-label="Progress">
        {steps.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined}>
            <span className="block h-[2px] overflow-hidden bg-pearl/12">
              <motion.span className="block h-full origin-left bg-pearl" initial={false} animate={{ scaleX: i <= step ? 1 : 0 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} />
            </span>
            <span className={`mt-2 block text-[11px] uppercase tracking-[.14em] ${i === step ? "text-pearl" : "text-silver"}`}>
              {i + 1}. {s}
            </span>
          </li>
        ))}
      </ol>

      <div className="relative min-h-[260px]">
        <AnimatePresence mode="wait" custom={dir}>
          <motion.fieldset
            key={step}
            custom={dir}
            initial={{ opacity: 0, x: 40 * dir }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 * dir }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-5"
          >
            <legend className="sr-only">{steps[step]}</legend>
            {step === 0 && (
              <div role="radiogroup" aria-label="Treatment" aria-describedby={errors.treatment ? "e-treatment" : undefined} className="grid gap-2 sm:grid-cols-2">
                {bookableTreatments.map((t) => (
                  <label key={t} className={`flex min-h-[56px] cursor-pointer items-center gap-3 border px-4 py-3 text-[15px] transition-colors ${d.treatment === t ? "border-pearl bg-pearl/10" : "border-pearl/15 hover:border-pearl/40"}`}>
                    <input type="radio" name="treatment" value={t} checked={d.treatment === t} onChange={() => set("treatment", t)} className="accent-pearl" />
                    {t}
                  </label>
                ))}
                {errors.treatment && <p id="e-treatment" role="alert" className="text-sm text-alert sm:col-span-2">{errors.treatment}</p>}
              </div>
            )}
            {step === 1 && (
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="f-date" className={label}>Preferred date</label>
                  <input id="f-date" type="date" min={todayIST()} value={d.date} onChange={(e) => set("date", e.target.value)} aria-invalid={!!errors.date} aria-describedby={errors.date ? "e-date" : undefined} className={field} />
                  {errors.date && <p id="e-date" role="alert" className="mt-2 text-sm text-alert">{errors.date}</p>}
                </div>
                <div>
                  <span className={label} id="l-time">Preferred time</span>
                  <div role="radiogroup" aria-labelledby="l-time" className="grid grid-cols-3 gap-2">
                    {(["Morning", "Afternoon", "Evening"] as const).map((t) => (
                      <label key={t} className={`flex min-h-[52px] cursor-pointer items-center justify-center border text-sm ${d.time === t ? "border-pearl bg-pearl text-obsidian" : "border-pearl/20 hover:border-pearl/50"}`}>
                        <input type="radio" name="time" value={t} checked={d.time === t} onChange={() => set("time", t)} className="sr-only" />
                        {t}
                      </label>
                    ))}
                  </div>
                  {errors.time && <p role="alert" className="mt-2 text-sm text-alert">{errors.time}</p>}
                </div>
                <p className="text-xs text-silver sm:col-span-2">{clinic.timings ? `Clinic timings: ${clinic.timings}` : "The clinic will confirm an exact time that suits its schedule."}</p>
              </div>
            )}
            {step === 2 && (
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="f-name" className={label}>Patient name</label>
                  <input id="f-name" autoComplete="name" value={d.name} onChange={(e) => set("name", e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? "e-name" : undefined} className={field} />
                  {errors.name && <p id="e-name" role="alert" className="mt-2 text-sm text-alert">{errors.name}</p>}
                </div>
                <div>
                  <label htmlFor="f-phone" className={label}>Mobile number</label>
                  <input id="f-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+91" value={d.phone} onChange={(e) => set("phone", e.target.value)} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "e-phone" : undefined} className={field} />
                  {errors.phone && <p id="e-phone" role="alert" className="mt-2 text-sm text-alert">{errors.phone}</p>}
                </div>
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="f-website">Website</label>
                  <input id="f-website" tabIndex={-1} autoComplete="off" value={d.website} onChange={(e) => set("website", e.target.value)} />
                </div>
                <label className="flex items-start gap-3 text-sm text-platinum sm:col-span-2">
                  <input type="checkbox" checked={d.consent} onChange={(e) => set("consent", e.target.checked)} className="mt-1 h-4 w-4 accent-pearl" aria-describedby={errors.consent ? "e-consent" : undefined} />
                  I agree to be contacted by Endo Dental Clinic about this request.
                </label>
                {errors.consent && <p id="e-consent" role="alert" className="-mt-2 text-sm text-alert sm:col-span-2">{errors.consent}</p>}
              </div>
            )}
            {step === 3 && (
              <dl className="grid grid-cols-[auto_1fr] gap-x-8 gap-y-3 border-y border-pearl/12 py-5 text-[15px]">
                <dt className="text-silver">Treatment</dt><dd>{d.treatment}</dd>
                <dt className="text-silver">Preferred</dt><dd>{prettyDate} · {d.time}</dd>
                <dt className="text-silver">Name</dt><dd>{d.name}</dd>
                <dt className="text-silver">Mobile</dt><dd>{d.phone}</dd>
              </dl>
            )}
          </motion.fieldset>
        </AnimatePresence>
      </div>

      {status === "error" && (
        <div role="alert" className="mt-4 border border-alert/40 px-4 py-3 text-sm text-alert">
          {serverError}{" "}
          <a href={telUrl} className="underline">Call {clinic.phoneDisplay}</a> or{" "}
          <a href={whatsappUrl(waText)} className="underline">send it on WhatsApp</a>.
        </div>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-3">
        {step > 0 && (
          <button type="button" onClick={back} className="rounded-full border border-pearl/25 px-6 py-4 text-sm">
            ← Back
          </button>
        )}
        <button
          type="submit"
          disabled={status === "sending"}
          className="relative min-w-[200px] overflow-hidden rounded-full bg-pearl px-8 py-4 text-sm font-semibold text-obsidian disabled:opacity-70"
        >
          {status === "sending" ? (
            <span className="inline-flex items-center gap-2">
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-obsidian/30 border-t-obsidian" aria-hidden="true" /> Sending…
            </span>
          ) : step < steps.length - 1 ? (
            "Continue"
          ) : (
            "Send request"
          )}
        </button>
        {step === steps.length - 1 && (
          <a href={whatsappUrl(waText)} className="rounded-full px-4 py-4 text-sm text-platinum underline-offset-4 hover:underline">
            or send via WhatsApp
          </a>
        )}
      </div>
      <p id="form-note" className="mt-5 text-xs leading-relaxed text-silver">
        This is an appointment request, not a confirmed booking. Please don&apos;t include medical history here.
      </p>
    </form>
  );
}
