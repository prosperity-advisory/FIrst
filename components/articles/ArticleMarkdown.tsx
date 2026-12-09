"use client";

import React from "react";
import { parseArticleInline, parseArticleMarkdown } from "@/lib/article-markdown";

function inline(text: string, keyPrefix: string): React.ReactNode[] {
  return parseArticleInline(text).map((node, index) => {
    const key = `${keyPrefix}-${index}`;
    if (node.type === "text") return node.text;
    if (node.type === "image") {
      return <img key={key} src={node.src} alt={node.alt} className="article-inline-image" loading="lazy" decoding="async" />;
    }
    if (node.type === "link") {
      return node.href
        ? <a key={key} href={node.href} className="text-gold underline underline-offset-4 hover:text-gold-light">{node.text}</a>
        : node.text;
    }
    if (node.type === "strong") return <strong key={key}>{node.text}</strong>;
    return <em key={key}>{node.text}</em>;
  });
}

export function ArticleMarkdown({ markdown, articleTitle }: { markdown: string; articleTitle: string }) {
  const blocks = parseArticleMarkdown(markdown);
  let skippedTitle = false;
  return <div className="article-body">
    {blocks.map((block, index) => {
      if (block.type === "heading" && block.level === 2 && !skippedTitle && block.text === articleTitle) {
        skippedTitle = true;
        return null;
      }
      if (block.type === "heading") {
        const Heading = block.level === 3 ? "h3" : block.level === 4 ? "h4" : "h2";
        return <Heading key={index}>{inline(block.text, `h-${index}`)}</Heading>;
      }
      if (block.type === "paragraph") return <p key={index}>{inline(block.text, `p-${index}`)}</p>;
      if (block.type === "list") {
        const List = block.ordered ? "ol" : "ul";
        return <List key={index}>{block.items.map((item, itemIndex) => <li key={itemIndex}>{inline(item, `li-${index}-${itemIndex}`)}</li>)}</List>;
      }
      return <div key={index} className="article-table-wrap"><table><thead><tr>{block.rows[0]?.map((cell, cellIndex) => <th key={cellIndex}>{inline(cell, `th-${index}-${cellIndex}`)}</th>)}</tr></thead><tbody>{block.rows.slice(1).map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}>{inline(cell, `td-${index}-${rowIndex}-${cellIndex}`)}</td>)}</tr>)}</tbody></table></div>;
    })}
  </div>;
}
