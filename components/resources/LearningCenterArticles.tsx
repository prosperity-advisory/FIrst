import type { LibraryArticle } from "@/lib/article-library";
import { ArticleLibrary } from "./ArticleLibrary";
import { WhatsNew } from "./WhatsNew";

export function LearningCenterArticles({ articles }: { articles: LibraryArticle[] }) {
  if (!articles.length) {
    return (
      <p className="mb-10 md:mb-12 rounded-lg border border-border bg-white p-5 text-sm text-slate text-center">
        New educational articles are on the way. In the meantime, explore the tools, guides, and topics below.
      </p>
    );
  }
  return (
    <div className="mb-12 md:mb-14">
      <WhatsNew articles={articles} />
      <ArticleLibrary articles={articles} />
    </div>
  );
}
