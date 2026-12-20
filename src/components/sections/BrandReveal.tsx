"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { useInView, useNearViewport, usePrefersReducedMotion, useQuality } from "@/lib/motion";
import { TOOTH_PATH } from "@/lib/toothPath";

const ParticleBrand = dynamic(() => import("@/components/three/ParticleBrand"), { ssr: false });

const captions = ["The tunnel opens into darkness.", "Thousands of points find their form.", "Endo Dental Clinic."];

/** Chapter 02 — GPU particles assemble into a tooth, then into the clinic's wordmark, scrubbed by scroll. */
export function BrandReveal() {
  const section = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const pointer = useRef({ x: 9, y: 9 });
  const [stage, setStage] = useState(0);
  const [fontsReady, setFontsReady] = useState(false);
  const quality = useQuality();
  const reduced = usePrefersReducedMotion();
  const near = useNearViewport(section, "800px");
  const inView = useInView(section, "100px");
  const webgl = quality !== null && quality !== "none" && !reduced;

  useEffect(() => {
    document.fonts?.ready.then(() => setFontsReady(true));
    const el = section.current!;
    const ctx = gsap.context(() => {
      gsap.to(progress, {
        current: 1,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          onUpdate: (st) => setStage(st.progress < 0.3 ? 0 : st.progress < 0.62 ? 1 : 2),
        },
      });
    }, el);
    const onMove = (e: PointerEvent) => {
      pointer.current = { x: (e.clientX / innerWidth - 0.5) * 2, y: -(e.clientY / innerHeight - 0.5) * 2 };
    };
    const onLeave = () => (pointer.current = { x: 9, y: 9 });
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      ctx.revert();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <section id="brand" ref={section} aria-labelledby="brand-title" className="relative h-[240vh] bg-[#050607]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {webgl && near && fontsReady ? (
          <div className="absolute inset-0 animate-[fadeIn_1.2s_ease_both]">
            <ParticleBrand progress={progress} pointer={pointer} quality={quality!} active={inView} />
          </div>
        ) : (
          quality !== null &&
          !webgl && (
            <div aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center gap-6">
              <svg viewBox="0 0 260 380" className="h-[34vh] w-auto">
                <path d={TOOTH_PATH} fill="none" stroke="#c9ccd1" strokeWidth="1" strokeDasharray="2 5" />
              </svg>
              <p className="font-serif text-[clamp(64px,10vw,140px)] italic leading-none">Endo</p>
              <p className="text-sm tracking-[.6em] text-platinum">DENTAL CLINIC</p>
            </div>
          )
        )}
        <div className="pointer-events-none absolute left-6 top-28 max-w-md md:left-12">
          <p className="eyebrow">Chapter 02 · Brand reveal</p>
          <h2 id="brand-title" className="mt-4 font-serif text-[clamp(34px,3.4vw,52px)] leading-[1.05]" aria-live="polite">
            {captions[stage]}
          </h2>
        </div>
        <div className="absolute bottom-10 left-6 flex items-center gap-3 md:left-12" aria-hidden="true">
          {captions.map((_, i) => (
            <span key={i} className={`h-px transition-all duration-700 ${i <= stage ? "w-14 bg-pearl" : "w-6 bg-pearl/25"}`} />
          ))}
        </div>
        <p className="absolute bottom-9 right-6 hidden max-w-xs text-right text-xs leading-relaxed text-silver md:right-12 md:block">
          Move your pointer through the particles. The wordmark becomes the approved logo once supplied.
        </p>
      </div>
    </section>
  );
}
