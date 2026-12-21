"use client";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { hotspots } from "@/components/three/hotspots";
import { useInView, useNearViewport, useQuality } from "@/lib/motion";
import { TOOTH_PATH } from "@/lib/toothPath";
import { btnPrimary } from "@/components/ui/Magnetic";

const ToothScene = dynamic(() => import("@/components/three/ToothScene"), { ssr: false });

const info: Record<string, { text: string; rel: string }> = {
  enamel: { text: "The hard outer layer of the crown — the part of the tooth you see when you smile.", rel: "Dental fillings" },
  dentin: { text: "The layer beneath the enamel. Decay that reaches it often causes sensitivity.", rel: "Dental fillings" },
  pulp: { text: "The soft centre of the tooth, containing nerves and blood vessels.", rel: "Root canal treatment" },
  canals: { text: "Channels running through the roots. Root canal treatment cleans, disinfects and seals them.", rel: "Root canal treatment" },
};

/** Chapter 05 — interactive 3D tooth: drag to rotate, pinch or buttons to zoom, hotspots move the camera. */
export function ToothExplorer() {
  const section = useRef<HTMLElement>(null);
  const quality = useQuality();
  const near = useNearViewport(section);
  const inView = useInView(section, "100px");
  const [spot, setSpot] = useState(2);
  const [exploded, setExploded] = useState(false);
  const [xray, setXray] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [zoomKey, setZoomKey] = useState(0);
  const h = hotspots[spot];
  const webgl = quality !== null && quality !== "none";

  const ctl = "flex h-11 min-w-11 items-center justify-center rounded-full px-3 text-sm transition-colors";

  return (
    <section
      ref={section}
      id="explore"
      aria-labelledby="explore-title"
      className="relative grid min-h-[100svh] items-center gap-10 overflow-hidden bg-[radial-gradient(ellipse_at_35%_55%,#1a1e23_0,#08090b_60%)] px-6 py-28 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:px-12 xl:gap-16 2xl:mx-auto 2xl:max-w-[1600px]"
    >
      <div className="relative h-[62svh] min-h-[420px] isolate min-w-0 overflow-hidden md:h-[72svh] md:max-h-[760px]" role="img" aria-label="Interactive 3D model of a molar. Drag to rotate.">
        {webgl && near ? (
          <ToothScene quality={quality!} active={inView} spot={spot} onSpot={setSpot} exploded={exploded} xray={xray} resetKey={resetKey} zoomKey={zoomKey} />
        ) : (
          quality !== null && (
            <svg viewBox="0 0 260 380" className="mx-auto h-full w-auto" aria-hidden="true">
              <path d={TOOTH_PATH} fill="rgba(242,240,235,.06)" stroke="#c9ccd1" />
            </svg>
          )
        )}
        <div className="glass absolute bottom-0 left-0 flex flex-wrap items-center gap-1 rounded-full p-1.5" role="toolbar" aria-label="Model controls">
          <button type="button" className={`${ctl} hover:bg-pearl/10`} onClick={() => setZoomKey((z) => z + 1)} aria-label="Zoom in">+</button>
          <button type="button" className={`${ctl} hover:bg-pearl/10`} onClick={() => setZoomKey((z) => z - 1)} aria-label="Zoom out">−</button>
          <button type="button" aria-pressed={xray} className={`${ctl} ${xray ? "bg-pearl text-obsidian" : "hover:bg-pearl/10"}`} onClick={() => setXray((v) => !v)}>
            X-ray
          </button>
          <button type="button" aria-pressed={exploded} className={`${ctl} ${exploded ? "bg-pearl text-obsidian" : "hover:bg-pearl/10"}`} onClick={() => setExploded((v) => !v)}>
            Separate layers
          </button>
          <button type="button" className={`${ctl} text-platinum hover:bg-pearl/10`} onClick={() => { setResetKey((k) => k + 1); setExploded(false); setXray(false); }}>
            Reset
          </button>
        </div>
      </div>

      <div className="flex min-w-0 max-w-[560px] flex-col gap-6">
        <p className="eyebrow">Chapter 05 · Inside a tooth</p>
        <h2 id="explore-title" tabIndex={-1} className="font-serif text-[clamp(44px,4.4vw,68px)] leading-none">
          Understand it. <i className="text-platinum">Then treat it.</i>
        </h2>
        <div role="tablist" aria-label="Anatomy hotspots" className="flex flex-wrap gap-1.5">
          {hotspots.map((x, i) => (
            <button
              key={x.id}
              role="tab"
              type="button"
              aria-selected={i === spot}
              onClick={() => setSpot(i)}
              className={`rounded-full border px-4 py-2.5 text-[13px] transition-colors ${i === spot ? "border-pearl bg-pearl text-obsidian" : "border-pearl/20 text-platinum hover:border-pearl/50"}`}
            >
              {x.n} · {x.label}
            </button>
          ))}
        </div>
        <div className="glass relative overflow-hidden rounded p-8" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div
              key={h.id}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            >
              <p className="text-[11px] uppercase tracking-[.28em] text-ice">Anatomy · {h.n} of 4</p>
              <h3 className="mt-3 font-serif text-[52px] leading-none">{h.label}</h3>
              <p className="mt-4 text-[15px] leading-relaxed text-platinum">{info[h.id].text}</p>
              <p className="mt-3 text-[13px] text-silver">Related: {info[h.id].rel}</p>
            </motion.div>
          </AnimatePresence>
          <a href="#appointment" className={`${btnPrimary} mt-6 inline-flex`}>
            Book a consultation
          </a>
        </div>
        <p className="text-xs leading-relaxed text-silver">
          Drag to rotate · pinch or use + / − to zoom. Educational illustration, not a diagnosis. The model is a simplified procedural molar; a licensed anatomical model can replace it.
        </p>
      </div>
    </section>
  );
}
