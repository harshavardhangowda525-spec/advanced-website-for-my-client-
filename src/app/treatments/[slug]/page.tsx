import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { treatments } from "@/content/treatments";
import { img } from "@/content/media";
import { clinic, telUrl, whatsappUrl } from "@/content/site";

export const dynamicParams = false;
export function generateStaticParams() {
  return treatments.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const t = treatments.find((x) => x.slug === slug);
  if (!t) return {};
  return {
    title: `${t.title} in Thanisandra, Bengaluru`,
    description: t.summary,
    alternates: { canonical: `/treatments/${t.slug}` },
    robots: t.confirmed ? undefined : { index: false, follow: true },
  };
}

export default async function TreatmentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = treatments.find((x) => x.slug === slug);
  if (!t) notFound();
  const others = treatments.filter((x) => x.slug !== t.slug && x.confirmed).slice(0, 3);
  return (
    <main id="main" className="min-h-screen bg-obsidian text-pearl">
      <header className="flex items-center justify-between px-6 py-6 md:px-12">
        <Link href="/" className="font-serif text-2xl">Endo <i className="text-platinum">Dental Clinic</i></Link>
        <Link href="/#treatments" className="text-sm text-platinum hover:text-pearl">← All treatments</Link>
      </header>
      <section className="relative mx-6 h-[52vh] min-h-[360px] overflow-hidden md:mx-12">
        <Image src={img(t.media)} alt={t.media.alt} fill priority sizes="100vw" className="grade object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(transparent_30%,rgba(5,6,7,.92))]" />
        <div className="absolute bottom-8 left-6 right-6 md:left-12">
          <p className="eyebrow">{t.confirmed ? "Treatment" : "Subject to clinic confirmation"}</p>
          <h1 className="mt-3 font-serif text-[clamp(48px,7vw,104px)] leading-[.95]">{t.title}</h1>
        </div>
        <span className="absolute right-4 top-4 rounded-full bg-obsidian/70 px-3 py-1 text-[11px] text-silver">Representative image</span>
      </section>
      <article className="mx-auto grid max-w-[1200px] gap-14 px-6 py-20 md:grid-cols-[7fr_5fr] md:px-12">
        <div>
          {!t.confirmed && (
            <p role="note" className="mb-8 border border-[#d9b48a]/40 bg-[#d9b48a]/10 p-4 text-sm text-[#ecd2b4]">
              The clinic has not yet confirmed that it offers this treatment. Please call before planning a visit for it.
            </p>
          )}
          <p className="text-xl leading-relaxed text-platinum">{t.summary}</p>
          <h2 className="mt-12 font-serif text-4xl">What it usually involves</h2>
          <ol className="mt-6 space-y-4">
            {t.what.map((w, i) => (
              <li key={i} className="flex gap-5 border-t border-pearl/10 pt-4 text-platinum">
                <span className="font-serif text-2xl text-silver">{String(i + 1).padStart(2, "0")}</span>
                <span className="pt-1">{w}</span>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-sm text-silver">{t.note}</p>
          <p className="mt-4 text-xs text-silver">General information only, not a diagnosis. Your dentist will advise what suits you after an examination.</p>
        </div>
        <aside className="h-fit border border-pearl/12 bg-pearl/[.03] p-8">
          <h2 className="font-serif text-3xl">Talk to the clinic</h2>
          <div className="mt-6 flex flex-col gap-3">
            {t.confirmed && <Link href="/#request" className="rounded-full bg-pearl px-6 py-4 text-center text-sm font-semibold text-obsidian">Request an appointment</Link>}
            <a href={telUrl} className="glass rounded-full px-6 py-4 text-center text-sm">Call {clinic.phoneDisplay}</a>
            <a href={whatsappUrl(`Hello, I have a question about ${t.title}.`)} className="glass rounded-full px-6 py-4 text-center text-sm">WhatsApp</a>
          </div>
          {others.length > 0 && (
            <>
              <h3 className="mt-10 text-[11px] uppercase tracking-[.24em] text-silver">Other treatments</h3>
              <ul className="mt-3 space-y-2">
                {others.map((o) => (
                  <li key={o.slug}><Link className="text-platinum hover:text-pearl" href={`/treatments/${o.slug}`}>{o.title} →</Link></li>
                ))}
              </ul>
            </>
          )}
        </aside>
      </article>
    </main>
  );
}
