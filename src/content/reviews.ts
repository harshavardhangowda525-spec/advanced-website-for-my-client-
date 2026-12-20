/**
 * Genuine Google reviews only, quoted word for word with the reviewer's permission.
 * Leave empty until the clinic supplies them — the section then shows the rating summary
 * and the topics patients mention, and links to the full list on Google.
 */
export type Review = { name: string; date: string; text: string; treatment?: string; sourceUrl: string };

export const reviews: Review[] = [];

/** From the client brief: services named in patient reviews. */
export const reviewTopics = [
  { title: "Root canal treatment", media: "dental-xray" },
  { title: "Tooth extraction", media: "dental-chair" },
  { title: "Dental fillings", media: "dental-exam" },
];
