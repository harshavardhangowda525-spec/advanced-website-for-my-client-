"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Suspense, useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { media, img } from "@/content/media";
import { useInView, usePrefersReducedMotion, useQuality } from "@/lib/motion";
import { Magnetic, btnGlass, btnPrimary } from "@/components/ui/Magnetic";
import { MaskText } from "@/components/ui/MaskText";

const Tunnel = dynamic(() => import("@/components/three/Tunnel"), { ssr: false });

const fallbackTiles = [media.clinicRoom, media.smile1, media.fitDeadlift, media.dentalScan, media.yogaSunset, media.consultation];

/** Captions that take over as the visitor dives down the tunnel. */
const captions = [
  { from: 0.16, to: 0.4, side: "left", title: "Every frame, a part of the practice.", body: "Treatment rooms, consultations and the fitness world of Dr. Aparajita Dutta — all around you." },
  { from: 0.4, to: 0.62, side: "right", title: "Scroll faster. The walls keep pace.", body: "Dive and the frames spin with you. Scroll back up and they turn the other way." },
  { from: 0.62, to: 1.01, side: "left", title: "At the centre, a healthy tooth.", body: "Precision dentistry in Thanisandra, Bengaluru." },
] as const;

/** Chapter 01 — an immersive tunnel lined with photographs. Scroll dives, drag spins, the centre forms a particle tooth. */
export function Hero() {
  const section = useRef<HTMLElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const drag = useRef(0);
  const [cap, setCap] = useState(-1);
  const [hint, setHint] = useState(false);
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
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          onUpdate: (st) => {
            const p = st.progress;
            setCap(captions.findIndex((c) => p >= c.from && p < c.to));
            setHint(p > 0.7);
          },
        },
      });
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.to(copy.current, {
          opacity: 0,
          scale: 0.9,
          filter: "blur(8px)",
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "14% top", scrub: true },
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
    // Drag to spin (mouse / pen only — touch keeps native scrolling).
    let down = false, lastX = 0;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "touch" || (e.target as HTMLElement).closest("a,button")) return;
      down = true;
      lastX = e.clientX;
    };
    const onDrag = (e: PointerEvent) => {
      if (!down) return;
      drag.current = Math.max(-6, Math.min(6, drag.current + (e.clientX - lastX) * 0.02));
      lastX = e.clientX;
    };
    const onUp = () => (down = false);
    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("deviceorientation", onTilt, { passive: true });
    el.addEventListener("pointerdown", onDown);
    addEventListener("pointermove", onDrag, { passive: true });
    addEventListener("pointerup", onUp);
    return () => {
      ctx.revert();
      removeEventListener("pointermove", onMove);
      removeEventListener("deviceorientation", onTilt);
      el.removeEventListener("pointerdown", onDown);
      removeEventListener("pointermove", onDrag);
      removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <section id="top" ref={section} aria-labelledby="hero-title" className={`relative h-[420vh] ${webgl ? "cursor-grab active:cursor-grabbing" : ""}`}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,#15181c_0,#050607_62%)]" />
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
              <Tunnel progress={progress} pointer={pointer} drag={drag} quality={quality!} active={inView} />
            </Suspense>
          </div>
        )}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 max-md:bg-[#050607]/45" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(5,6,7,.55)_0,transparent_42%),linear-gradient(transparent_78%,#050607)]" />

        {/* Opening title */}
        <div ref={copy} className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
          <p className="eyebrow !tracking-[.5em] text-platinum">Endo Dental Clinic</p>
          <MaskText
            as="h1"
            id="hero-title"
            mode="load"
            delay={0.2}
            className="mt-6 font-serif text-[clamp(64px,10.5vw,156px)] leading-[.9] tracking-[-0.02em] [text-shadow:0_4px_60px_rgba(0,0,0,.7)]"
            lines={[
              <>
                Beyond the <i className="text-sheen pr-[.06em]">Smile.</i>
              </>,
            ]}
          />
          <p className="mt-7 text-[clamp(16px,1.4vw,19px)] font-light text-platinum [text-shadow:0_2px_24px_rgba(0,0,0,.9)]">Precision in dentistry. Confidence in life.</p>
          <div className="mt-12 flex flex-col gap-3 sm:flex-row">
            <Magnetic href="#appointment" className={btnPrimary} data-cursor="Book">
              Book an Appointment
            </Magnetic>
            <Magnetic href="#brand" className={btnGlass}>
              Explore the Experience
            </Magnetic>
          </div>
          <div aria-hidden="true" className="mt-14 hidden h-20 w-20 items-center justify-center rounded-full border border-pearl/25 text-[9px] uppercase tracking-[.3em] text-silver md:flex">
            Scroll
          </div>
        </div>

        {/* Dive captions */}
        <div className="pointer-events-none absolute inset-0 z-10" aria-live="polite">
          {captions.map((c, i) => (
            <div
              key={i}
              className={`absolute bottom-[12%] max-w-[440px] px-6 transition-all duration-700 ease-[cubic-bezier(.16,1,.3,1)] md:px-12 ${
                c.side === "left" ? "left-0" : "right-0 md:top-[18%] md:bottom-auto"
              } ${cap === i ? "translate-y-0 opacity-100 blur-0" : "translate-y-6 opacity-0 blur-sm"}`}
              aria-hidden={cap !== i}
            >
              <span aria-hidden="true" className="absolute -inset-x-24 -inset-y-16 -z-10 bg-[radial-gradient(closest-side,rgba(5,6,7,.82),rgba(5,6,7,.5)_55%,transparent)]" />
              <p className="font-serif text-[clamp(32px,3.4vw,52px)] leading-[1.02] [text-shadow:0_2px_30px_rgba(0,0,0,.9)]">{c.title}</p>
              <p className="mt-4 text-[15px] leading-relaxed text-platinum [text-shadow:0_2px_20px_rgba(0,0,0,.95)]">{c.body}</p>
            </div>
          ))}
        </div>

        {webgl && (
          <div
            aria-hidden="true"
            className={`absolute bottom-[7%] left-1/2 z-10 -translate-x-1/2 px-5 py-2.5 text-[11px] uppercase tracking-[.28em] text-platinum transition-opacity duration-700 [border-image:linear-gradient(90deg,#f2f0eb_0_10px,transparent_10px_calc(100%-10px),#f2f0eb_calc(100%-10px))_1] border-x border-y ${
              hint ? "opacity-100" : "opacity-0"
            }`}
          >
            Hover to scatter · Drag to spin
          </div>
        )}
      </div>
    </section>
  );
}
