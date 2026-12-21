"use client";
import { useEffect, useRef } from "react";
import { TOOTH_PATH } from "@/lib/toothPath";

export type IconName = "rootCanal" | "extraction" | "filling" | "consult" | "fitness";

const S = 240; // drawing space (px)

/** Icon drawings in a 240×240 space. Filled pixels become particle targets. */
const draw: Record<IconName, (g: CanvasRenderingContext2D) => void> = {
  rootCanal: (g) => {
    const tooth = new Path2D(TOOTH_PATH);
    g.save();
    g.translate(48, 10);
    g.scale(0.55, 0.58);
    g.fill(tooth);
    g.globalCompositeOperation = "destination-out";
    g.lineWidth = 16;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(130, 120); g.quadraticCurveTo(110, 220, 70, 330);
    g.moveTo(130, 120); g.quadraticCurveTo(150, 220, 190, 330);
    g.stroke();
    g.beginPath(); g.ellipse(130, 105, 34, 26, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  },
  extraction: (g) => {
    g.save();
    g.translate(62, 58);
    g.scale(0.45, 0.45);
    g.fill(new Path2D(TOOTH_PATH));
    g.restore();
    g.beginPath(); // arrow up
    g.moveTo(120, 6); g.lineTo(96, 34); g.lineTo(112, 34); g.lineTo(112, 52); g.lineTo(128, 52); g.lineTo(128, 34); g.lineTo(144, 34); g.closePath();
    g.fill();
    g.fillRect(30, 228, 180, 6); // gum line
  },
  filling: (g) => {
    g.save();
    g.translate(48, 10);
    g.scale(0.55, 0.58);
    g.lineWidth = 14;
    g.strokeStyle = "#fff";
    g.stroke(new Path2D(TOOTH_PATH));
    g.restore();
    g.beginPath();
    g.ellipse(120, 70, 30, 20, 0, 0, Math.PI * 2);
    g.fill();
    for (let i = 0; i < 5; i++) g.fillRect(150 + i * 9, 40 - i * 7, 6, 6); // sparkle trail
  },
  consult: (g) => {
    g.lineWidth = 12;
    g.strokeStyle = "#fff";
    g.beginPath();
    g.roundRect(26, 34, 170, 116, 22);
    g.stroke();
    g.beginPath(); g.moveTo(70, 150); g.lineTo(58, 196); g.lineTo(110, 150); g.fill();
    g.fillRect(56, 70, 110, 12);
    g.fillRect(56, 100, 74, 12);
    g.beginPath(); g.arc(196, 170, 30, 0, Math.PI * 2); g.fill();
  },
  fitness: (g) => {
    g.fillRect(70, 108, 100, 24);
    g.beginPath(); g.roundRect(30, 62, 30, 116, 8); g.fill();
    g.beginPath(); g.roundRect(180, 62, 30, 116, 8); g.fill();
    g.beginPath(); g.roundRect(4, 84, 22, 72, 6); g.fill();
    g.beginPath(); g.roundRect(214, 84, 22, 72, 6); g.fill();
  },
};

type P = { tx: number; ty: number; x: number; y: number; vx: number; vy: number; sx: number; sy: number; r: number; d: number };

/**
 * Particle icon: thousands of points sweep in from a loose cloud and settle into the icon when it
 * scrolls into view; the pointer scatters them; they re-form when it leaves. Canvas 2D (no WebGL).
 */
export function ParticleIcon({ name, size = 200, density = 3 }: { name: IconName; size?: number; density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = size * dpr;
    cv.height = size * dpr;
    const ctx = cv.getContext("2d")!;

    const off = document.createElement("canvas");
    off.width = S;
    off.height = S;
    const g = off.getContext("2d")!;
    g.fillStyle = "#fff";
    draw[name](g);
    const data = g.getImageData(0, 0, S, S).data;
    const k = size / S;
    const ps: P[] = [];
    for (let y = 0; y < S; y += density)
      for (let x = 0; x < S; x += density)
        if (data[(y * S + x) * 4 + 3] > 128) {
          const a = Math.random() * Math.PI * 2, rr = size * (0.25 + Math.random() * 0.45);
          const sx = size / 2 + Math.cos(a) * rr, sy = size / 2 + Math.sin(a) * rr * 0.7;
          ps.push({ tx: x * k + (Math.random() - 0.5), ty: y * k + (Math.random() - 0.5), x: sx, y: sy, sx, sy, vx: 0, vy: 0, r: 0.6 + Math.random() * 1.1, d: Math.random() });
        }

    let formed = reduced ? 1 : 0;
    let target = reduced ? 1 : 0;
    let mx = -999, my = -999, raf = 0, visible = false, t = 0;

    const render = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      formed += (target - formed) * 0.035;
      t += 0.016;
      for (const p of ps) {
        const f = Math.min(1, Math.max(0, formed * 1.4 - p.d * 0.4));
        const hx = p.sx + (p.tx - p.sx) * f + Math.sin(t * 1.3 + p.d * 30) * (1 - f) * 6;
        const hy = p.sy + (p.ty - p.sy) * f + Math.cos(t + p.d * 20) * (1 - f) * 6;
        const dx = p.x - mx, dy = p.y - my, dist = Math.hypot(dx, dy);
        if (dist < 46) {
          const push = (46 - dist) / 46;
          p.vx += (dx / (dist || 1)) * push * 2.4;
          p.vy += (dy / (dist || 1)) * push * 2.4;
        }
        p.vx += (hx - p.x) * 0.07;
        p.vy += (hy - p.y) * 0.07;
        p.vx *= 0.8;
        p.vy *= 0.8;
        p.x += p.vx;
        p.y += p.vy;
        ctx.globalAlpha = 0.35 + f * 0.65;
        ctx.fillStyle = p.d > 0.86 ? "#a9c4d6" : "#f2f0eb";
        ctx.fillRect(p.x, p.y, p.r, p.r);
      }
      if (visible) raf = requestAnimationFrame(render);
    };

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) {
          target = 1;
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(render);
        }
      },
      { rootMargin: "-10% 0px" },
    );
    io.observe(cv);

    const host = cv.closest("[data-particle-host]") as HTMLElement | null;
    const move = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      mx = ((e.clientX - r.left) / r.width) * size;
      my = ((e.clientY - r.top) / r.height) * size;
    };
    const leave = () => (mx = my = -999);
    host?.addEventListener("pointermove", move);
    host?.addEventListener("pointerleave", leave);
    if (reduced) render();
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      host?.removeEventListener("pointermove", move);
      host?.removeEventListener("pointerleave", leave);
    };
  }, [name, size, density]);

  return <canvas ref={ref} aria-hidden="true" style={{ width: size, height: size }} className="block" />;
}
