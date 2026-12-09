"use client";

import { ArticleMarkdown } from "@/components/articles/ArticleMarkdown";
import { safeArticleHref } from "@/lib/article-markdown";

export interface ArticleDraftPreviewData {
  title: string;
  summary: string;
  body_md: string;
  author: string;
  reviewer: string;
  reviewed_at: string;
  featured_image_url: string | null;
  featured_image_alt: string | null;
}

export function ArticlePreview({ article }: { article: ArticleDraftPreviewData }) {
  const featuredImageUrl = article.featured_image_url ? safeArticleHref(article.featured_image_url) : null;
  return <article className="article-page">
    <div className="article-preview-banner">Private editor preview · not published</div>
    {featuredImageUrl && <img className="article-featured-image" src={featuredImageUrl} alt={article.featured_image_alt ?? ""} />}
    <h1>{article.title || "Article title"}</h1>
    {article.summary && <p className="article-summary">{article.summary}</p>}
    <p className="article-byline">Prepared by {article.author || "—"}. Adviser review by {article.reviewer || "—"}{article.reviewed_at ? ` · ${article.reviewed_at}` : ""}</p>
    <ArticleMarkdown markdown={article.body_md} articleTitle={article.title} />
  </article>;
}
