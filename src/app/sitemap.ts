import type { MetadataRoute } from "next";
import { siteUrl } from "@/content/site";
import { treatments } from "@/content/treatments";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${siteUrl}/`, changeFrequency: "monthly", priority: 1 },
    ...treatments
      .filter((t) => t.confirmed)
      .map((t) => ({ url: `${siteUrl}/treatments/${t.slug}`, changeFrequency: "yearly" as const, priority: 0.7 })),
  ];
}
