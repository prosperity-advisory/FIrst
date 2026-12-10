"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { articleHref, formatArticleDate, searchArticles, type LibraryArticle } from "@/lib/article-library";

interface ArticleLibraryProps {
  articles: LibraryArticle[];
  initialQuery?: string;
}

export function ArticleLibrary({ articles, initialQuery = "" }: ArticleLibraryProps) {
  const [query, setQuery] = useState(initialQuery);
  const inputId = useId();
  const statusId = useId();
  const results = searchArticles(articles, query);
  const hasQuery = query.trim().length > 0;
  const reset = () => setQuery("");

  if (!articles.length) return null;

  return (
    <section aria-labelledby="article-library-heading" className="rounded-xl border border-border bg-white p-5 sm:p-7">
      <h3 id="article-library-heading" className="font-serif text-[22px] sm:text-[26px] font-semibold text-navy mb-4">
        Article Library
      </h3>
      <form role="search" aria-label="Search articles" onSubmit={(event) => event.preventDefault()} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor={inputId} className="block text-sm font-medium text-navy mb-1.5">Search all articles</label>
          <input
            id={inputId}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => { if (event.key === "Escape") reset(); }}
            aria-describedby={statusId}
            placeholder="Search by title or topic"
            className="w-full min-h-[44px] rounded-md border border-border px-3 text-[15px] text-navy focus:border-gold focus:outline-2 focus:outline-gold"
          />
        </div>
        {hasQuery && (
          <button type="button" onClick={reset} className="min-h-[44px] rounded-md border border-gold px-4 text-sm font-semibold text-navy hover:bg-gold/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
            Reset search
          </button>
        )}
      </form>
      <p id={statusId} role="status" aria-live="polite" className="mt-3 text-sm text-slate-light">
        {hasQuery ? `Showing ${results.length} of ${articles.length} articles` : `${articles.length} ${articles.length === 1 ? "article" : "articles"}`}
      </p>

      {results.length ? (
        <ul className="mt-4 divide-y divide-border border-t border-border">
          {results.map((article) => {
            const date = formatArticleDate(article.publishedAt);
            return (
              <li key={article.slug} className="py-4">
                <Link href={articleHref(article.slug)} className="font-semibold text-navy leading-snug break-words hover:text-gold focus-visible:outline-2 focus-visible:outline-gold">
                  {article.title}
                </Link>
                {date && <p className="mt-1 text-xs text-slate-light"><time dateTime={article.publishedAt}>{date}</time></p>}
                {article.summary && <p className="mt-1.5 text-sm leading-relaxed text-slate line-clamp-2">{article.summary}</p>}
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-4 rounded-lg bg-cream p-5 text-sm text-slate">
          <p>No articles match &ldquo;{query.trim()}&rdquo;.</p>
          <button type="button" onClick={reset} className="mt-2 font-semibold text-gold hover:text-gold-light underline focus-visible:outline-2 focus-visible:outline-gold">
            Show all articles
          </button>
        </div>
      )}
    </section>
  );
}
