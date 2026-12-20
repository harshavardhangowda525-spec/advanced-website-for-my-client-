"use client";
import { useEffect, useRef } from "react";

/** Desktop-only custom cursor: a dot plus a lagging ring that grows over interactive elements. */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;
    document.documentElement.classList.add("has-cursor");
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, raf = 0, scale = 1, target = 1;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const t = e.target as HTMLElement;
      const label = t.closest("[data-cursor]")?.getAttribute("data-cursor");
      target = t.closest("a,button,input,select,textarea,label,[data-cursor]") ? 2.4 : 1;
      if (ring.current) ring.current.dataset.label = label ?? "";
    };
    const tick = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      scale += (target - scale) * 0.15;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px,${y}px,0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px,${ry}px,0) scale(${scale})`;
      raf = requestAnimationFrame(tick);
    };
    const hide = () => { if (dot.current) dot.current.style.opacity = "0"; if (ring.current) ring.current.style.opacity = "0"; };
    const show = () => { if (dot.current) dot.current.style.opacity = "1"; if (ring.current) ring.current.style.opacity = "1"; };
    addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", hide);
    document.addEventListener("pointerenter", show);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", hide);
      document.removeEventListener("pointerenter", show);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90] hidden [@media(pointer:fine)]:block">
      <div ref={dot} className="absolute -left-[3px] -top-[3px] h-1.5 w-1.5 rounded-full bg-pearl mix-blend-difference" />
      <div ref={ring} className="absolute -left-4 -top-4 h-8 w-8 rounded-full border border-pearl/60 mix-blend-difference transition-opacity" />
    </div>
  );
}
