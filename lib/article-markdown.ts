export type MarkdownBlock =
  | { type: "heading"; level: 2 | 3 | 4; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "table"; rows: string[][] };

export type MarkdownInline =
  | { type: "text"; text: string }
  | { type: "image"; alt: string; src: string }
  | { type: "link"; text: string; href: string | null }
  | { type: "strong"; text: string }
  | { type: "emphasis"; text: string };

export function safeArticleHref(href: string): string | null {
  const value = href.trim();
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" ? value : null;
  } catch {
    return null;
  }
}

export function parseArticleInline(text: string): MarkdownInline[] {
  const nodes: MarkdownInline[] = [];
  const token = /!\[([^\]]*)\]\(([^)]+)\)|\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let last = 0;
  let match: RegExpExecArray | null;

  while ((match = token.exec(text))) {
    if (match.index > last) nodes.push({ type: "text", text: text.slice(last, match.index) });

    if (match[1] !== undefined) {
      const src = safeArticleHref(match[2]);
      nodes.push(src
        ? { type: "image", alt: match[1], src }
        : { type: "text", text: match[0] });
    } else if (match[3] !== undefined) {
      nodes.push({ type: "link", text: match[3], href: safeArticleHref(match[4]) });
    } else if (match[5] !== undefined) {
      nodes.push({ type: "strong", text: match[5] });
    } else {
      nodes.push({ type: "emphasis", text: match[6] });
    }

    last = token.lastIndex;
  }

  if (last < text.length) nodes.push({ type: "text", text: text.slice(last) });
  return nodes;
}

export function parseArticleMarkdown(markdown: string): MarkdownBlock[] {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const blocks: MarkdownBlock[] = [];
  for (let i = 0; i < lines.length;) {
    const line = lines[i].trim();
    if (!line) { i++; continue; }
    const heading = /^(#{1,4})\s+(.+)$/.exec(line);
    if (heading) {
      const level = Math.min(4, Math.max(2, heading[1].length)) as 2 | 3 | 4;
      blocks.push({ type: "heading", level, text: heading[2] });
      i++;
      continue;
    }
    if (line.includes("|") && i + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1])) {
      const row = (source: string) => source.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
      const rows = [row(line)];
      i += 2;
      while (i < lines.length && lines[i].includes("|")) rows.push(row(lines[i++]));
      blocks.push({ type: "table", rows });
      continue;
    }
    const unordered = /^[-*+]\s+/.test(line);
    const ordered = /^\d+\.\s+/.test(line);
    if (unordered || ordered) {
      const items: string[] = [];
      while (i < lines.length) {
        const current = lines[i].trim();
        const match = ordered ? /^\d+\.\s+(.+)$/.exec(current) : /^[-*+]\s+(.+)$/.exec(current);
        if (!match) break;
        items.push(match[1]);
        i++;
      }
      blocks.push({ type: "list", ordered, items });
      continue;
    }
    const paragraph = [line];
    i++;
    while (i < lines.length && lines[i].trim() && !/^(#{1,4})\s+/.test(lines[i].trim()) && !/^[-*+]\s+|^\d+\.\s+/.test(lines[i].trim())) {
      paragraph.push(lines[i].trim());
      i++;
    }
    blocks.push({ type: "paragraph", text: paragraph.join(" ") });
  }
  return blocks;
}
