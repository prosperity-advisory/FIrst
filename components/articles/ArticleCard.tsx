import Link from "next/link";
import type { PublishedArticle } from "@/lib/articles";

export function ArticleCards({ articles }: { articles: PublishedArticle[] }) {
  if (!articles.length) return null;
  return <section aria-labelledby="resource-articles-heading" className="mb-12 rounded-xl border border-border bg-white p-5 sm:p-7">
    <h3 id="resource-articles-heading" className="font-playfair text-2xl text-navy mb-5">Latest Articles</h3>
    <div className="grid gap-4 md:grid-cols-2">
      {articles.map((article) => <article key={article.slug} className="rounded-lg border border-border border-t-[3px] border-t-gold p-5">
        <h4 className="font-semibold text-navy text-lg leading-snug"><Link className="hover:text-gold" href={`/resources/${article.slug}`}>{article.published_content.title}</Link></h4>
        <p className="mt-2 text-sm leading-relaxed text-slate">{article.published_content.summary}</p>
        <Link className="mt-4 inline-flex font-semibold text-gold hover:text-gold-light" href={`/resources/${article.slug}`} aria-label={`Read ${article.published_content.title}`}>Read article <span aria-hidden="true">→</span></Link>
      </article>)}
    </div>
  </section>;
}
