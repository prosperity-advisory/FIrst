import assert from "node:assert/strict";
import test from "node:test";
import { parseArticleMarkdown, safeArticleHref } from "../lib/article-markdown";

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

test("HTML-like article input remains text data for an escaping renderer", () => {
  const blocks = parseArticleMarkdown("<script>alert('x')</script>");
  assert.equal(blocks[0].type, "paragraph");
  if (blocks[0].type === "paragraph") assert.equal(blocks[0].text, "<script>alert('x')</script>");
});
