"use client";
import { useState } from "react";
import { clinic, fullAddress, mapsEmbedUrl, mapsSearchUrl, nav, telUrl, whatsappUrl } from "@/content/site";

/** Footer with click-to-load Google Map (no third-party requests until the visitor asks). */
export function Footer() {
  const [map, setMap] = useState(false);
  return (
    <footer className="border-t border-pearl/10 bg-[#050607] px-6 pb-28 pt-16 md:px-12 md:pb-12">
      <div className="mx-auto grid max-w-[1440px] gap-12 md:grid-cols-[4fr_3fr_5fr]">
        <div>
          <p className="font-serif text-[34px]">
            Endo <i className="text-platinum">Dental Clinic</i>
          </p>
          <address className="mt-4 not-italic text-sm leading-relaxed text-platinum">{fullAddress}</address>
          <p className="mt-4 text-sm">
            <a href={telUrl} className="underline-offset-4 hover:underline">{clinic.phoneDisplay}</a>
            <span className="text-silver"> · </span>
            <a href={whatsappUrl()} className="underline-offset-4 hover:underline">WhatsApp</a>
            <span className="text-silver"> · Also on {clinic.bookingPlatform.name}</span>
          </p>
        </div>
        <div className="grid grid-cols-2 gap-8 text-sm">
          <div>
            <p className="text-[11px] uppercase tracking-[.24em] text-silver">Timings</p>
            <p className="mt-3 text-platinum">{clinic.timings ?? <span className="text-[#d9b48a]">Awaiting details from the clinic</span>}</p>
          </div>
          <nav aria-label="Footer">
            <p className="text-[11px] uppercase tracking-[.24em] text-silver">Explore</p>
            <ul className="mt-3 flex flex-col gap-2 text-platinum">
              {nav.map((n) => (
                <li key={n.id}><a href={`/#${n.id}`} className="hover:text-pearl">{n.label}</a></li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="relative h-56 overflow-hidden border border-pearl/12 bg-graphite">
          {map ? (
            <iframe title="Map to Endo Dental Clinic" src={mapsEmbedUrl} className="h-full w-full grayscale invert-[.9] contrast-[.9]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3">
              <button type="button" onClick={() => setMap(true)} className="rounded-full border border-pearl/25 px-5 py-3 text-sm hover:bg-pearl/10">
                Load Google Map
              </button>
              <a href={mapsSearchUrl} target="_blank" rel="noopener" className="text-xs text-silver underline-offset-4 hover:underline">Open in Google Maps ↗</a>
            </div>
          )}
        </div>
      </div>
      <div className="mx-auto mt-12 flex max-w-[1440px] flex-wrap justify-between gap-4 border-t border-pearl/10 pt-6 text-xs text-silver">
        <p>© {new Date().getFullYear()} Endo Dental Clinic, Bengaluru. Information on this site is general and not a diagnosis.</p>
        <p>Photography: Unsplash (representative). Website by {clinic.agency.name}.</p>
      </div>
    </footer>
  );
}
