"use client";
import { Wipe } from "@/components/ui/Wipe";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { clinic, mapsSearchUrl } from "@/content/site";
import { reviews, reviewTopics } from "@/content/reviews";
import { btnGlass } from "@/components/ui/Magnetic";

function GlowCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      onPointerMove={(e) => {
        const b = ref.current!.getBoundingClientRect();
        ref.current!.style.setProperty("--gx", `${e.clientX - b.left}px`);
        ref.current!.style.setProperty("--gy", `${e.clientY - b.top}px`);
      }}
      className={`glass group relative overflow-hidden bg-pearl/[.035] transition-colors duration-500 hover:border-pearl/40 ${className}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: "radial-gradient(360px circle at var(--gx) var(--gy), rgba(169,196,214,.16), transparent 60%)" }}
      />
      {children}
    </div>
  );
}

/** Chapter 09 — testimonials. Only genuine reviews; until supplied, the verified summary and review topics. */
export function Testimonials() {
  const [i, setI] = useState(0);
  const [cardW, setCardW] = useState(544);
  useEffect(() => {
    const on = () => setCardW(Math.min(innerWidth * 0.86, 520) + 24);
    on();
    addEventListener("resize", on);
    return () => removeEventListener("resize", on);
  }, []);
  const items = reviews.length ? reviews : null;
  const count = items ? items.length : reviewTopics.length;

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="relative overflow-hidden bg-obsidian px-6 py-32 md:px-12">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-10">
        <div>
          <p className="eyebrow">Chapter 09 · In their words</p>
          <h2 id="reviews-title" className="mt-4 font-serif text-[clamp(52px,5.6vw,88px)] leading-none">
            <Wipe>
              Patients, <i className="text-platinum">in their words.</i>
            </Wipe>
          </h2>
        </div>
        <div className="flex items-end gap-8">
          <div className="text-right">
            <p className="font-serif text-[72px] leading-none">{clinic.google.rating.toFixed(1)}</p>
            <p className="mt-2 text-[13px] text-platinum" aria-label={`${clinic.google.rating} out of 5 from ${clinic.google.reviewCount} Google reviews`}>
              <span aria-hidden="true">★★★★★</span> · {clinic.google.reviewCount} Google reviews
            </p>
            {!clinic.google.verified && <p className="mt-1 text-[11px] text-silver">Figures as supplied by the clinic; verification pending.</p>}
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setI((v) => Math.max(0, v - 1))} disabled={i === 0} aria-label="Previous" className="glass h-[52px] w-[52px] rounded-full disabled:opacity-30">←</button>
            <button type="button" onClick={() => setI((v) => Math.min(count - 1, v + 1))} disabled={i >= count - 1} aria-label="Next" className="glass h-[52px] w-[52px] rounded-full disabled:opacity-30">→</button>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-16 max-w-[1440px]">
        <motion.div
          className="flex gap-6"
          animate={{ x: -i * cardW }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.15}
          onDragEnd={(_, info) => {
            if (info.offset.x < -60) setI((v) => Math.min(count - 1, v + 1));
            if (info.offset.x > 60) setI((v) => Math.max(0, v - 1));
          }}
        >
          {items
            ? items.map((r) => (
                <GlowCard key={r.name + r.date} className="flex min-h-[340px] w-[min(86vw,520px)] shrink-0 flex-col justify-between p-9">
                  <div>
                    {r.treatment && <p className="text-[11px] uppercase tracking-[.24em] text-ice">{r.treatment}</p>}
                    <blockquote className="mt-5 font-serif text-[28px] leading-[1.3]">“{r.text}”</blockquote>
                  </div>
                  <p className="mt-8 flex justify-between border-t border-pearl/12 pt-5 text-sm">
                    {r.name}
                    <a href={r.sourceUrl} target="_blank" rel="noopener" className="text-silver underline-offset-4 hover:underline">Google · {r.date}</a>
                  </p>
                </GlowCard>
              ))
            : reviewTopics.map((t) => (
                <GlowCard key={t.title} className="flex min-h-[380px] w-[min(86vw,520px)] shrink-0 flex-col justify-between">
                  <div className="relative h-44 overflow-hidden">
                    <Image src={`/images/${t.media}.jpg`} alt="" fill sizes="520px" className="grade-strong object-cover opacity-70 transition-transform duration-[2s] group-hover:scale-105" />
                    <span className="absolute inset-0 bg-gradient-to-b from-transparent to-[#0d0f12]" />
                  </div>
                  <div className="p-9 pt-4">
                    <p className="text-[11px] uppercase tracking-[.24em] text-ice">Mentioned in Google reviews</p>
                    <p className="mt-4 font-serif text-[36px] leading-[1.1]">{t.title}</p>
                    <p className="mt-3 text-sm text-silver">Patient quotes appear here once shared with permission.</p>
                  </div>
                </GlowCard>
              ))}
        </motion.div>
      </div>

      <div className="mx-auto mt-12 flex max-w-[1440px] flex-wrap items-center justify-between gap-6">
        <p className="max-w-xl text-xs leading-relaxed text-silver">
          Only genuine reviews from the clinic&apos;s Google profile are shown, with the source linked. No patient photographs are used without written consent.
        </p>
        <a href={mapsSearchUrl} target="_blank" rel="noopener" className={btnGlass}>
          Read all reviews on Google ↗
        </a>
      </div>
    </section>
  );
}
