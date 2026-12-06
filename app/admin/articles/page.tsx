import Link from "next/link";
import { listArticlesForAdmin } from "./actions";
import { ArticlesList } from "./ArticlesList";

export const dynamic = "force-dynamic";

export default async function ArticlesPage() {
  const articles = await listArticlesForAdmin();
  return <div className="max-w-5xl">
    <div className="flex items-center justify-between gap-4 mb-6">
      <div><h1 className="text-xl font-semibold text-gray-900">Articles</h1><p className="text-sm text-gray-500 mt-1">Save drafts, preview safely, and publish only when ready.</p></div>
      <Link href="/admin/articles/new" className="rounded-lg bg-gray-900 text-white px-4 py-2 text-sm font-medium hover:bg-gray-700">New article</Link>
    </div>
    <ArticlesList articles={articles} />
  </div>;
}
