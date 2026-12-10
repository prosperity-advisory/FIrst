import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ArticleLibrary } from "../components/resources/ArticleLibrary";
import { LearningCenterArticles } from "../components/resources/LearningCenterArticles";
import { ResourceJumpLinks } from "../components/resources/ResourceJumpLinks";
import { WhatsNew } from "../components/resources/WhatsNew";
import { latestArticles, searchArticles, toLibraryArticles } from "../lib/article-library";

// Synthetic fixtures only; nothing here is read from or written to the CMS.
function row(n: number, overrides: Record<string, unknown> = {}) {
  const day = String((n % 28) + 1).padStart(2, "0");
  const month = String((Math.floor(n / 28) % 12) + 1).padStart(2, "0");
  const year = 2020 + Math.floor(n / 336);
  const published_at = `${year}-${month}-${day}T12:00:00Z`;
  return {
    slug: `fixture-article-${n}`,
    published_at,
    updated_at: published_at,
    published_content: {
      title: `Fixture Article ${n}`,
      summary: `Synthetic summary number ${n}`,
      published_at,
      featured_image_url: null,
      featured_image_alt: null,
    },
    ...overrides,
  };
}
const inventory = (count: number) => Array.from({ length: count }, (_, i) => row(i));
const render = (el: React.ReactElement) => renderToStaticMarkup(el);
const links = (html: string) => [...html.matchAll(/href="(\/resources\/[^"]+)"/g)].map((m) => m[1]);

for (const count of [0, 1, 3, 10, 250]) {
  test(`inventory of ${count}: What's New shows up to 3, library lists every article`, () => {
    const articles = toLibraryArticles(inventory(count));
    assert.equal(articles.length, count);
    assert.equal(latestArticles(articles).length, Math.min(3, count));

    const whatsNew = render(React.createElement(WhatsNew, { articles }));
    assert.equal(links(whatsNew).length, Math.min(3, count));

    const library = render(React.createElement(ArticleLibrary, { articles }));
    const libraryLinks = links(library);
    assert.equal(libraryLinks.length, count);
    assert.equal(new Set(libraryLinks).size, count);

    const section = render(React.createElement(LearningCenterArticles, { articles }));
    if (count === 0) assert.match(section, /New educational articles are on the way/);
    else assert.match(section, /Article Library/);
  });
}

test("newest articles first and the oldest article stays reachable by ordinary link", () => {
  const articles = toLibraryArticles([...inventory(250)].reverse());
  assert.equal(articles[0].slug, "fixture-article-249");
  const html = render(React.createElement(ArticleLibrary, { articles }));
  assert.match(html, /<a[^>]+href="\/resources\/fixture-article-0"/);
  assert.equal(links(html).at(-1), "/resources/fixture-article-0");
});

test("drafts (no published snapshot) and incomplete rows are excluded", () => {
  const articles = toLibraryArticles([
    row(1),
    row(2, { published_content: null }),
    row(3, { slug: "" }),
    row(4, { published_content: { title: "   ", summary: "x" } }),
    row(1),
  ]);
  assert.deepEqual(articles.map((a) => a.slug), ["fixture-article-1"]);
});

test("tied dates sort deterministically by title then slug", () => {
  const same = "2026-01-01T00:00:00Z";
  const rows = [
    row(1, { slug: "b-slug", published_at: same, published_content: { title: "Beta" } }),
    row(2, { slug: "a-slug", published_at: same, published_content: { title: "Alpha" } }),
    row(3, { slug: "z-slug", published_at: same, published_content: { title: "Alpha" } }),
  ];
  assert.deepEqual(toLibraryArticles(rows).map((a) => a.slug), ["a-slug", "z-slug", "b-slug"]);
  assert.deepEqual(toLibraryArticles([...rows].reverse()).map((a) => a.slug), ["a-slug", "z-slug", "b-slug"]);
});

test("missing or unsafe featured images render no broken image", () => {
  const articles = toLibraryArticles([
    row(1),
    row(2, { published_content: { title: "Unsafe", featured_image_url: "javascript:alert(1)" } }),
    row(3, { published_content: { title: "Safe", featured_image_url: "https://example.com/a.png", featured_image_alt: "Chart" } }),
  ]);
  const html = render(React.createElement(WhatsNew, { articles }));
  const images = html.match(/<img\b[^>]*>/g) ?? [];
  assert.equal(images.length, 1);
  assert.match(images[0], /src="https:\/\/example\.com\/a\.png"/);
  assert.match(images[0], /alt="Chart"/);
});

test("search matches title and summary terms, reset restores everything, no-results is explained", () => {
  const articles = toLibraryArticles(inventory(10));
  assert.deepEqual(searchArticles(articles, "article 7").map((a) => a.slug), ["fixture-article-7"]);
  assert.deepEqual(searchArticles(articles, "  SUMMARY   number 3 ").map((a) => a.slug), ["fixture-article-3"]);
  assert.equal(searchArticles(articles, "").length, 10);
  assert.equal(searchArticles(articles, "no-such-topic").length, 0);

  const filtered = render(React.createElement(ArticleLibrary, { articles, initialQuery: "article 7" }));
  assert.equal(links(filtered).length, 1);
  assert.match(filtered, /Showing 1 of 10 articles/);
  assert.match(filtered, /<button type="button"[^>]*>Reset search<\/button>/);

  const none = render(React.createElement(ArticleLibrary, { articles, initialQuery: "no-such-topic" }));
  assert.equal(links(none).length, 0);
  assert.match(none, /No articles match/);
  assert.match(none, /Show all articles/);

  const all = render(React.createElement(ArticleLibrary, { articles }));
  assert.doesNotMatch(all, /Reset search/);
  assert.match(all, /<label for="[^"]+"[^>]*>Search all articles<\/label>/);
  assert.match(all, /role="status"/);
});

test("jump links render as an accessible in-page nav", () => {
  const html = render(React.createElement(ResourceJumpLinks, { links: [
    { href: "#articles", label: "Articles" },
    { href: "#tools-calculators", label: "Tools & Calculators" },
    { href: "#guides", label: "Guides" },
    { href: "#videos", label: "Videos" },
  ] }));
  assert.match(html, /<nav aria-label="Jump to a Learning Center section"/);
  assert.deepEqual([...html.matchAll(/href="(#[^"]+)"/g)].map((m) => m[1]), ["#articles", "#tools-calculators", "#guides", "#videos"]);
});
