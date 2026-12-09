import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ArticleMarkdown } from "../components/articles/ArticleMarkdown";
import { ArticlePreview } from "../components/articles/ArticlePreview";
import { parseArticleInline, parseArticleMarkdown, safeArticleHref } from "../lib/article-markdown";

test("article markdown recognizes headings, ordered and unordered lists, and tables", () => {
  const blocks = parseArticleMarkdown("# Main title\n\n## Detail\n\n- one\n- two\n\n1. first\n2. second\n\n| A | B |\n|---|---:|\n| x | 2 |");
  assert.deepEqual(blocks.map((block) => block.type), ["heading", "heading", "list", "list", "table"]);
  assert.equal(blocks[0].type, "heading");
  if (blocks[0].type === "heading") assert.equal(blocks[0].level, 2);
  if (blocks[2].type === "list") assert.equal(blocks[2].ordered, false);
  if (blocks[3].type === "list") assert.equal(blocks[3].ordered, true);
  if (blocks[4].type === "table") assert.deepEqual(blocks[4].rows, [["A", "B"], ["x", "2"]]);
});

test("safe article links allow internal paths and HTTPS only", () => {
  assert.equal(safeArticleHref("/fees"), "/fees");
  assert.equal(safeArticleHref("https://www.investor.gov/"), "https://www.investor.gov/");
  assert.equal(safeArticleHref("//evil.test/path"), null);
  assert.equal(safeArticleHref("javascript:alert(1)"), null);
  assert.equal(safeArticleHref("data:text/html,bad"), null);
});

test("article inline markdown recognizes multiple safe images with meaningful alt text", () => {
  const first = "https://ealafgyzpvgphdkhtqkv.supabase.co/storage/v1/object/public/media/first.png";
  const second = "https://ealafgyzpvgphdkhtqkv.supabase.co/storage/v1/object/public/media/second.png";
  const nodes = parseArticleInline(`Before ![Planning discussion](${first}) and ![Cash-flow infographic](${second}) after.`);

  assert.deepEqual(nodes.filter((node) => node.type === "image"), [
    { type: "image", alt: "Planning discussion", src: first },
    { type: "image", alt: "Cash-flow infographic", src: second },
  ]);
});

test("unsafe Markdown image URLs remain inert text", () => {
  assert.deepEqual(parseArticleInline("![Unsafe image](javascript:alert)"), [
    { type: "text", text: "![Unsafe image](javascript:alert)" },
  ]);
  assert.deepEqual(parseArticleInline("![Internal image](/images/chart.png)"), [
    { type: "image", alt: "Internal image", src: "/images/chart.png" },
  ]);
});

test("image parsing preserves links, bold, and italic inline formatting", () => {
  const nodes = parseArticleInline("**Strong**, *emphasis*, [link](/resources), ![image](https://example.com/image.png)");
  assert.deepEqual(nodes.map((node) => node.type), ["strong", "text", "emphasis", "text", "link", "text", "image"]);
});

test("article renderer outputs repeated images with alt text and safe featured preview image", () => {
  const html = renderToStaticMarkup(React.createElement(ArticleMarkdown, {
    articleTitle: "Synthetic article",
    markdown: "![First diagram](https://example.com/first.png)\n\n![Second chart](https://example.com/second.png)",
  }));
  const images = html.match(/<img\b[^>]*>/g) ?? [];
  assert.equal(images.length, 2);
  assert.match(images[0], /alt="First diagram"/);
  assert.match(images[1], /alt="Second chart"/);

  const preview = renderToStaticMarkup(React.createElement(ArticlePreview, {
    article: {
      title: "Synthetic article",
      summary: "Synthetic summary",
      body_md: "No body image.",
      author: "Test author",
      reviewer: "Test reviewer",
      reviewed_at: "2026-12-08",
      featured_image_url: "https://example.com/featured.png",
      featured_image_alt: "Synthetic featured image",
    },
  }));
  assert.ok(preview.indexOf("Private editor preview") < preview.indexOf("article-featured-image"));
  assert.match(preview, /<img class="article-featured-image" src="https:\/\/example\.com\/featured\.png" alt="Synthetic featured image"/);

  const unsafePreview = renderToStaticMarkup(React.createElement(ArticlePreview, {
    article: {
      title: "Synthetic article",
      summary: "",
      body_md: "",
      author: "Test author",
      reviewer: "Test reviewer",
      reviewed_at: "2026-12-08",
      featured_image_url: "javascript:alert(1)",
      featured_image_alt: "Unsafe image",
    },
  }));
  assert.doesNotMatch(unsafePreview, /javascript:alert/);
  assert.doesNotMatch(unsafePreview, /article-featured-image/);
});

test("HTML-like article input remains text data for an escaping renderer", () => {
  const blocks = parseArticleMarkdown("<script>alert('x')</script>");
  assert.equal(blocks[0].type, "paragraph");
  if (blocks[0].type === "paragraph") assert.equal(blocks[0].text, "<script>alert('x')</script>");
});
