"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { media, img } from "@/content/media";

type Side = "L" | "R" | null;

const worlds = [
  {
    id: "L" as const,
    href: "#treatments",
    eyebrow: "Dental excellence",
    title: ["Precision,", "with care."],
    body: "Clinical expertise and patient-first care, with root canal treatment, extractions and fillings at Endo Dental Clinic.",
    cta: "Enter the clinic",
    photo: media.dentalExam,
    photo2: media.clinicRoom,
  },
  {
    id: "R" as const,
    href: "#fitness",
    eyebrow: "Fitness & wellness",
    title: ["Strength,", "every day."],
    body: "Dr. Dutta's fitness journey and wellness content, from training and mobility to nutrition.",
    cta: "Enter the studio",
    photo: media.fitDeadlift,
    photo2: media.yogaSunset,
  },
];

/** Chapter 03 — split screen. Hover grows one world and contracts the other; pointer moves the photography. */
export function TwoWorlds() {
  const [side, setSide] = useState<Side>(null);
  const root = useRef<HTMLElement>(null);

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !root.current) return;
    const r = root.current.getBoundingClientRect();
    root.current.style.setProperty("--mx", String((e.clientX - r.left) / r.width - 0.5));
    root.current.style.setProperty("--my", String((e.clientY - r.top) / r.height - 0.5));
  };

  return (
    <section
      ref={root}
      id="worlds"
      aria-labelledby="worlds-title"
      onPointerMove={onMove}
      onPointerLeave={() => setSide(null)}
      className="relative flex min-h-[100svh] flex-col bg-obsidian md:flex-row"
    >
      <div className="pointer-events-none absolute inset-x-0 top-24 z-20 px-6 text-center md:top-28">
        <p className="eyebrow">Chapter 03 · Dr. Aparajita Dutta</p>
        <h2 id="worlds-title" className="mt-4 font-serif text-[clamp(48px,6.4vw,96px)] leading-none tracking-[-0.02em]">
          Two Worlds. <i className="text-platinum">One Vision.</i>
        </h2>
      </div>

      {worlds.map((w) => {
        const grow = side === w.id ? 1.9 : side && side !== w.id ? 0.62 : 1;
        const hidden = side && side !== w.id;
        const dir = w.id === "L" ? -1 : 1;
        return (
          <a
            key={w.id}
            href={w.href}
            onPointerEnter={(e) => e.pointerType === "mouse" && setSide(w.id)}
            onFocus={() => setSide(w.id)}
            data-cursor="Enter"
            className="group relative min-h-[78svh] overflow-hidden border-pearl/10 md:min-h-[100svh] md:basis-0 md:border-r md:transition-[flex-grow] md:duration-1000 md:ease-[cubic-bezier(.16,1,.3,1)]"
            style={{ flexGrow: grow }}
          >
            <div
              className="absolute -inset-10 transition-transform duration-700 ease-out"
              style={{ transform: `translate(calc(var(--mx,0) * ${dir * 28}px), calc(var(--my,0) * 18px)) scale(1.06)` }}
            >
              <Image src={img(w.photo)} alt={w.photo.alt} fill sizes="(max-width:768px) 100vw, 66vw" className="grade object-cover" />
              <div className="absolute bottom-[14%] right-[8%] hidden aspect-[3/4] w-[22%] overflow-hidden border border-pearl/20 shadow-2xl md:block" style={{ transform: `translate(calc(var(--mx,0) * ${dir * -40}px), calc(var(--my,0) * -30px))` }}>
                <Image src={img(w.photo2)} alt="" fill sizes="20vw" className="grade object-cover" />
              </div>
            </div>
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,9,11,.55),rgba(8,9,11,.25)_40%,rgba(8,9,11,.92))]" />
            <div className={`absolute inset-x-6 bottom-12 md:inset-x-12 md:bottom-14 ${w.id === "R" ? "md:text-right" : ""}`}>
              <p className="eyebrow">{w.eyebrow}</p>
              <h3
                className="mt-4 font-serif text-[clamp(52px,5.2vw,80px)] leading-[.95] transition-[clip-path] duration-1000 ease-[cubic-bezier(.16,1,.3,1)]"
                style={{ clipPath: hidden ? "inset(0 0 100% 0)" : "inset(0 0 0 0)" }}
              >
                {w.title[0]}
                <br />
                <i className="text-platinum">{w.title[1]}</i>
              </h3>
              <p
                className={`mt-5 max-w-md text-[15px] leading-relaxed text-platinum transition-[clip-path] delay-100 duration-1000 ${w.id === "R" ? "md:ml-auto" : ""}`}
                style={{ clipPath: hidden ? "inset(0 0 100% 0)" : "inset(0 0 0 0)" }}
              >
                {w.body}
              </p>
              <span className="mt-6 inline-block border-b border-pearl pb-1.5 text-[13px] font-semibold uppercase tracking-[.14em]">
                {w.cta} →
              </span>
            </div>
          </a>
        );
      })}
    </section>
  );
}
