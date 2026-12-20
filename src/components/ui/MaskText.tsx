"use client";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

type Props = {
  lines: React.ReactNode[];
  as?: "h1" | "h2" | "h3" | "p" | "blockquote";
  className?: string;
  /** "scroll" reveals as the block enters; "scrub" ties it to scroll position. */
  mode?: "scroll" | "scrub" | "load";
  delay?: number;
  id?: string;
};

/** Cinematic text masking: each line rises from behind its own clipping mask. */
export function MaskText({ lines, as: Tag = "h2", className, mode = "scroll", delay = 0, id }: Props) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const spans = el.querySelectorAll(".mask-line > span");
    const ctx = gsap.context(() => {
      gsap.set(spans, { yPercent: 110, rotate: 2 });
      const to = { yPercent: 0, rotate: 0, ease: "expo.out", duration: 1.3, stagger: 0.09, delay };
      if (mode === "load") gsap.to(spans, to);
      else if (mode === "scrub")
        gsap.to(spans, { ...to, ease: "none", scrollTrigger: { trigger: el, start: "top 90%", end: "top 45%", scrub: 0.6 } });
      else gsap.to(spans, { ...to, scrollTrigger: { trigger: el, start: "top 85%", once: true } });
    }, el);
    return () => ctx.revert();
  }, [mode, delay]);
  return (
    <Tag ref={ref as never} className={className} id={id} tabIndex={id ? -1 : undefined}>
      {lines.map((l, i) => (
        <span key={i} className="mask-line">
          <span>{l}</span>
        </span>
      ))}
    </Tag>
  );
}
