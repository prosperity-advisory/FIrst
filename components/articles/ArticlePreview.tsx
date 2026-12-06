"use client";

import { ArticleMarkdown } from "@/components/articles/ArticleMarkdown";

export interface ArticleDraftPreviewData {
  title: string;
  summary: string;
  body_md: string;
  author: string;
  reviewer: string;
  reviewed_at: string;
}

export function ArticlePreview({ article }: { article: ArticleDraftPreviewData }) {
  return <article className="article-page">
    <div className="article-preview-banner">Private editor preview · not published</div>
    <h1>{article.title || "Article title"}</h1>
    {article.summary && <p className="article-summary">{article.summary}</p>}
    <p className="article-byline">Prepared by {article.author || "—"}. Adviser review by {article.reviewer || "—"}{article.reviewed_at ? ` · ${article.reviewed_at}` : ""}</p>
    <ArticleMarkdown markdown={article.body_md} articleTitle={article.title} />
  </article>;
}
