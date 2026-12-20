"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { treatments, type Treatment } from "@/content/treatments";
import { img } from "@/content/media";
import { useLenis } from "@/components/ui/SmoothScroll";
import { btnGlass, btnPrimary } from "@/components/ui/Magnetic";

const N = treatments.length;
const STEP = 360 / N;

function Status({ t }: { t: Treatment }) {
  return t.confirmed ? (
    <span className="text-[11px] uppercase tracking-[.28em] text-ice">Mentioned in patient reviews</span>
  ) : (
    <span className="text-[11px] uppercase tracking-[.28em] text-[#d9b48a]">Subject to clinic confirmation</span>
  );
}

/** Chapter 04 — pinned spatial carousel. Scrolling rotates a 3D wheel of treatments; one sits front and centre. */
export function TreatmentCarousel() {
  const section = useRef<HTMLElement>(null);
  const st = useRef<ScrollTrigger | null>(null);
  const [i, setI] = useState(0);
  const [open, setOpen] = useState<Treatment | null>(null);
  const [pinned, setPinned] = useState(false);
  const lenis = useLenis();
  const drag = useRef<{ x: number; id: number } | null>(null);

  useEffect(() => {
    const el = section.current!;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      setPinned(true);
      st.current = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: () => `+=${N * 55}%`,
        pin: true,
        anticipatePin: 1,
        snap: { snapTo: 1 / (N - 1), duration: { min: 0.2, max: 0.6 }, ease: "power2.out" },
        onUpdate: (s) => setI(Math.round(s.progress * (N - 1))),
      });
      return () => {
        st.current?.kill();
        st.current = null;
        setPinned(false);
      };
    });
    return () => mm.revert();
  }, []);

  const go = useCallback(
    (k: number) => {
      const n = ((k % N) + N) % N;
      const s = st.current;
      if (s) {
        const y = s.start + ((s.end - s.start) * n) / (N - 1);
        if (lenis) lenis.scrollTo(y, { duration: 1.1 });
        else window.scrollTo({ top: y });
      }
      setI(n);
    },
    [lenis],
  );

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") (e.preventDefault(), go(i + 1));
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") (e.preventDefault(), go(i - 1));
  };

  const cur = treatments[i];

  return (
    <section
      ref={section}
      id="treatments"
      aria-labelledby="treatments-title"
      aria-roledescription="carousel"
      onKeyDown={onKey}
      className="relative min-h-[100svh] overflow-hidden bg-[radial-gradient(ellipse_at_55%_55%,#16191d_0,#08090b_65%)] py-24 md:h-[100svh] md:py-0"
    >
      <div className="px-6 md:absolute md:left-12 md:top-28 md:px-0">
        <p className="eyebrow">Chapter 04 · Treatments</p>
        <h2 id="treatments-title" tabIndex={-1} className="mt-4 font-serif text-[clamp(44px,4vw,64px)] leading-none">
          Care, <i className="text-platinum">in focus.</i>
        </h2>
      </div>

      {/* Vertical index */}
      <nav aria-label="Treatment index" className="absolute left-12 top-1/2 hidden -translate-y-1/2 flex-col md:flex">
        {treatments.map((t, k) => (
          <button
            key={t.slug}
            type="button"
            onClick={() => go(k)}
            aria-current={k === i ? "true" : undefined}
            className={`flex min-h-9 items-center gap-3 text-left text-[13px] transition-colors ${k === i ? "text-pearl" : "text-[#7d838b] hover:text-platinum"}`}
          >
            <span className={`h-px bg-current transition-all duration-500 ${k === i ? "w-9" : "w-3.5"}`} />
            {String(k + 1).padStart(2, "0")} {t.title}
          </button>
        ))}
      </nav>

      {/* 3D wheel (desktop) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 hidden [perspective:1500px] [perspective-origin:50%_40%] md:block"
        onPointerDown={(e) => (drag.current = { x: e.clientX, id: i })}
        onPointerUp={(e) => {
          if (!drag.current) return;
          const dx = e.clientX - drag.current.x;
          if (Math.abs(dx) > 40) go(drag.current.id + (dx < 0 ? 1 : -1));
          drag.current = null;
        }}
      >
        <div
          className="absolute left-[52%] top-[44%] [transform-style:preserve-3d] transition-transform duration-[1100ms] ease-[cubic-bezier(.16,1,.3,1)]"
          style={{ transform: `translateZ(-620px) rotateX(-5deg) rotateY(${-i * STEP}deg)` }}
        >
          {treatments.map((t, k) => {
            const d = Math.min((k - i + N) % N, (i - k + N) % N);
            const on = k === i;
            return (
              <button
                key={t.slug}
                type="button"
                tabIndex={-1}
                onClick={() => (on ? setOpen(t) : go(k))}
                className="absolute -ml-[150px] -mt-[205px] h-[410px] w-[300px] overflow-hidden border text-left transition-[opacity,border-color,box-shadow] duration-700"
                style={{
                  transform: `rotateY(${k * STEP}deg) translateZ(620px)`,
                  opacity: on ? 1 : d === 1 ? 0.55 : d === 2 ? 0.22 : 0.08,
                  borderColor: on ? "rgba(242,240,235,.6)" : "rgba(242,240,235,.12)",
                  boxShadow: on ? "0 40px 120px rgba(0,0,0,.7), 0 0 80px rgba(169,196,214,.16)" : "none",
                }}
              >
                <Image src={img(t.media)} alt="" fill sizes="300px" className={`object-cover transition-[filter] duration-700 ${on ? "grade" : "grade-strong"}`} />
                <span className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/20 to-transparent" />
                <span className="absolute left-5 top-5 text-[11px] uppercase tracking-[.24em] text-platinum">{String(k + 1).padStart(2, "0")}</span>
                <span className={`absolute inset-x-5 bottom-5 font-serif text-[32px] leading-[1.02] transition-opacity duration-500 ${d === 0 ? "opacity-100" : "opacity-0"}`}>{t.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active treatment copy (desktop) */}
      <div className="absolute bottom-14 right-12 z-20 hidden w-[440px] md:block before:pointer-events-none before:absolute before:-inset-x-16 before:-inset-y-12 before:-z-10 before:bg-[radial-gradient(closest-side,rgba(8,9,11,.92),rgba(8,9,11,.6)_60%,transparent)]" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.div
            key={cur.slug}
            initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -16, filter: "blur(6px)" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <Status t={cur} />
            <h3 className="mt-3 font-serif text-[56px] leading-none">{cur.title}</h3>
            <p className="mt-4 text-[15px] leading-relaxed text-platinum">{cur.summary}</p>
          </motion.div>
        </AnimatePresence>
        <div className="mt-6 flex items-center gap-2.5">
          <button type="button" onClick={() => setOpen(cur)} className={btnPrimary}>
            Explore treatment
          </button>
          <button type="button" onClick={() => go(i - 1)} aria-label="Previous treatment" className="glass h-[52px] w-[52px] rounded-full">
            ←
          </button>
          <button type="button" onClick={() => go(i + 1)} aria-label="Next treatment" className="glass h-[52px] w-[52px] rounded-full">
            →
          </button>
          <span className="ml-2 text-xs text-silver">
            {String(i + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}
          </span>
        </div>
        {pinned && <p className="mt-5 text-xs text-silver">Scroll, drag, or use the arrow keys to rotate.</p>}
      </div>

      {/* Mobile: swipeable cards */}
      <ul className="hide-scrollbar mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4 md:hidden" aria-label="Treatments">
        {treatments.map((t) => (
          <li key={t.slug} className="w-[78vw] shrink-0 snap-center">
            <button type="button" onClick={() => setOpen(t)} className="relative block aspect-[3/4] w-full overflow-hidden border border-pearl/15 text-left">
              <Image src={img(t.media)} alt="" fill sizes="78vw" className="grade object-cover" />
              <span className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/30 to-transparent" />
              <span className="absolute inset-x-5 bottom-5">
                <Status t={t} />
                <span className="mt-2 block font-serif text-[34px] leading-none">{t.title}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <TreatmentDetail t={open} onClose={() => setOpen(null)} />
    </section>
  );
}

function TreatmentDetail({ t, onClose }: { t: Treatment | null; onClose: () => void }) {
  const lenis = useLenis();
  useEffect(() => {
    if (!t) return;
    lenis?.stop();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", onKey);
    return () => {
      lenis?.start();
      removeEventListener("keydown", onKey);
    };
  }, [t, lenis, onClose]);

  return (
    <AnimatePresence>
      {t && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="treatment-dialog-title"
          className="fixed inset-0 z-[80] grid overflow-y-auto bg-[#050607]/97 md:grid-cols-2"
          initial={{ clipPath: "inset(50% 0 50% 0)" }}
          animate={{ clipPath: "inset(0% 0 0% 0)" }}
          exit={{ clipPath: "inset(50% 0 50% 0)" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          data-lenis-prevent
        >
          <motion.div className="relative min-h-[40svh] overflow-hidden" initial={{ scale: 1.2 }} animate={{ scale: 1 }} transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}>
            <Image src={img(t.media)} alt={t.media.alt} fill sizes="50vw" className="grade object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#050607] max-md:bg-gradient-to-b" />
          </motion.div>
          <div className="flex flex-col gap-5 px-6 py-12 md:px-16 md:py-24">
            <Status t={t} />
            <h2 id="treatment-dialog-title" className="font-serif text-[clamp(48px,5vw,80px)] leading-[.95]">
              {t.title}
            </h2>
            <p className="text-[17px] leading-relaxed text-platinum">{t.summary}</p>
            <ol className="mt-2 flex flex-col border-t border-pearl/10">
              {t.what.map((w, k) => (
                <li key={k} className="flex gap-4 border-b border-pearl/10 py-3 text-[15px] text-platinum">
                  <span className="text-silver">{String(k + 1).padStart(2, "0")}</span>
                  {w}
                </li>
              ))}
            </ol>
            <p className="text-sm leading-relaxed text-silver">
              {t.note} Suitability is decided only after an in-person examination. No outcome is guaranteed.
            </p>
            <div className="mt-2 flex flex-wrap gap-3">
              {t.confirmed && (
                <a href="#appointment" onClick={onClose} className={btnPrimary}>
                  Request an appointment
                </a>
              )}
              <Link href={`/treatments/${t.slug}`} className={btnGlass}>
                Full treatment page
              </Link>
              <button type="button" onClick={onClose} className={btnGlass} autoFocus>
                Close
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
