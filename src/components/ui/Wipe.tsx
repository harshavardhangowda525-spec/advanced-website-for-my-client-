"use client";
import { useEffect, useRef, useState } from "react";

/** Text revealed by a pearl block that sweeps across and away (reference: "kind words" / "contact" titles). */
export function Wipe({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [inView, setIn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setIn(true), io.disconnect()), { rootMargin: "0px 0px -15% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <span ref={ref} className={`wipe ${inView ? "is-in" : ""}`} style={{ animationDelay: `${delay}s` }}>
      <span className="wipe-text">{children}</span>
    </span>
  );
}
