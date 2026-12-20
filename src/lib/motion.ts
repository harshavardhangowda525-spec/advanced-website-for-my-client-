"use client";
import { useEffect, useState } from "react";

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

export type Quality = "high" | "medium" | "low" | "none";

/** Rough device tier: decides particle counts, DPR and whether WebGL runs at all. */
export function detectQuality(): Quality {
  if (typeof window === "undefined") return "none";
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    if (!gl) return "none";
  } catch {
    return "none";
  }
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return "low";
  const mem = nav.deviceMemory ?? 8;
  const cores = navigator.hardwareConcurrency ?? 8;
  const small = window.innerWidth < 768;
  if (mem <= 2 || cores <= 2) return "low";
  if (small || mem <= 4 || cores <= 4) return "medium";
  return "high";
}

export function useQuality() {
  const [q, setQ] = useState<Quality | null>(null);
  useEffect(() => setQ(detectQuality()), []);
  return q;
}

/** True once an element is near the viewport; used to mount heavy scenes lazily. */
export function useNearViewport<T extends Element>(ref: React.RefObject<T | null>, rootMargin = "400px") {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);
  return near;
}

/** True while an element is on screen; used to pause render loops off-screen. */
export function useInView<T extends Element>(ref: React.RefObject<T | null>, rootMargin = "0px") {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);
  return inView;
}
