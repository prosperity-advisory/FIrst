/**
 * Pure helpers for the Resources Learning Center article views.
 * Kept free of server-only imports so they can be unit tested and used by
 * client components.
 */

export interface LibraryArticle {
  slug: string;
  title: string;
  summary: string;
  publishedAt: string;
  featuredImageUrl: string | null;
  featuredImageAlt: string | null;
}

interface PublishedRow {
  slug?: string | null;
  published_at?: string | null;
  published_content?: {
    title?: string | null;
    summary?: string | null;
    published_at?: string | null;
    featured_image_url?: string | null;
    featured_image_alt?: string | null;
  } | null;
}

export const WHATS_NEW_LIMIT = 3;

function timeOf(date: string) {
  const value = new Date(date).getTime();
  return Number.isNaN(value) ? 0 : value;
}

/**
 * Keeps only rows that carry a published snapshot (drafts never have one),
 * then orders newest first. Tied dates fall back to title then slug so the
 * order is deterministic.
 */
export function toLibraryArticles(rows: readonly PublishedRow[]): LibraryArticle[] {
  const seen = new Set<string>();
  const articles: LibraryArticle[] = [];
  for (const row of rows) {
    const content = row?.published_content;
    const slug = row?.slug?.trim();
    const title = content?.title?.trim();
    if (!content || !slug || !title || seen.has(slug)) continue;
    seen.add(slug);
    articles.push({
      slug,
      title,
      summary: content.summary?.trim() ?? "",
      publishedAt: row.published_at || content.published_at || "",
      featuredImageUrl: content.featured_image_url || null,
      featuredImageAlt: content.featured_image_alt || null,
    });
  }
  return articles.sort((a, b) =>
    timeOf(b.publishedAt) - timeOf(a.publishedAt)
    || a.title.localeCompare(b.title)
    || a.slug.localeCompare(b.slug));
}

export function latestArticles(articles: readonly LibraryArticle[], limit = WHATS_NEW_LIMIT) {
  return articles.slice(0, Math.max(0, limit));
}

export function normalizeQuery(query: string) {
  return query.trim().toLowerCase().replace(/\s+/g, " ");
}

/** Every whitespace-separated term must appear in the title or summary. */
export function searchArticles(articles: readonly LibraryArticle[], query: string) {
  const terms = normalizeQuery(query).split(" ").filter(Boolean);
  if (!terms.length) return [...articles];
  return articles.filter((article) => {
    const haystack = `${article.title} ${article.summary}`.toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}

export function articleHref(slug: string) {
  return `/resources/${slug}`;
}

export function formatArticleDate(date: string) {
  if (!date) return "";
  const parsed = new Date(date.length === 10 ? `${date}T12:00:00Z` : date);
  return Number.isNaN(parsed.getTime())
    ? ""
    : parsed.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}
