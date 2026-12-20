"use client";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { gsap } from "@/lib/gsap";
import { reels, reelCategories, type Reel } from "@/content/fitness";
import { clinic } from "@/content/site";
import { media, img } from "@/content/media";
import { useLenis } from "@/components/ui/SmoothScroll";
import { btnGlass, btnPrimary } from "@/components/ui/Magnetic";

/** Chapter 07 — fitness & content: kinetic type, spatial reel cards, hover previews, full-screen viewer. */
export function Fitness() {
  const section = useRef<HTMLElement>(null);
  const band = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLParagraphElement>(null);
  const [cat, setCat] = useState<(typeof reelCategories)[number]>("All");
  const [open, setOpen] = useState<number | null>(null);
  const list = useMemo(() => (cat === "All" ? reels : reels.filter((r) => r.category === cat)), [cat]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(band.current, { yPercent: -12, scale: 1.15 }, { yPercent: 12, scale: 1, ease: "none", scrollTrigger: { trigger: band.current, start: "top bottom", end: "bottom top", scrub: true } });
      gsap.fromTo(word.current, { xPercent: 8 }, { xPercent: -22, ease: "none", scrollTrigger: { trigger: word.current, start: "top bottom", end: "bottom top", scrub: true } });
    }, section);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={section} id="fitness" aria-labelledby="fitness-title" className="relative overflow-hidden bg-obsidian pb-28">
      {/* Full-width cinematic band with scroll-linked image movement */}
      <div className="relative h-[86svh] overflow-hidden">
        <div ref={band} className="absolute -inset-y-[12%] inset-x-0">
          <Image src={img(media.fitMono)} alt={media.fitMono.alt} fill sizes="100vw" className="grade-strong object-cover" />
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#08090b_0,rgba(8,9,11,.35)_30%,rgba(8,9,11,.4)_70%,#08090b)]" />
        <div className="absolute left-6 top-28 md:left-12">
          <p className="eyebrow">Chapter 07 · Fitness &amp; wellness</p>
          <h2 id="fitness-title" tabIndex={-1} className="mt-4 font-serif text-[clamp(52px,6vw,96px)] leading-[.95]">
            The doctor,
            <br />
            <i className="text-platinum">off duty.</i>
          </h2>
        </div>
        <p
          ref={word}
          aria-hidden="true"
          className="absolute bottom-6 left-0 whitespace-nowrap text-[clamp(110px,17vw,260px)] font-semibold leading-[.8] tracking-[-0.06em] text-pearl"
        >
          MOVE · RECOVER · NOURISH
        </p>
      </div>

      <div className="mx-auto mt-14 flex max-w-[1440px] flex-wrap items-center justify-between gap-6 px-6 md:px-12">
        <div role="tablist" aria-label="Content categories" className="flex flex-wrap gap-1.5">
          {reelCategories.map((c) => (
            <button
              key={c}
              role="tab"
              type="button"
              aria-selected={cat === c}
              onClick={() => setCat(c)}
              className="relative rounded-full px-5 py-3 text-sm"
            >
              {cat === c && <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full bg-pearl" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
              <span className={`relative ${cat === c ? "text-obsidian" : "text-platinum"}`}>{c}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2.5">
          {clinic.instagram ? (
            <a href={clinic.instagram.url} target="_blank" rel="noopener" className={btnPrimary}>
              Follow {clinic.instagram.handle} on Instagram
            </a>
          ) : (
            <span className="rounded-full border border-dashed border-[#d9b48a]/50 px-5 py-3 text-[13px] text-[#d9b48a]">Instagram handle — awaiting details from the clinic</span>
          )}
        </div>
      </div>

      <motion.ul layout className="mx-auto mt-10 grid max-w-[1440px] grid-cols-2 gap-4 px-6 [perspective:1600px] md:grid-cols-4 md:gap-6 md:px-12" aria-label="Fitness content">
        <AnimatePresence mode="popLayout">
          {list.map((r, k) => (
            <ReelCard key={r.id} r={r} k={k} onOpen={() => setOpen(reels.indexOf(r))} />
          ))}
        </AnimatePresence>
      </motion.ul>
      <p className="mx-auto mt-6 max-w-[1440px] px-6 text-xs text-silver md:px-12">
        Hover to preview, select to open the full-screen viewer. Photography is representative; Dr. Dutta&apos;s own reels will replace it.
      </p>

      <Viewer index={open} onClose={() => setOpen(null)} onIndex={setOpen} />
    </section>
  );
}

function ReelCard({ r, k, onOpen }: { r: Reel; k: number; onOpen: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const offsets = ["md:mt-0", "md:mt-16", "md:mt-6", "md:mt-24"];
  const tilt = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const b = ref.current.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
    ref.current.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 8}deg) translateZ(30px)`;
  };
  const reset = () => ref.current && (ref.current.style.transform = "");
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 60, rotateX: 18 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.8, delay: k * 0.05, ease: [0.16, 1, 0.3, 1] }}
      className={offsets[k % 4]}
    >
      <button
        ref={ref}
        type="button"
        onClick={onOpen}
        onPointerMove={tilt}
        onPointerEnter={() => video.current?.play().catch(() => {})}
        onPointerLeave={() => {
          reset();
          video.current?.pause();
        }}
        aria-label={`Open ${r.title} — ${r.category}`}
        data-cursor="View"
        className="group relative block aspect-[9/16] w-full overflow-hidden border border-pearl/12 text-left transition-[transform,border-color] duration-500 ease-out [transform-style:preserve-3d] hover:border-pearl/50"
      >
        <Image src={img(r.media)} alt={r.media.alt} fill sizes="(max-width:768px) 50vw, 25vw" className="grade object-cover transition-transform duration-[2.4s] ease-out group-hover:scale-110" />
        {r.video && <video ref={video} src={r.video} muted loop playsInline preload="none" className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity group-hover:opacity-100" />}
        <span className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-transparent to-obsidian/30" />
        <span className="absolute left-4 top-4 text-[10px] uppercase tracking-[.22em] text-platinum">{r.category}</span>
        <span className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-pearl/50 text-[10px] opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true">
          ▶
        </span>
        <span className="absolute inset-x-4 bottom-4 font-serif text-[clamp(22px,2vw,30px)] leading-none">{r.title}</span>
      </button>
    </motion.li>
  );
}

function Viewer({ index, onClose, onIndex }: { index: number | null; onClose: () => void; onIndex: (i: number) => void }) {
  const lenis = useLenis();
  const r = index !== null ? reels[index] : null;
  const step = useCallback((d: number) => index !== null && onIndex((index + d + reels.length) % reels.length), [index, onIndex]);
  useEffect(() => {
    if (index === null) return;
    lenis?.stop();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    addEventListener("keydown", onKey);
    return () => {
      lenis?.start();
      removeEventListener("keydown", onKey);
    };
  }, [index, lenis, onClose, step]);

  return (
    <AnimatePresence>
      {r && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`${r.title} viewer`}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#050607]/96 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          data-lenis-prevent
        >
          <div className="flex w-full max-w-5xl flex-col items-center gap-8 md:flex-row md:justify-center md:gap-14">
            <AnimatePresence mode="wait">
              <motion.div
                key={r.id}
                initial={{ opacity: 0, scale: 0.92, rotateY: -12 }}
                animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="relative aspect-[9/16] h-[62svh] overflow-hidden border border-pearl/15 md:h-[80svh]"
              >
                {r.video ? (
                  <video src={r.video} controls autoPlay playsInline className="h-full w-full object-cover" />
                ) : (
                  <>
                    <Image src={img(r.media)} alt={r.media.alt} fill sizes="45vh" className="grade object-cover" />
                    <span className="glass absolute inset-x-4 bottom-4 rounded px-4 py-3 text-xs text-platinum">Reel video to be added — showing representative still.</span>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
            <div className="flex w-full max-w-sm flex-col gap-4">
              <p className="eyebrow">{r.category}</p>
              <h3 className="font-serif text-5xl leading-none">{r.title}</h3>
              {r.instagramUrl && (
                <a href={r.instagramUrl} target="_blank" rel="noopener" className={`${btnPrimary} self-start`}>
                  Watch on Instagram
                </a>
              )}
              <div className="flex gap-2">
                <button type="button" onClick={() => step(-1)} aria-label="Previous" className="glass h-12 w-12 rounded-full">←</button>
                <button type="button" onClick={() => step(1)} aria-label="Next" className="glass h-12 w-12 rounded-full">→</button>
              </div>
            </div>
          </div>
          <button type="button" autoFocus onClick={onClose} className={`${btnGlass} absolute right-5 top-5`}>
            Close ✕
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
