import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleMarkdown } from "@/components/articles/ArticleMarkdown";
import { getPublishedArticle } from "@/lib/articles";

export const dynamic = "force-dynamic";

interface Props { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedArticle(slug);
  if (!article) return { robots: { index: false, follow: false } };
  const content = article.published_content;
  const url = `https://prosperityadvisory.net/resources/${article.slug}`;
  const titleWithSuffix = `${content.seo_title} | Prosperity Planning & Advisory`;
  return {
    title: content.seo_title,
    description: content.seo_description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: {
      type: "article",
      url,
      title: titleWithSuffix,
      description: content.seo_description,
      publishedTime: content.published_at,
      modifiedTime: content.updated_at,
      authors: [content.author],
      ...(content.featured_image_url ? { images: [{ url: content.featured_image_url, alt: content.featured_image_alt ?? "" }] } : {}),
    },
  };
}

function displayDate(date: string) {
  const parsed = new Date(date.length === 10 ? `${date}T12:00:00Z` : date);
  return Number.isNaN(parsed.getTime()) ? date : parsed.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await getPublishedArticle(slug);
  if (!article) notFound();
  const content = article.published_content;
  return <main className="article-shell">
    <div className="article-container">
      <Link href="/resources" className="article-back">← Resources &amp; Learning Center</Link>
      {content.featured_image_url && <img className="article-featured-image" src={content.featured_image_url} alt={content.featured_image_alt ?? ""} />}
      <article className="article-page">
        <h1>{content.title}</h1>
        <p className="article-summary">{content.summary}</p>
        <div className="article-byline">
          <span>Prepared by {content.author}</span>
          <span>Adviser review by {content.reviewer}</span>
          <span>Published {displayDate(content.published_at)}</span>
          <span>Reviewed {displayDate(content.reviewed_at)}</span>
          {content.updated_at && content.updated_at.slice(0, 10) !== content.published_at.slice(0, 10) && <span>Updated {displayDate(content.updated_at)}</span>}
        </div>
        <ArticleMarkdown markdown={content.body_md} articleTitle={content.title} />
        <Link href="/resources" className="article-back article-back-bottom">← More resources</Link>
      </article>
    </div>
  </main>;
}
