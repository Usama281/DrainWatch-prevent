import type { MetadataRoute } from "next";
const pages = ["", "/about", "/services", "/industries", "/contracts", "/how-we-work", "/safety", "/projects", "/contact", "/privacy"];
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return pages.map((page) => ({ url: `${base}${page}`, lastModified: new Date(), changeFrequency: page === "" ? "weekly" : "monthly", priority: page === "" ? 1 : 0.7 }));
}
