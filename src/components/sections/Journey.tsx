"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { media, img, type Media } from "@/content/media";
import { clinic } from "@/content/site";

type Stage = { n: string; title: string; text: string; photo: Media; layout: "wide" | "type" | "rings" | "triptych" | "orbit" };

const stages: Stage[] = [
  { n: "01", title: "Discover the clinic", text: "Nidhi Complex, Rachenahalli Main Road, Thanisandra. A calm, modern space — take a look before you arrive.", photo: media.lobby, layout: "wide" },
  { n: "02", title: "Schedule a consultation", text: `Send a request online, on WhatsApp, or call ${clinic.phoneDisplay}. The clinic confirms your time.`, photo: media.consultation, layout: "type" },
  { n: "03", title: "Professional assessment", text: "An examination by Dr. Dutta, with imaging where it is clinically needed.", photo: media.dentalXray, layout: "rings" },
  { n: "04", title: "Discuss your options", text: "Treatment options, timing and costs explained clearly, so the decision is yours.", photo: media.dentalScan, layout: "triptych" },
  { n: "05", title: "Continued care", text: "Follow-up and aftercare advice to keep treatment on track.", photo: media.smile1, layout: "orbit" },
];

/** Chapter 08 — horizontal pinned journey; each stage has its own composition. */
export function Journey() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const t = track.current!;
      const tween = gsap.to(t, {
        x: () => -(t.scrollWidth - innerWidth),
        ease: "none",
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: () => `+=${t.scrollWidth - innerWidth}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });
      gsap.fromTo(bar.current, { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: section.current, start: "top top", end: () => `+=${t.scrollWidth - innerWidth}`, scrub: true } });
      // Parallax inside each panel, driven by the horizontal tween
      t.querySelectorAll<HTMLElement>("[data-par]").forEach((el) => {
        gsap.fromTo(el, { xPercent: -8 }, { xPercent: 8, ease: "none", scrollTrigger: { trigger: el, containerAnimation: tween, start: "left right", end: "right left", scrub: true } });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={section} id="journey" aria-labelledby="journey-title" className="relative overflow-hidden bg-[#0b0c0e] md:h-[100svh]">
      <div className="px-6 pt-28 md:absolute md:left-12 md:top-0 md:z-10 md:px-0">
        <p className="eyebrow">Chapter 08 · Your visit</p>
        <h2 id="journey-title" tabIndex={-1} className="mt-4 font-serif text-[clamp(44px,4.6vw,72px)] leading-none">
          From first look <i className="text-platinum">to follow-up.</i>
        </h2>
      </div>
      <div className="absolute bottom-10 left-12 right-12 hidden h-px bg-pearl/12 md:block">
        <div ref={bar} className="h-px origin-left bg-platinum" />
      </div>

      <div ref={track} className="flex flex-col gap-20 px-6 py-16 md:h-full md:w-max md:flex-row md:items-center md:gap-0 md:px-12 md:pt-48 md:pb-24">
        {stages.map((s) => (
          <article key={s.n} className="relative md:h-full md:w-[88vw] md:shrink-0 md:pr-[8vw] lg:w-[76vw]" aria-labelledby={`st-${s.n}`}>
            <StageBody s={s} />
          </article>
        ))}
      </div>
    </section>
  );
}

function Photo({ m, className = "", sizes = "50vw" }: { m: Media; className?: string; sizes?: string }) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div data-par className="absolute -inset-x-[10%] inset-y-0">
        <Image src={img(m)} alt={m.alt} fill sizes={sizes} className="grade object-cover" />
      </div>
    </div>
  );
}

function Title({ s }: { s: Stage }) {
  return (
    <>
      <p className="text-[12px] tracking-[.3em] text-silver">{s.n} / 05</p>
      <h3 id={`st-${s.n}`} className="mt-3 font-serif text-[clamp(40px,4vw,64px)] leading-none">
        {s.title}
      </h3>
      <p className="mt-4 max-w-md text-[15px] leading-relaxed text-platinum">{s.text}</p>
    </>
  );
}

function StageBody({ s }: { s: Stage }) {
  switch (s.layout) {
    case "wide":
      return (
        <div className="grid h-full items-center gap-8 md:grid-cols-[1.5fr_1fr]">
          <Photo m={s.photo} className="aspect-[4/3] md:aspect-auto md:h-[64%] md:[transform:perspective(1200px)_rotateY(8deg)]" />
          <div><Title s={s} /></div>
        </div>
      );
    case "type":
      return (
        <div className="relative flex h-full flex-col justify-center">
          <p aria-hidden="true" className="font-serif text-[clamp(90px,15vw,240px)] leading-[.85] tracking-[-0.03em] text-pearl/90">Schedule.</p>
          <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-end">
            <Photo m={s.photo} className="aspect-[4/3] w-full md:w-[34%]" sizes="30vw" />
            <div><Title s={s} /></div>
          </div>
        </div>
      );
    case "rings":
      return (
        <div className="grid h-full items-center gap-8 md:grid-cols-[1fr_1.3fr]">
          <div><Title s={s} /></div>
          <div className="relative aspect-square md:aspect-auto md:h-[70%]">
            <Photo m={s.photo} className="absolute inset-[12%] rounded-full" />
            {[0, 1, 2].map((r) => (
              <span key={r} aria-hidden="true" className="absolute rounded-full border border-ice/40" style={{ inset: `${r * 6}%`, opacity: 1 - r * 0.3 }} />
            ))}
          </div>
        </div>
      );
    case "triptych":
      return (
        <div className="flex h-full flex-col justify-center gap-8">
          <div className="grid grid-cols-3 items-end gap-3 [perspective:1400px] md:h-[52%]">
            <Photo m={media.dentalChair} className="aspect-[3/4] md:aspect-auto md:h-[78%] md:[transform:rotateY(16deg)]" sizes="20vw" />
            <Photo m={s.photo} className="aspect-[3/4] md:aspect-auto md:h-full" sizes="25vw" />
            <Photo m={media.clinicRoom2} className="aspect-[3/4] md:aspect-auto md:h-[78%] md:[transform:rotateY(-16deg)]" sizes="20vw" />
          </div>
          <div><Title s={s} /></div>
        </div>
      );
    default:
      return (
        <div className="grid h-full items-center gap-10 md:grid-cols-[auto_1fr]">
          <div className="relative mx-auto aspect-square w-[min(70vw,42vh)]">
            <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full" aria-hidden="true">
              <circle cx="200" cy="200" r="190" fill="none" stroke="rgba(242,240,235,.15)" />
              <path d="M200 10 A190 190 0 1 1 45 310" fill="none" stroke="#c9ccd1" strokeWidth="2" />
              <circle cx="45" cy="310" r="6" fill="#f2f0eb" />
            </svg>
            <Photo m={s.photo} className="absolute inset-[9%] rounded-full" sizes="40vh" />
          </div>
          <div>
            <Title s={s} />
            <a href="#appointment" className="mt-8 inline-flex rounded-full bg-pearl px-7 py-4 text-sm font-semibold text-obsidian">
              Start with a consultation
            </a>
          </div>
        </div>
      );
  }
}
