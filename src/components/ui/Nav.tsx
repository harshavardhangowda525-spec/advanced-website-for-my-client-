"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { clinic, nav, telUrl, whatsappUrl } from "@/content/site";

/** Liquid-glass floating navigation with an animated active-section indicator and a full-screen mobile menu. */
export function Nav() {
  const [active, setActive] = useState("top");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const ids = nav.map((n) => n.id);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className="fixed inset-x-0 top-4 z-50 flex justify-center px-4">
        <nav
          aria-label="Main"
          className={`glass flex w-full max-w-[860px] items-center justify-between gap-2 rounded-full py-1.5 pl-5 pr-1.5 transition-[background,box-shadow] duration-500 ${scrolled ? "bg-obsidian/55 shadow-[0_20px_60px_rgba(0,0,0,.45)]" : ""}`}
        >
          <a href="#top" className="font-serif text-[22px] leading-none whitespace-nowrap">
            Endo <i className="text-platinum">Dental</i>
          </a>
          <ul className="hidden items-center gap-0.5 md:flex">
            {nav.slice(1).map((n) => (
              <li key={n.id} className="relative">
                {active === n.id && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-pearl/12"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <a
                  href={`#${n.id}`}
                  aria-current={active === n.id ? "true" : undefined}
                  className={`relative block rounded-full px-3.5 py-2.5 text-[13px] transition-colors ${active === n.id ? "text-pearl" : "text-platinum hover:text-pearl"}`}
                >
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-1.5">
            <a href="#appointment" className="rounded-full bg-pearl px-5 py-3 text-[13px] font-semibold text-obsidian hover:bg-white">
              Book
            </a>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-pearl/20 md:hidden"
            >
              <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true">
                <path d="M0 1h18M0 11h18" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ clipPath: "circle(0% at 92% 4%)" }}
            animate={{ clipPath: "circle(150% at 92% 4%)" }}
            exit={{ clipPath: "circle(0% at 92% 4%)" }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[70] flex flex-col bg-[#0e1013] px-6 pb-10 pt-6"
          >
            <div className="flex items-center justify-between">
              <span className="font-serif text-[22px]">
                Endo <i className="text-platinum">Dental</i>
              </span>
              <button
                type="button"
                autoFocus
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-pearl/20 text-lg"
              >
                ✕
              </button>
            </div>
            <ul className="mt-12 flex flex-col">
              {nav.map((n, i) => (
                <motion.li
                  key={n.id}
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.15 + i * 0.06, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  className="border-b border-pearl/10"
                >
                  <a href={`#${n.id}`} onClick={() => setOpen(false)} className="flex items-baseline justify-between py-3 font-serif text-[44px] leading-tight">
                    {n.label}
                    <span className="font-sans text-xs text-silver">0{i + 1}</span>
                  </a>
                </motion.li>
              ))}
            </ul>
            <div className="mt-auto flex flex-col gap-2 text-sm text-platinum">
              <a href={telUrl} className="underline-offset-4 hover:underline">{clinic.phoneDisplay}</a>
              <a href={whatsappUrl()} className="underline-offset-4 hover:underline">WhatsApp the clinic</a>
              <p className="text-silver">Thanisandra, Bengaluru</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/** Sticky quick actions on phones, so booking is never more than a tap away. */
export function MobileActionBar() {
  return (
    <nav
      aria-label="Quick actions"
      className="glass fixed inset-x-3 bottom-3 z-40 grid grid-cols-[2fr_1fr_1fr] gap-1.5 rounded-full bg-obsidian/70 p-1.5 md:hidden"
    >
      <a href="#appointment" className="rounded-full bg-pearl py-3.5 text-center text-sm font-semibold text-obsidian">
        Book
      </a>
      <a href={telUrl} className="rounded-full py-3.5 text-center text-sm">
        Call
      </a>
      <a href={whatsappUrl("Hello Endo Dental Clinic, I'd like to request an appointment.")} className="rounded-full py-3.5 text-center text-sm">
        WhatsApp
      </a>
    </nav>
  );
}
