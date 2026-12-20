"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Suspense, useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { media, img } from "@/content/media";
import { useInView, usePrefersReducedMotion, useQuality } from "@/lib/motion";
import { Magnetic, btnGlass, btnPrimary } from "@/components/ui/Magnetic";
import { MaskText } from "@/components/ui/MaskText";

const Tunnel = dynamic(() => import("@/components/three/Tunnel"), { ssr: false });

const fallbackTiles = [media.clinicRoom, media.smile1, media.fitDeadlift, media.dentalScan, media.yogaSunset, media.consultation];

/** Chapter 01 — the immersive WebGL tunnel of floating photographs. Scroll dollies the camera through it. */
export function Hero() {
  const section = useRef<HTMLElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const quality = useQuality();
  const reduced = usePrefersReducedMotion();
  const inView = useInView(section, "200px");
  const webgl = quality !== null && quality !== "none" && !reduced;

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.to(progress, {
        current: 1,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: true },
      });
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.to(copy.current, {
          opacity: 0,
          scale: 0.92,
          filter: "blur(6px)",
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "35% top", scrub: true },
        });
      }
    }, el);
    const onMove = (e: PointerEvent) => {
      pointer.current = { x: (e.clientX / innerWidth - 0.5) * 2, y: -(e.clientY / innerHeight - 0.5) * 2 };
    };
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      pointer.current = { x: Math.max(-1, Math.min(1, e.gamma / 30)), y: Math.max(-1, Math.min(1, (e.beta - 45) / 30)) };
    };
    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("deviceorientation", onTilt, { passive: true });
    return () => {
      ctx.revert();
      removeEventListener("pointermove", onMove);
      removeEventListener("deviceorientation", onTilt);
    };
  }, []);

  return (
    <section id="top" ref={section} aria-labelledby="hero-title" className="relative h-[260vh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Static layer paints instantly (LCP is the headline), WebGL fades in on top when ready. */}
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,#15181c_0,#08090b_62%)]" />
        {quality !== null && !webgl && (
          <div aria-hidden="true" className="absolute inset-0 grid grid-cols-3 gap-3 p-3 opacity-45 md:grid-cols-6 md:gap-4 md:p-6">
            {fallbackTiles.map((m, i) => (
              <div key={m.key} className={`relative overflow-hidden ${i % 2 ? "translate-y-10" : "-translate-y-6"}`}>
                <Image src={img(m)} alt="" fill sizes="(max-width:768px) 33vw, 17vw" className="grade-strong object-cover" />
              </div>
            ))}
          </div>
        )}
        {webgl && (
          <div className="absolute inset-0 animate-[fadeIn_1.6s_ease_both]">
            <Suspense fallback={null}>
              <Tunnel progress={progress} pointer={pointer} quality={quality!} active={inView} />
            </Suspense>
          </div>
        )}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(8,9,11,.86)_0,rgba(8,9,11,.4)_30%,transparent_55%),linear-gradient(transparent_70%,#08090b)]" />

        <div ref={copy} className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
          <p className="eyebrow !tracking-[.5em] text-platinum">Endo Dental Clinic</p>
          <MaskText
            as="h1"
            id="hero-title"
            mode="load"
            delay={0.2}
            className="mt-6 font-serif text-[clamp(64px,10.5vw,156px)] leading-[.9] tracking-[-0.02em]"
            lines={[
              <>
                Beyond the <i className="text-sheen pr-[.06em]">Smile.</i>
              </>,
            ]}
          />
          <p className="mt-7 text-[clamp(16px,1.4vw,19px)] font-light text-platinum">Precision in dentistry. Confidence in life.</p>
          <div className="mt-12 flex flex-col gap-3 sm:flex-row">
            <Magnetic href="#appointment" className={btnPrimary} data-cursor="Book">
              Book an Appointment
            </Magnetic>
            <Magnetic href="#brand" className={btnGlass}>
              Explore the Experience
            </Magnetic>
          </div>
        </div>

        <div aria-hidden="true" className="absolute bottom-24 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 text-[11px] uppercase tracking-[.3em] text-silver md:flex">
          Scroll to enter
          <span className="block h-12 w-px animate-pulse bg-gradient-to-b from-platinum to-transparent" />
        </div>
      </div>
    </section>
  );
}
