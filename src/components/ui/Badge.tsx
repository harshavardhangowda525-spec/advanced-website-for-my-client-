"use client";

/** Rotating circular badge, fixed bottom-right — a shortcut to booking. */
export function Badge() {
  const text = "BOOK A VISIT · ENDO DENTAL CLINIC · ";
  return (
    <a
      href="#appointment"
      aria-label="Book a visit"
      data-cursor="Book"
      className="group fixed bottom-6 right-6 z-40 hidden h-[86px] w-[86px] place-items-center rounded-full border border-pearl/15 bg-obsidian/60 backdrop-blur-md transition-transform duration-500 hover:scale-110 md:grid"
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full animate-[spin-slow_16s_linear_infinite] motion-reduce:animate-none" aria-hidden="true">
        <defs>
          <path id="badge-circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
        </defs>
        <text fill="#c9ccd1" fontSize="8.4" letterSpacing="1.6">
          <textPath href="#badge-circle">{text}</textPath>
        </text>
      </svg>
      <span className="grid h-9 w-9 place-items-center rounded-full bg-pearl text-obsidian transition-transform duration-500 group-hover:rotate-45" aria-hidden="true">
        ↗
      </span>
    </a>
  );
}
