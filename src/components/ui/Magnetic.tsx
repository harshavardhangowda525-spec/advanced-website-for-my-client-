"use client";
import { useRef } from "react";

type Props = React.AnchorHTMLAttributes<HTMLAnchorElement> & { strength?: number; as?: "a" | "button" } & React.ButtonHTMLAttributes<HTMLButtonElement>;

/** Magnetic button: the element leans toward the pointer (max ~8px) and springs back elastically. */
export function Magnetic({ strength = 0.25, as = "a", className = "", children, ...rest }: Props) {
  const ref = useRef<HTMLElement>(null);
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) * strength;
    const dy = (e.clientY - (r.top + r.height / 2)) * strength;
    ref.current.style.transform = `translate(${Math.max(-10, Math.min(10, dx))}px, ${Math.max(-8, Math.min(8, dy))}px)`;
    ref.current.style.transition = "transform .15s ease-out";
  };
  const onLeave = () => {
    if (!ref.current) return;
    ref.current.style.transition = "transform .8s cubic-bezier(.34,1.8,.64,1)";
    ref.current.style.transform = "translate(0,0)";
  };
  const common = { onPointerMove: onMove, onPointerLeave: onLeave, className: `inline-flex items-center justify-center will-change-transform ${className}` };
  if (as === "button") {
    return (
      <button ref={ref as React.Ref<HTMLButtonElement>} {...common} {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}>
        {children}
      </button>
    );
  }
  return (
    <a ref={ref as React.Ref<HTMLAnchorElement>} {...common} {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}>
      {children}
    </a>
  );
}

export const btnPrimary =
  "rounded-full bg-pearl px-7 py-4 text-sm font-semibold text-obsidian hover:bg-white min-h-[48px]";
export const btnGlass = "glass rounded-full px-7 py-4 text-sm font-medium text-pearl hover:bg-pearl/12 min-h-[48px]";
