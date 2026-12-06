import "server-only";
import { createClient } from "@supabase/supabase-js";

export const ARTICLE_BASE_URL = "https://prosperityadvisory.net";

export interface ArticleContent {
  title: string;
  summary: string;
  body_md: string;
  seo_title: string;
  seo_description: string;
  author: string;
  reviewer: string;
  reviewed_at: string;
  featured_image_url: string | null;
  featured_image_alt: string | null;
  published_at: string;
  updated_at: string;
}

export interface PublishedArticle {
  slug: string;
  published_content: ArticleContent;
  published_at: string;
  updated_at: string;
}

/** Uses the public anon role so an administrator's cookie cannot expose drafts. */
function getPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function getPublishedArticle(slug: string): Promise<PublishedArticle | null> {
  const client = getPublicClient();
  if (!client) return null;
  const { data, error } = await client
    .from("articles")
    .select("slug, published_content, published_at, updated_at")
    .eq("slug", slug)
    .not("published_content", "is", null)
    .maybeSingle();
  if (error || !data?.published_content) return null;
  return data as PublishedArticle;
}

export async function getPublishedArticles(): Promise<PublishedArticle[]> {
  const client = getPublicClient();
  if (!client) return [];
  const { data, error } = await client
    .from("articles")
    .select("slug, published_content, published_at, updated_at")
    .not("published_content", "is", null)
    .order("published_at", { ascending: false });
  if (error || !data) return [];
  return data as PublishedArticle[];
}
