"use server";

import { revalidatePath } from "next/cache";
import { requireProsperityPressAdmin } from "@/lib/admin-auth";

export interface ArticleDraftInput {
  id?: string;
  slug: string;
  title: string;
  summary: string;
  body_md: string;
  seo_title: string;
  seo_description: string;
  author: string;
  reviewer: string;
  reviewed_at: string;
  featured_image_url: string;
  featured_image_alt: string;
}

const safePathSlugs = new Set(["", "resources", "sitemap.xml", "feed.xml"]);

function validateDraft(input: ArticleDraftInput) {
  const required: (keyof ArticleDraftInput)[] = ["slug", "title", "summary", "body_md", "seo_title", "seo_description", "author", "reviewer", "reviewed_at"];
  for (const field of required) {
    if (!String(input[field] ?? "").trim()) throw new Error(`${field.replaceAll("_", " ")} is required.`);
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.slug) || input.slug.length > 100 || safePathSlugs.has(input.slug)) {
    throw new Error("Use a unique lowercase URL slug with letters, numbers, and single hyphens.");
  }
  if (input.title.length > 180 || input.summary.length > 500 || input.body_md.length > 50000 || input.seo_title.length > 160 || input.seo_description.length > 320) {
    throw new Error("One or more article fields are longer than allowed.");
  }
  if (/<\/?[a-z][^>]*>/i.test(input.body_md) || /\]\(\s*(?:javascript|data|vbscript):/i.test(input.body_md)) {
    throw new Error("Article body must use safe Markdown, not HTML or unsafe links.");
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.reviewed_at) || Number.isNaN(Date.parse(`${input.reviewed_at}T00:00:00Z`))) {
    throw new Error("Enter a valid adviser review date.");
  }
  const todayPacific = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date());
  if (input.reviewed_at > todayPacific) throw new Error("Review date cannot be in the future.");
  if (input.featured_image_url && !/^\/images\//.test(input.featured_image_url) && !/^https:\/\/ealafgyzpvgphdkhtqkv\.supabase\.co\/storage\/v1\/object\/public\/media\//.test(input.featured_image_url)) {
    throw new Error("Featured image must use existing site images or the approved Prosperity Press media library.");
  }
}

function invalidate(slug?: string) {
  revalidatePath("/resources");
  revalidatePath("/sitemap.xml");
  if (slug) revalidatePath(`/resources/${slug}`);
}

export async function listArticlesForAdmin() {
  const supabase = await requireProsperityPressAdmin();
  const { data, error } = await supabase.from("articles").select("*").order("updated_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getArticleForAdmin(id: string) {
  const supabase = await requireProsperityPressAdmin();
  const { data, error } = await supabase.from("articles").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function saveArticleDraft(input: ArticleDraftInput): Promise<{ id: string; slug: string }> {
  validateDraft(input);
  const featuredImageUrl = String(input.featured_image_url ?? "").trim();
  const featuredImageAlt = String(input.featured_image_alt ?? "").trim();
  const supabase = await requireProsperityPressAdmin();
  if (input.id) {
    const { data: existing, error: readError } = await supabase.from("articles").select("id, slug, published_at, is_published").eq("id", input.id).single();
    if (readError || !existing) throw new Error("Article not found.");
    if (existing.published_at && existing.slug !== input.slug) throw new Error("A published article slug is stable and cannot be changed.");
    const { data, error } = await supabase.from("articles").update({
      slug: input.slug, title: input.title.trim(), summary: input.summary.trim(), body_md: input.body_md,
      seo_title: input.seo_title.trim(), seo_description: input.seo_description.trim(), author: input.author.trim(),
      reviewer: input.reviewer.trim(), reviewed_at: input.reviewed_at,
      featured_image_url: featuredImageUrl || null, featured_image_alt: featuredImageAlt || null,
      updated_at: new Date().toISOString(),
    }).eq("id", input.id).select("id, slug").single();
    if (error || !data) throw new Error(error?.message || "Unable to save article draft.");
    invalidate(existing.slug);
    return data;
  }
  const { data, error } = await supabase.from("articles").insert({
    slug: input.slug, title: input.title.trim(), summary: input.summary.trim(), body_md: input.body_md,
    seo_title: input.seo_title.trim(), seo_description: input.seo_description.trim(), author: input.author.trim(),
    reviewer: input.reviewer.trim(), reviewed_at: input.reviewed_at,
    featured_image_url: featuredImageUrl || null, featured_image_alt: featuredImageAlt || null,
    is_published: false,
  }).select("id, slug").single();
  if (error || !data) throw new Error(error?.message || "Unable to create article draft.");
  invalidate(data.slug);
  return data;
}

export async function publishArticle(id: string) {
  const supabase = await requireProsperityPressAdmin();
  const { data: article, error: readError } = await supabase.from("articles").select("*").eq("id", id).single();
  if (readError || !article) throw new Error("Article not found.");
  validateDraft({ ...article, id, featured_image_url: article.featured_image_url ?? "", featured_image_alt: article.featured_image_alt ?? "" });
  const now = new Date().toISOString();
  const publishedAt = article.published_at ?? now;
  const snapshot = {
    title: article.title, summary: article.summary, body_md: article.body_md,
    seo_title: article.seo_title, seo_description: article.seo_description,
    author: article.author, reviewer: article.reviewer, reviewed_at: article.reviewed_at,
    featured_image_url: article.featured_image_url, featured_image_alt: article.featured_image_alt,
    published_at: publishedAt, updated_at: now,
  };
  const { error } = await supabase.from("articles").update({ is_published: true, published_at: publishedAt, published_content: snapshot, updated_at: now }).eq("id", id);
  if (error) throw new Error(error.message);
  invalidate(article.slug);
}

export async function unpublishArticle(id: string) {
  const supabase = await requireProsperityPressAdmin();
  const { data: article, error: readError } = await supabase.from("articles").select("id, slug").eq("id", id).single();
  if (readError || !article) throw new Error("Article not found.");
  const { error } = await supabase.from("articles").update({ is_published: false, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) throw new Error(error.message);
  invalidate(article.slug);
}
