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

const flyVariants = {
  enter: (d: number) => ({ opacity: 0, x: d * 260, z: -420, rotateY: d * -40, rotateZ: d * 6 }),
  center: { opacity: 1, x: 0, y: 0, z: 0, rotateY: 0, rotateZ: 0 },
  leave: (d: number) => ({ opacity: 0, x: d * -300, y: -60, z: -300, rotateY: d * 45, rotateZ: d * -10 }),
};

/** Background cards that drift around the hero card, like loose prints on a table. */
const debris = [
  { x: "20%", y: "6%", w: 190, r: -14, spin: 3, speed: 1, off: 1, o: 0.75, blur: 0, dur: 7 },
  { x: "64%", y: "4%", w: 150, r: 10, spin: -4, speed: 2, off: 2, o: 0.5, blur: 1.5, dur: 9 },
  { x: "17%", y: "72%", w: 220, r: 9, spin: -2, speed: 1, off: 3, o: 0.6, blur: 0.8, dur: 8 },
  { x: "58%", y: "80%", w: 170, r: -8, spin: 5, speed: 2, off: 4, o: 0.7, blur: 0, dur: 10 },
  { x: "36%", y: "-4%", w: 120, r: 22, spin: 6, speed: 1, off: 5, o: 0.3, blur: 3, dur: 11 },
];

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
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const dirRef = useRef(1);
  const prevI = useRef(0);
  if (prevI.current !== i) {
    const fwd = (i - prevI.current + N) % N;
    dirRef.current = fwd <= N / 2 ? 1 : -1;
    prevI.current = i;
  }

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
      <div className="px-6 md:absolute md:left-12 md:top-24 md:px-0">
        <p className="eyebrow">Chapter 04 · Treatments</p>
        <h2 id="treatments-title" tabIndex={-1} className="mt-4 font-serif text-[clamp(44px,4vw,64px)] leading-none md:text-[15px] md:font-sans md:uppercase md:tracking-[.3em] md:text-silver">
          Care, <i className="text-platinum md:not-italic">in focus.</i>
        </h2>
      </div>

      {/* Ruler index (desktop) */}
      <nav aria-label="Treatment index" className="absolute left-12 top-1/2 z-20 hidden -translate-y-1/2 flex-col md:flex">
        {treatments.map((t, k) => (
          <div key={t.slug} className="flex flex-col">
            <button
              type="button"
              onClick={() => go(k)}
              aria-current={k === i ? "true" : undefined}
              className={`group flex min-h-7 items-center gap-3 text-left text-[11px] uppercase tracking-[.18em] transition-colors ${k === i ? "text-[#e8b07a]" : "text-[#6f757d] hover:text-platinum"}`}
            >
              <span className={`h-[2px] bg-current transition-all duration-500 ${k === i ? "w-7" : "w-4 group-hover:w-5"}`} />
              {t.short}
            </button>
            {k < N - 1 && (
              <span aria-hidden="true" className="ml-0 flex flex-col gap-[5px] py-1.5">
                {[0, 1, 2].map((x) => (
                  <span key={x} className="block h-px w-2 bg-pearl/20" />
                ))}
              </span>
            )}
          </div>
        ))}
      </nav>

      {/* Floating debris cards (desktop) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden md:block">
        {debris.map((d, k) => {
          const t = treatments[(i + d.off) % N];
          return (
            <div
              key={k}
              className="absolute overflow-hidden border border-pearl/10 shadow-[0_30px_80px_rgba(0,0,0,.6)] transition-all duration-[1400ms] ease-[cubic-bezier(.16,1,.3,1)]"
              style={{
                left: d.x,
                top: d.y,
                width: d.w,
                height: d.w * 0.66,
                transform: `translate3d(0, ${((i * d.speed) % 3) * 24 - 24}px, 0) rotate(${d.r + i * d.spin}deg)`,
                opacity: d.o,
                filter: d.blur ? `blur(${d.blur}px)` : undefined,
                animation: `float ${d.dur}s ease-in-out ${k * -1.7}s infinite alternate`,
              }}
            >
              <Image src={img(t.media)} alt="" fill sizes="240px" className="grade-strong object-cover" />
            </div>
          );
        })}
      </div>

      {/* Hero card (desktop) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 hidden [perspective:1400px] md:block"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setTilt({ x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2 });
        }}
        onPointerLeave={() => setTilt({ x: 0, y: 0 })}
        onPointerDown={(e) => (drag.current = { x: e.clientX, id: i })}
        onPointerUp={(e) => {
          if (!drag.current) return;
          const dx = e.clientX - drag.current.x;
          if (Math.abs(dx) > 40) go(drag.current.id + (dx < 0 ? 1 : -1));
          drag.current = null;
        }}
      >
        <div
          className="absolute left-[44%] top-1/2 h-[min(30vw,360px)] w-[min(40vw,520px)] [transform-style:preserve-3d] transition-transform duration-500 ease-out"
          style={{ transform: `translate(-50%,-50%) rotateY(${tilt.x * 10 - 8}deg) rotateX(${-tilt.y * 8 + 4}deg)` }}
        >
          <AnimatePresence initial={false} custom={dirRef.current}>
            <motion.button
              key={cur.slug}
              type="button"
              tabIndex={-1}
              onClick={() => setOpen(cur)}
              custom={dirRef.current}
              variants={flyVariants}
              initial="enter"
              animate="center"
              exit="leave"
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 overflow-hidden rounded-[6px] border border-pearl/30 bg-graphite shadow-[0_50px_140px_rgba(0,0,0,.75),0_0_90px_rgba(169,196,214,.12)]"
            >
              <Image src={img(cur.media)} alt="" fill sizes="560px" className="grade object-cover" />
              <span className="absolute inset-0 bg-[linear-gradient(120deg,rgba(255,255,255,.14),transparent_35%,transparent_70%,rgba(0,0,0,.35))]" />
              <span className="absolute left-5 top-4 text-[11px] uppercase tracking-[.24em] text-pearl/90">{cur.short}</span>
            </motion.button>
          </AnimatePresence>
        </div>
      </div>

      {/* Active treatment copy (desktop) */}
      <div className="absolute right-12 top-1/2 z-20 hidden w-[min(34vw,440px)] -translate-y-1/2 md:block" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.div
            key={cur.slug}
            initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -16, filter: "blur(6px)" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="text-xs tracking-[.2em] text-silver">
              {String(i + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}
            </p>
            <h3 className="mt-3 font-serif text-[clamp(44px,4.4vw,68px)] leading-[.95]">{cur.title}</h3>
            <div className="mt-4"><Status t={cur} /></div>
            <p className="mt-4 text-[15px] leading-relaxed text-platinum">{cur.summary}</p>
          </motion.div>
        </AnimatePresence>
        <div className="mt-7 flex items-center gap-2.5">
          <button type="button" onClick={() => setOpen(cur)} className={btnPrimary}>
            Explore treatment
          </button>
          <button type="button" onClick={() => go(i - 1)} aria-label="Previous treatment" className="glass h-[52px] w-[52px] rounded-full">
            ←
          </button>
          <button type="button" onClick={() => go(i + 1)} aria-label="Next treatment" className="glass h-[52px] w-[52px] rounded-full">
            →
          </button>
        </div>
        {pinned && <p className="mt-5 text-xs text-silver">Scroll, drag, or use the arrow keys.</p>}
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
