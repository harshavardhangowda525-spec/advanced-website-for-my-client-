"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { clinic } from "@/content/site";
import { media, img } from "@/content/media";
import { MaskText } from "@/components/ui/MaskText";
import { btnGlass, btnPrimary } from "@/components/ui/Magnetic";

function Pending({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-dashed border-[#d9b48a]/50 px-3 py-1 text-[12px] text-[#d9b48a]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#d9b48a]" aria-hidden="true" />
      {label} — awaiting details from the clinic
    </span>
  );
}

const facts = [
  { k: "Qualifications", v: clinic.qualifications },
  { k: "Experience", v: clinic.experience },
  { k: "Registration", v: clinic.registration },
  { k: "Practice", v: "Endo Dental Clinic, Thanisandra, Bengaluru" },
];

/** Chapter 06 — editorial doctor story: portrait opens from a slit, scales down as the reader scrolls. */
export function Doctor() {
  const section = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const swap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        frame.current,
        { clipPath: "inset(0% 46% 0% 46%)" },
        { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: frame.current, start: "top 85%", end: "top 15%", scrub: 0.8 } },
      );
      gsap.fromTo(photo.current, { scale: 1.25, yPercent: -6 }, { scale: 1, yPercent: 6, ease: "none", scrollTrigger: { trigger: frame.current, start: "top bottom", end: "bottom top", scrub: true } });
      gsap.fromTo(line.current, { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: line.current, start: "top 85%", end: "top 45%", scrub: 0.6 } });
      gsap.fromTo(
        swap.current,
        { clipPath: "inset(0 100% 0 0)" },
        { clipPath: "inset(0 0% 0 0)", ease: "none", scrollTrigger: { trigger: swap.current, start: "top 75%", end: "bottom 60%", scrub: 0.6 } },
      );
    }, section);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={section} id="doctor" aria-labelledby="doctor-title" className="relative bg-obsidian pb-28">
      <div ref={frame} className="relative h-[92svh] overflow-hidden">
        <div ref={photo} className="absolute inset-0">
          <Image src={img(media.doctorStandIn)} alt="Representative portrait — to be replaced with Dr. Aparajita Dutta's photograph" fill sizes="100vw" className="grade object-cover object-[50%_25%]" />
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,9,11,.94)_0,rgba(8,9,11,.5)_50%,rgba(8,9,11,.1)),linear-gradient(transparent_55%,#08090b)]" />
        <span className="glass absolute right-6 top-24 rounded-full px-3 py-1.5 text-[11px] text-platinum md:right-12">Representative image · portrait to be supplied</span>
        <div className="absolute bottom-14 left-6 max-w-[760px] md:left-12">
          <p className="eyebrow">Chapter 06 · The doctor</p>
          <MaskText
            as="h2"
            id="doctor-title"
            mode="scroll"
            className="mt-5 font-serif text-[clamp(64px,9vw,140px)] leading-[.88] tracking-[-0.025em]"
            lines={["Dr. Aparajita", <i key="d" className="text-platinum">Dutta</i>]}
          />
          <p className="mt-6 max-w-xl text-[clamp(16px,1.3vw,19px)] font-light leading-relaxed text-platinum">
            Dentist at Endo Dental Clinic, Bengaluru — and a fitness content creator who brings the same discipline to her own wellbeing.
          </p>
        </div>
      </div>

      <div className="mx-auto mt-16 grid max-w-[1440px] gap-16 px-6 md:grid-cols-[5fr_7fr] md:px-12">
        <div className="flex flex-col gap-6">
          {clinic.philosophy ? (
            <MaskText as="blockquote" className="font-serif text-[40px] italic leading-[1.2]" lines={[`“${clinic.philosophy}”`]} />
          ) : (
            <>
              <p className="font-serif text-[clamp(30px,3vw,40px)] italic leading-[1.2] text-pearl/90">Her philosophy of care, in her own words.</p>
              <Pending label="Philosophy & biography" />
            </>
          )}
          <div ref={swap} className="relative mt-6 grid aspect-[16/10] grid-cols-2 gap-1.5 overflow-hidden">
            <div className="relative">
              <Image src={img(media.consultation)} alt={media.consultation.alt} fill sizes="25vw" className="grade object-cover" />
              <span className="absolute bottom-3 left-3 text-[11px] uppercase tracking-[.2em]">In the clinic</span>
            </div>
            <div className="relative">
              <Image src={img(media.fitWoman)} alt={media.fitWoman.alt} fill sizes="25vw" className="grade object-cover" />
              <span className="absolute bottom-3 right-3 text-[11px] uppercase tracking-[.2em]">In training</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col">
          <dl className="grid grid-cols-1 border-t border-pearl/15 sm:grid-cols-2">
            {facts.map((f, i) => (
              <div key={f.k} className={`border-b border-pearl/15 py-6 ${i % 2 ? "sm:border-l sm:pl-6" : "sm:pr-6"}`}>
                <dt className="text-[11px] uppercase tracking-[.24em] text-silver">{f.k}</dt>
                <dd className="mt-3 text-base">{f.v ?? <Pending label={f.k} />}</dd>
              </div>
            ))}
          </dl>

          <p className="mt-12 text-[11px] uppercase tracking-[.28em] text-silver">Milestones</p>
          <div ref={line} className="mt-5 h-px origin-left bg-gradient-to-r from-platinum to-platinum/10" />
          <ol className="mt-6 grid grid-cols-2 gap-6 md:grid-cols-4">
            {["Dental degree", "Endo Dental Clinic", "Fitness journey", "Content creation"].map((m) => (
              <li key={m}>
                <p className="font-serif text-[26px] text-pearl/50">Year —</p>
                <p className="mt-1 text-[13px] text-platinum">{m}</p>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-xs text-silver">Years and details to be confirmed by Dr. Dutta.</p>

          <div className="mt-12 flex flex-wrap gap-3">
            <a href="#appointment" className={btnPrimary}>
              Book with Dr. Dutta
            </a>
            <a href="#fitness" className={btnGlass}>
              Her wellness journey →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
