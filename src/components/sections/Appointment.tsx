"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { clinic, directionsUrl, telUrl, whatsappUrl } from "@/content/site";
import { useInView, useNearViewport, usePrefersReducedMotion, useQuality } from "@/lib/motion";
import { TOOTH_PATH } from "@/lib/toothPath";
import { Wipe } from "@/components/ui/Wipe";
import { gsap } from "@/lib/gsap";
import { Magnetic, btnGlass, btnPrimary } from "@/components/ui/Magnetic";
import { AppointmentForm } from "./AppointmentForm";

const StageScene = dynamic(() => import("@/components/three/StageScene"), { ssr: false });

/** Chapter 10 — the illuminated stage, contact actions and the appointment request form. */
export function Appointment() {
  const stage = useRef<HTMLDivElement>(null);
  const quality = useQuality();
  const reduced = usePrefersReducedMotion();
  const near = useNearViewport(stage);
  const inView = useInView(stage, "100px");
  const webgl = quality !== null && quality !== "none";
  const dot = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.set(dot.current, { xPercent: -50, yPercent: -50 });
      const tl = gsap.timeline({ scrollTrigger: { trigger: stage.current, start: "top 85%", end: "top 15%", scrub: 0.6 } });
      tl.to(dot.current, { width: "min(46vw,560px)", height: "18vh", borderRadius: 0, ease: "power3.inOut", duration: 0.5 })
        .set(dot.current, { transformOrigin: "right center" })
        .to(dot.current, { scaleX: 0, ease: "power3.inOut", duration: 0.5 });
      gsap.from(content.current, { opacity: 0, y: 40, ease: "none", scrollTrigger: { trigger: stage.current, start: "top 55%", end: "top 15%", scrub: 0.6 } });
    }, stage);
    return () => ctx.revert();
  }, []);

  return (
    <section id="appointment" aria-labelledby="appointment-title" className="relative bg-[#050607] pb-24">
      <div ref={stage} className="relative h-[100svh] min-h-[700px] overflow-hidden">
        {webgl && near ? (
          <div className="absolute inset-0 animate-[fadeIn_1.4s_ease_both]">
            <StageScene quality={quality!} active={inView && !reduced} />
          </div>
        ) : (
          quality !== null && (
            <div aria-hidden="true" className="absolute inset-x-0 bottom-[6%] flex flex-col items-center">
              <svg viewBox="0 0 260 380" className="h-[18vh] w-auto">
                <path d={TOOTH_PATH} fill="#e9e8e4" />
              </svg>
              <div className="h-[22vh] w-[min(62vw,520px)] border-t border-pearl/60 bg-[linear-gradient(180deg,#3a3e44,#101214)]" />
            </div>
          )
        )}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(#050607_0,rgba(5,6,7,.75)_22%,transparent_48%),linear-gradient(transparent_80%,#050607)]" />

        {/* Intro: a dot opens into a block, the block wipes away to reveal the stage. */}
        <div aria-hidden="true" ref={dot} className="pointer-events-none absolute left-1/2 top-[34%] z-20 h-4 w-4 rounded-full bg-pearl motion-reduce:hidden" />

        <div ref={content} className="relative z-10 mx-auto flex max-w-[900px] flex-col items-center px-6 pt-[13vh] text-center">
          <p className="eyebrow">Contact · Appointment</p>
          <h2 id="appointment-title" className="mt-5 font-serif text-[clamp(46px,6vw,96px)] leading-[.95]">
            <Wipe>Your Next Chapter</Wipe>
            <br />
            <Wipe delay={0.12}>
              Begins With a <i className="text-platinum">Smile.</i>
            </Wipe>
          </h2>
          <p className="mt-6 max-w-[520px] text-[15px] leading-relaxed text-platinum">
            Tell us what you need and when suits you. The clinic calls back to confirm a time.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-2.5">
            <Magnetic href="#request" className={btnPrimary} data-cursor="Book">Book an Appointment</Magnetic>
            <Magnetic href={telUrl} className={`${btnGlass} max-md:!hidden`}>Call {clinic.phoneDisplay}</Magnetic>
            <Magnetic href={whatsappUrl("Hello Endo Dental Clinic, I'd like to request an appointment.")} className={`${btnGlass} max-md:!hidden`}>WhatsApp</Magnetic>
            <Magnetic href={directionsUrl} target="_blank" rel="noopener" className={btnGlass}>Directions ↗</Magnetic>
          </div>
        </div>
      </div>

      <div id="request" className="mx-auto grid max-w-[1440px] scroll-mt-24 gap-12 border border-pearl/12 bg-pearl/[.025] p-6 md:mx-12 md:grid-cols-[4fr_8fr] md:gap-16 md:p-12 xl:mx-auto">
        <div>
          <h3 className="font-serif text-[44px] leading-[1.05]">Request an appointment</h3>
          <p className="mt-4 text-[15px] leading-relaxed text-platinum">Four quick steps. The clinic will call you to confirm a time.</p>
          <p className="mt-6 text-sm text-silver">Prefer to talk? <a className="text-pearl underline underline-offset-4" href={telUrl}>{clinic.phoneDisplay}</a></p>
        </div>
        <AppointmentForm />
      </div>
    </section>
  );
}
