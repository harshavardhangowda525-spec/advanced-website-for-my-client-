/**
 * Single source of truth for clinic facts.
 * Everything here comes from the client brief. Values marked `null` were NOT supplied
 * and must be filled in (and verified) before launch — the UI hides or labels them.
 */
export const clinic = {
  name: "Endo Dental Clinic",
  doctor: "Dr. Aparajita Dutta",
  category: "Dental Clinic",
  phoneDisplay: "+91 72596 26576",
  phoneE164: "+917259626576",
  whatsapp: "917259626576",
  bookingPlatform: { name: "eka.care", url: null as string | null },
  address: {
    line1: "Shop No. 5, Nidhi Complex, 1st Cross Road",
    line2: "Rachenahalli Main Road, Dr. S.R.K. Nagar Post",
    locality: "Rachenahalli, Thanisandra",
    city: "Bengaluru",
    region: "Karnataka",
    postalCode: "560077",
    country: "IN",
  },
  google: {
    rating: 5.0,
    reviewCount: 147,
    /** Verify before launch (brief: "Verify the supplied ... Google rating and review count"). */
    verified: false,
  },
  /** Not supplied — never invent. */
  timings: null as string | null,
  instagram: null as { handle: string; url: string } | null,
  youtube: null as { url: string } | null,
  qualifications: null as string | null,
  experience: null as string | null,
  registration: null as string | null,
  philosophy: null as string | null,
  agency: { name: "Infinity Web & Apps" },
} as const;

export const fullAddress = [
  clinic.address.line1,
  clinic.address.line2,
  clinic.address.locality,
  `${clinic.address.city}, ${clinic.address.region} ${clinic.address.postalCode}`,
].join(", ");

export const mapsQuery = encodeURIComponent(
  "Endo Dental Clinic, Nidhi Complex, Rachenahalli Main Road, Thanisandra, Bengaluru 560077",
);
export const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${mapsQuery}`;
export const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;
export const mapsEmbedUrl = `https://maps.google.com/maps?q=${mapsQuery}&z=16&output=embed`;
export const telUrl = `tel:${clinic.phoneE164}`;
export const whatsappUrl = (text?: string) =>
  `https://wa.me/${clinic.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const nav = [
  { id: "top", label: "Home" },
  { id: "doctor", label: "Doctor" },
  { id: "treatments", label: "Treatments" },
  { id: "fitness", label: "Fitness" },
  { id: "reviews", label: "Reviews" },
  { id: "appointment", label: "Contact" },
] as const;
