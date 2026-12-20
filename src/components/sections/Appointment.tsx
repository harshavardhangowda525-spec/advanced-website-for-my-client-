"use client";
import dynamic from "next/dynamic";
import { useRef } from "react";
import { clinic, directionsUrl, telUrl, whatsappUrl } from "@/content/site";
import { useInView, useNearViewport, usePrefersReducedMotion, useQuality } from "@/lib/motion";
import { TOOTH_PATH } from "@/lib/toothPath";
import { MaskText } from "@/components/ui/MaskText";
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

  return (
    <section id="appointment" aria-labelledby="appointment-title" className="relative bg-[#050607] pb-24">
      <div ref={stage} className="relative h-[100svh] min-h-[640px] overflow-hidden">
        {webgl && near ? (
          <div className="absolute inset-0 animate-[fadeIn_1.4s_ease_both]">
            <StageScene quality={quality!} active={inView && !reduced} />
          </div>
        ) : (
          quality !== null && (
            <div aria-hidden="true" className="absolute inset-x-0 bottom-[18%] flex flex-col items-center">
              <svg viewBox="0 0 260 380" className="h-[26vh] w-auto">
                <path d={TOOTH_PATH} fill="#e9e8e4" />
              </svg>
              <div className="-mt-4 h-24 w-[min(80vw,640px)] rounded-[50%] bg-[radial-gradient(ellipse_at_50%_40%,#c9ccd1_0,#6d7279_35%,#202326_75%)]" />
            </div>
          )
        )}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(5,6,7,.85),transparent_45%,transparent_70%,rgba(5,6,7,.7)),linear-gradient(transparent_70%,#050607)]" />
        <div className="relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-between px-6 pb-10 pt-28 md:flex-row md:items-center md:px-12 md:pb-0 md:pt-0">
          <div className="max-w-[520px]">
            <p className="eyebrow">Chapter 10 · Appointment</p>
            <MaskText
              as="h2"
              id="appointment-title"
              className="mt-5 font-serif text-[clamp(52px,6vw,92px)] leading-[.95]"
              lines={["Your Next Chapter", "Begins With a", <i key="s" className="text-platinum">Smile.</i>]}
            />
          </div>
          <div className="flex w-full flex-col gap-2.5 md:w-[320px]">
            <Magnetic href="#request" className={btnPrimary} data-cursor="Book">Book an Appointment</Magnetic>
            <Magnetic href={telUrl} className={btnGlass}>Call the Clinic · {clinic.phoneDisplay}</Magnetic>
            <Magnetic href={whatsappUrl("Hello Endo Dental Clinic, I'd like to request an appointment.")} className={btnGlass}>WhatsApp the Clinic</Magnetic>
            <Magnetic href={directionsUrl} target="_blank" rel="noopener" className={btnGlass}>Get Directions ↗</Magnetic>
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
