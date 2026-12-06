"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ArticlePreview } from "@/components/articles/ArticlePreview";
import { publishArticle, saveArticleDraft, unpublishArticle, type ArticleDraftInput } from "./actions";

type ExistingArticle = ArticleDraftInput & { id: string; is_published: boolean; published_at: string | null; updated_at: string };

const initial: ArticleDraftInput = { slug: "", title: "", summary: "", body_md: "", seo_title: "", seo_description: "", author: "Prosperity Planning & Advisory, LLC", reviewer: "Marcus Mann, ChFC®", reviewed_at: new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date()), featured_image_url: "", featured_image_alt: "" };

export function ArticleEditorClient({ article }: { article?: ExistingArticle }) {
  const router = useRouter();
  const [fields, setFields] = useState<ArticleDraftInput>(article ?? initial);
  const [articleId, setArticleId] = useState(article?.id);
  const [status, setStatus] = useState(article?.is_published ? "Published" : "Draft");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [pending, startTransition] = useTransition();
  const publishedBefore = Boolean(article?.published_at);
  const update = (name: keyof ArticleDraftInput, value: string) => setFields((current) => ({ ...current, [name]: value }));
  const inputClass = "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900";
  const save = () => startTransition(async () => {
    try {
      setError(""); setMessage("");
      const saved = await saveArticleDraft({ ...fields, id: articleId });
      setArticleId(saved.id); setFields((current) => ({ ...current, id: saved.id }));
      setMessage("Draft saved. Public article remains unchanged until you publish or update it.");
      if (!articleId) router.replace(`/admin/articles/${saved.id}`);
      router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to save draft."); }
  });
  const publish = () => startTransition(async () => {
    try {
      setError(""); setMessage("");
      if (!articleId) throw new Error("Save this draft before publishing.");
      await saveArticleDraft({ ...fields, id: articleId });
      await publishArticle(articleId);
      setStatus("Published"); setMessage("Article published. Its public page, Resources card, and sitemap are refreshed."); router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to publish article."); }
  });
  const unpublish = () => startTransition(async () => {
    try { setError(""); await unpublishArticle(articleId!); setStatus("Draft / unpublished"); setMessage("Article unpublished and removed from public discovery."); router.refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : "Unable to unpublish article."); }
  });

  return <div className="max-w-5xl">
    <div className="flex items-center justify-between gap-4 mb-6"><div><Link href="/admin/articles" className="text-sm text-gray-500 hover:text-gray-800">← Articles</Link><h1 className="text-xl font-semibold text-gray-900 mt-2">{article ? "Edit article" : "New article"}</h1><p className="text-xs text-gray-500 mt-1">Status: {status}{publishedBefore && " · URL locked after first publication"}</p></div><div className="flex gap-2"><button type="button" onClick={() => setShowPreview((v) => !v)} className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm">{showPreview ? "Edit" : "Preview"}</button></div></div>
    {message && <p role="status" className="mb-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">{message}</p>}{error && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
    {showPreview ? <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-8"><ArticlePreview article={fields} /></div> : <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-5">
        <label className="block text-sm font-medium text-gray-700">Article title / H1<input className={inputClass} value={fields.title} onChange={(e) => update("title", e.target.value)} maxLength={180} /></label>
        <label className="block text-sm font-medium text-gray-700">URL slug<input className={inputClass} value={fields.slug} onChange={(e) => update("slug", e.target.value)} readOnly={publishedBefore} placeholder="lowercase-hyphen-slug" /></label>
        <label className="block text-sm font-medium text-gray-700">Summary<textarea className={inputClass} rows={3} value={fields.summary} onChange={(e) => update("summary", e.target.value)} maxLength={500} /></label>
        <label className="block text-sm font-medium text-gray-700">Article body (safe Markdown)<textarea className={`${inputClass} font-mono leading-relaxed`} rows={26} value={fields.body_md} onChange={(e) => update("body_md", e.target.value)} maxLength={50000} /></label>
      </div>
      <div className="space-y-4">
        <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-5"><h2 className="font-semibold text-gray-900">Search metadata</h2><label className="block text-sm text-gray-700">SEO title<input className={inputClass} value={fields.seo_title} onChange={(e) => update("seo_title", e.target.value)} maxLength={160} /></label><p className="text-xs text-gray-500">The site adds “| Prosperity Planning &amp; Advisory” once.</p><label className="block text-sm text-gray-700">Description<textarea className={inputClass} rows={3} value={fields.seo_description} onChange={(e) => update("seo_description", e.target.value)} maxLength={320} /></label></div>
        <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-5"><h2 className="font-semibold text-gray-900">Attribution &amp; review</h2><label className="block text-sm text-gray-700">Prepared by<input className={inputClass} value={fields.author} onChange={(e) => update("author", e.target.value)} /></label><label className="block text-sm text-gray-700">Adviser reviewer<input className={inputClass} value={fields.reviewer} onChange={(e) => update("reviewer", e.target.value)} /></label><label className="block text-sm text-gray-700">Review date<input type="date" className={inputClass} value={fields.reviewed_at} onChange={(e) => update("reviewed_at", e.target.value)} /></label><p className="text-xs text-gray-500">Do not use future or backdated dates. Review attribution does not imply independent review.</p></div>
        <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-5"><h2 className="font-semibold text-gray-900">Optional image</h2><label className="block text-sm text-gray-700">Existing approved media URL<input className={inputClass} value={fields.featured_image_url} onChange={(e) => update("featured_image_url", e.target.value)} /></label><label className="block text-sm text-gray-700">Alt text<input className={inputClass} value={fields.featured_image_alt} onChange={(e) => update("featured_image_alt", e.target.value)} /></label></div>
      </div>
    </div>}
    <div className="flex flex-wrap gap-2 mt-5"><button type="button" disabled={pending || showPreview} onClick={save} className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">{pending ? "Saving…" : "Save draft"}</button><button type="button" disabled={pending || showPreview || !articleId} onClick={publish} className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">{pending ? "Working…" : article?.is_published || status === "Published" ? "Publish update" : "Publish"}</button>{(article?.is_published || status === "Published") && <button type="button" disabled={pending || !articleId} onClick={unpublish} className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-700 disabled:opacity-50">Unpublish</button>}</div>
  </div>;
}
