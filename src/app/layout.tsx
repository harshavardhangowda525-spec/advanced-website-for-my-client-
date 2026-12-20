import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter_Tight } from "next/font/google";
import "./globals.css";
import { clinic, siteUrl } from "@/content/site";

const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});
const inter = Inter_Tight({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Endo Dental Clinic — Dentist in Thanisandra, Bengaluru | Dr. Aparajita Dutta",
    template: "%s | Endo Dental Clinic, Bengaluru",
  },
  description:
    "Endo Dental Clinic in Rachenahalli, Thanisandra, Bengaluru. Root canal treatment, tooth extraction and dental fillings with Dr. Aparajita Dutta. Request an appointment online, by phone or WhatsApp.",
  keywords: [
    "dentist Thanisandra",
    "dental clinic Rachenahalli",
    "root canal treatment Bengaluru",
    "tooth extraction Bengaluru",
    "dental fillings Thanisandra",
    "Endo Dental Clinic",
    "Dr. Aparajita Dutta",
  ],
  openGraph: {
    type: "website",
    title: "Endo Dental Clinic — Beyond the Smile.",
    description: "Precision in dentistry. Confidence in life. Thanisandra, Bengaluru.",
    images: [{ url: "/images/clinic-room.jpg", width: 1600, height: 1067 }],
    locale: "en_IN",
  },
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#08090B",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Dentist",
  name: clinic.name,
  url: siteUrl,
  telephone: clinic.phoneE164,
  image: `${siteUrl}/images/clinic-room.jpg`,
  address: {
    "@type": "PostalAddress",
    streetAddress: `${clinic.address.line1}, ${clinic.address.line2}`,
    addressLocality: `${clinic.address.locality}, ${clinic.address.city}`,
    addressRegion: clinic.address.region,
    postalCode: clinic.address.postalCode,
    addressCountry: clinic.address.country,
  },
  employee: { "@type": "Person", name: clinic.doctor, jobTitle: "Dentist" },
  availableService: ["Root Canal Treatment", "Tooth Extraction", "Dental Fillings"].map((name) => ({
    "@type": "MedicalProcedure",
    name,
  })),
  // aggregateRating is intentionally omitted until the Google figures are verified (clinic.google.verified).
  ...(clinic.google.verified
    ? {
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: clinic.google.rating,
          reviewCount: clinic.google.reviewCount,
        },
      }
    : {}),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${instrument.variable} ${inter.variable}`}>
      <body className="grain bg-obsidian text-pearl">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-pearl focus:px-5 focus:py-3 focus:text-obsidian"
        >
          Skip to content
        </a>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
