import { notFound } from "next/navigation";
import { ArticleEditorClient } from "../ArticleEditorClient";
import { getArticleForAdmin } from "../actions";

export const dynamic = "force-dynamic";

export default async function ArticleEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const article = await getArticleForAdmin(id);
  if (!article) notFound();
  return <ArticleEditorClient article={article} />;
}
