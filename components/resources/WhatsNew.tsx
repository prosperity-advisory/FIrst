import Link from "next/link";
import { articleHref, formatArticleDate, latestArticles, type LibraryArticle } from "@/lib/article-library";
import { safeArticleHref } from "@/lib/article-markdown";

export function WhatsNew({ articles }: { articles: LibraryArticle[] }) {
  const latest = latestArticles(articles);
  if (!latest.length) return null;
  return (
    <section aria-labelledby="whats-new-heading" className="mb-10 md:mb-12">
      <p className="eyebrow">What&apos;s New</p>
      <h3 id="whats-new-heading" className="font-serif text-[22px] sm:text-[26px] font-semibold text-navy mb-5">
        Latest Articles
      </h3>
      <ul className="grid gap-4 md:grid-cols-3">
        {latest.map((article) => {
          const image = article.featuredImageUrl ? safeArticleHref(article.featuredImageUrl) : null;
          const date = formatArticleDate(article.publishedAt);
          return (
            <li key={article.slug} className="flex flex-col overflow-hidden rounded-lg border border-border border-t-[3px] border-t-gold bg-white">
              {image && (
                <img src={image} alt={article.featuredImageAlt ?? ""} loading="lazy" decoding="async" className="aspect-[16/9] w-full object-cover" />
              )}
              <div className="flex flex-1 flex-col p-5">
                {date && <p className="text-xs uppercase tracking-wider text-slate-light mb-2"><time dateTime={article.publishedAt}>{date}</time></p>}
                <h4 className="font-semibold text-navy text-lg leading-snug break-words">
                  <Link className="hover:text-gold focus-visible:outline-2 focus-visible:outline-gold" href={articleHref(article.slug)}>
                    {article.title}
                  </Link>
                </h4>
                {article.summary && <p className="mt-2 text-sm leading-relaxed text-slate">{article.summary}</p>}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
