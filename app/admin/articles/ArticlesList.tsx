"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export function ArticlesList({ articles }: { articles: { id: string; slug: string; title: string; summary: string; is_published: boolean; updated_at: string }[] }) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => articles.filter((article) => `${article.title} ${article.slug} ${article.summary}`.toLowerCase().includes(query.toLowerCase())), [articles, query]);
  return <>
    <label className="block mb-4"><span className="sr-only">Search articles</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search articles" className="w-full max-w-sm rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm" /></label>
    <div className="space-y-2">
      {filtered.map((article) => <Link key={article.id} href={`/admin/articles/${article.id}`} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-xl border border-gray-200 px-5 py-4 hover:border-gray-300 hover:shadow-sm">
        <div className="min-w-0"><div className="text-sm font-medium text-gray-900">{article.title || "Untitled article"}</div><div className="text-xs text-gray-500 mt-1">/resources/{article.slug}</div></div>
        <div className="flex items-center gap-3 shrink-0"><span className={`text-xs font-medium px-2.5 py-1 rounded-full ${article.is_published ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>{article.is_published ? "Published" : "Draft"}</span><span className="text-xs text-gray-400">Updated {new Date(article.updated_at).toLocaleDateString()}</span></div>
      </Link>)}
      {filtered.length === 0 && <p className="rounded-xl border border-dashed border-gray-300 p-8 text-sm text-gray-500">No articles match this search.</p>}
    </div>
  </>;
}
