"use client";
import { ParticleIcon, type IconName } from "@/components/ui/ParticleIcon";
import { MaskText } from "@/components/ui/MaskText";

type Service = { n: string; icon: IconName; title: string; body: string; tags: string[]; href: string };

/** Only services the clinic is known to offer (named in Google reviews), plus consultation and Dr. Dutta's fitness content. */
const services: Service[] = [
  { n: "01", icon: "rootCanal", title: "Root canal treatment", body: "Cleaning, disinfecting and sealing the inside of a tooth, with the aim of keeping your natural tooth.", tags: ["Endodontics", "X-ray guided", "Mentioned in reviews"], href: "/treatments/root-canal-treatment" },
  { n: "02", icon: "extraction", title: "Tooth extraction", body: "Careful removal of a tooth that can't be saved, with aftercare explained before you leave.", tags: ["Local anaesthesia", "Aftercare", "Mentioned in reviews"], href: "/treatments/tooth-extraction" },
  { n: "03", icon: "filling", title: "Dental fillings", body: "Decayed or damaged tooth structure restored with a filling chosen after examination.", tags: ["Restoration", "Reviews"], href: "/treatments/dental-fillings" },
  { n: "04", icon: "consult", title: "Consultation", body: "Start with an examination. Findings, options and costs explained in plain language.", tags: ["Examination", "Advice"], href: "#appointment" },
  { n: "05", icon: "fitness", title: "Fitness & wellness", body: "Dr. Dutta's training, recovery and nutrition content — the same discipline, outside the clinic.", tags: ["Workouts", "Nutrition"], href: "#fitness" },
];

function Card({ s, big }: { s: Service; big?: boolean }) {
  return (
    <a
      href={s.href}
      data-particle-host
      data-cursor="View"
      className={`group relative flex flex-col overflow-hidden border border-pearl/10 bg-[linear-gradient(180deg,rgba(242,240,235,.035),rgba(242,240,235,.01))] p-7 transition-colors duration-500 hover:border-pearl/30 md:p-9 ${
        big ? "min-h-[440px] md:min-h-[520px]" : "min-h-[400px]"
      }`}
    >
      <span className="absolute right-7 top-7 text-[11px] tracking-[.2em] text-silver md:right-9 md:top-9">{s.n}</span>
      <div className={`flex flex-1 items-center ${big ? "justify-center" : "justify-center"}`}>
        <ParticleIcon name={s.icon} size={big ? 240 : 170} density={big ? 3 : 3} />
      </div>
      <div>
        <h3 className={`font-serif leading-none ${big ? "text-[clamp(36px,3.2vw,52px)]" : "text-[34px]"}`}>{s.title}</h3>
        <p className="mt-4 max-w-[460px] text-[15px] leading-relaxed text-platinum">{s.body}</p>
        <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[11px] uppercase tracking-[.16em] text-silver">
          {s.tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
      <span aria-hidden="true" className="absolute bottom-7 right-7 grid h-10 w-10 place-items-center rounded-full border border-pearl/20 text-sm opacity-0 transition-all duration-500 group-hover:-translate-y-1 group-hover:opacity-100 md:bottom-9 md:right-9">
        →
      </span>
    </a>
  );
}

/** Services grid — each icon is assembled from particles and scatters under the pointer. */
export function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="relative bg-[#050607] px-4 py-28 md:px-12 md:py-36">
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">What we do</p>
            <MaskText as="h2" id="services-title" className="mt-5 font-serif text-[clamp(48px,6vw,96px)] leading-[.92]" lines={["Care, built", <i key="i" className="text-platinum">point by point.</i>]} />
          </div>
          <p className="max-w-[360px] text-[15px] leading-relaxed text-platinum">Hover a card and its icon scatters. Move away and every point finds its place again.</p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {services.slice(0, 2).map((s) => (
            <Card key={s.n} s={s} big />
          ))}
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {services.slice(2).map((s) => (
            <Card key={s.n} s={s} />
          ))}
        </div>
      </div>
    </section>
  );
}
