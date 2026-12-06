import type { MetadataRoute } from "next";
import { getPublishedArticles } from "@/lib/articles";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://prosperityadvisory.net";

  const pages = [
    { path: "/", priority: 1.0, changeFrequency: "weekly" as const },
    { path: "/affordable-planning", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/services", priority: 0.9, changeFrequency: "monthly" as const },
    {
      path: "/portfolios",
      priority: 0.9,
      changeFrequency: "monthly" as const,
    },
    { path: "/planning", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/about", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/contact", priority: 0.8, changeFrequency: "monthly" as const },
    {
      path: "/who-we-serve",
      priority: 0.8,
      changeFrequency: "monthly" as const,
    },
    { path: "/process", priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/fees", priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/faqs", priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/clarity-session", priority: 0.95, changeFrequency: "monthly" as const },
    { path: "/resources", priority: 0.6, changeFrequency: "weekly" as const },
    {
      path: "/case-studies",
      priority: 0.6,
      changeFrequency: "monthly" as const,
    },
    { path: "/disclosures", priority: 0.4, changeFrequency: "yearly" as const },
  ];

  const staticEntries = pages.map((page) => ({
    url: `${baseUrl}${page.path}`,
    lastModified: new Date(),
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));
  const articleEntries = (await getPublishedArticles()).map((article) => ({
    url: `${baseUrl}/resources/${article.slug}`,
    lastModified: article.published_content.updated_at || article.published_at,
    changeFrequency: "monthly" as const,
    priority: 0.65,
  }));
  return [...staticEntries, ...articleEntries];
}
