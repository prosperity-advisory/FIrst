"use client";

import React from "react";
import { parseArticleMarkdown, safeArticleHref } from "@/lib/article-markdown";

function inline(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const token = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let index = 0;
  while ((match = token.exec(text))) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const key = `${keyPrefix}-${index++}`;
    if (match[1] !== undefined) {
      const href = safeArticleHref(match[2]);
      nodes.push(href ? <a key={key} href={href} className="text-gold underline underline-offset-4 hover:text-gold-light">{match[1]}</a> : match[1]);
    } else if (match[3] !== undefined) {
      nodes.push(<strong key={key}>{match[3]}</strong>);
    } else {
      nodes.push(<em key={key}>{match[4]}</em>);
    }
    last = token.lastIndex;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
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
