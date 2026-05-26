import type { Citation } from "./types";

export interface DocBlock {
  type: "heading" | "paragraph" | "list";
  level?: 1 | 2 | 3;
  text?: string;
  items?: string[];
  ordered?: boolean;
}

export function sanitizeAiOutput(text: string): string {
  return text
    .replace(/<think>[\s\S]*?<\/redacted_thinking>/gi, "")
    .replace(/[\s\S]*?<\/think>/gi, "")
    .replace(/^```markdown\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function parseMarkdownBlocks(markdown: string): DocBlock[] {
  const normalized = sanitizeAiOutput(markdown);
  const lines = normalized.split("\n");
  const blocks: DocBlock[] = [];
  let listBuffer: { items: string[]; ordered: boolean } | null = null;

  const flushList = () => {
    if (listBuffer?.items.length) {
      blocks.push({ type: "list", items: listBuffer.items, ordered: listBuffer.ordered });
    }
    listBuffer = null;
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      flushList();
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      flushList();
      blocks.push({
        type: "heading",
        level: headingMatch[1].length as 1 | 2 | 3,
        text: cleanInlineText(headingMatch[2]),
      });
      continue;
    }

    const bulletMatch = trimmed.match(/^[-*•]\s+(.+)$/);
    if (bulletMatch) {
      if (!listBuffer || listBuffer.ordered) {
        flushList();
        listBuffer = { items: [], ordered: false };
      }
      listBuffer.items.push(cleanInlineText(bulletMatch[1]));
      continue;
    }

    const orderedMatch = trimmed.match(/^\d+\.\s+(.+)$/);
    if (orderedMatch) {
      if (!listBuffer || !listBuffer.ordered) {
        flushList();
        listBuffer = { items: [], ordered: true };
      }
      listBuffer.items.push(cleanInlineText(orderedMatch[1]));
      continue;
    }

    flushList();
    blocks.push({ type: "paragraph", text: cleanInlineText(trimmed) });
  }

  flushList();
  return blocks;
}

function cleanInlineText(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\*(.+?)\*/g, "$1")
    .replace(/`(.+?)`/g, "$1")
    .replace(/\[(\d+)\]/g, "[$1]")
    .trim();
}

function formatInlineHtml(text: string): string {
  return escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/`(.+?)`/g, "<code>$1</code>")
    .replace(/\[(\d+)\]/g, '<sup class="citation">[$1]</sup>');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function blocksToHtml(blocks: DocBlock[]): string {
  const parts: string[] = [];

  for (const block of blocks) {
    if (block.type === "heading" && block.text) {
      const tag = block.level === 1 ? "h1" : block.level === 2 ? "h2" : "h3";
      parts.push(`<${tag}>${formatInlineHtml(block.text)}</${tag}>`);
      continue;
    }

    if (block.type === "list" && block.items?.length) {
      const tag = block.ordered ? "ol" : "ul";
      const items = block.items.map((item) => `<li>${formatInlineHtml(item)}</li>`).join("");
      parts.push(`<${tag}>${items}</${tag}>`);
      continue;
    }

    if (block.type === "paragraph" && block.text) {
      parts.push(`<p>${formatInlineHtml(block.text)}</p>`);
    }
  }

  return parts.join("\n");
}

interface DocSection {
  title: string;
  blocks: DocBlock[];
}

function groupBlocksIntoSections(blocks: DocBlock[]) {
  const intro: DocBlock[] = [];
  const sections: DocSection[] = [];
  let current: DocSection | null = null;

  for (const block of blocks) {
    if (block.type === "heading" && block.level === 1) continue;

    if (block.type === "heading" && block.level === 2 && block.text) {
      if (current) sections.push(current);
      current = { title: block.text, blocks: [] };
      continue;
    }

    if (!current) {
      intro.push(block);
      continue;
    }

    current.blocks.push(block);
  }

  if (current) sections.push(current);

  if (sections.length === 0 && intro.length > 0) {
    sections.push({ title: "Overview", blocks: intro });
    return { intro: [], sections };
  }

  return { intro, sections };
}

function renderBlockHtml(block: DocBlock): string {
  if (block.type === "heading" && block.text && block.level === 3) {
    return `<h3 class="subsection-title">${formatInlineHtml(block.text)}</h3>`;
  }

  if (block.type === "paragraph" && block.text) {
    return `<p class="body-text">${formatInlineHtml(block.text)}</p>`;
  }

  if (block.type === "list" && block.items?.length) {
    const tag = block.ordered ? "ol" : "ul";
    const items = block.items
      .map((item) => `<li>${formatInlineHtml(item)}</li>`)
      .join("");
    return `<div class="list-card"><${tag} class="point-list">${items}</${tag}></div>`;
  }

  return "";
}

function buildCardSectionsHtml(blocks: DocBlock[]): string {
  const { intro, sections } = groupBlocksIntoSections(blocks);
  const introLead = intro.find((b) => b.type === "paragraph")?.text;
  const introRest = intro.filter((b) => !(b.type === "paragraph" && b.text === introLead));
  const introHtml = introRest.map(renderBlockHtml).join("\n");

  const sectionHtml = sections
    .map((section, index) => {
      const body = section.blocks.map(renderBlockHtml).join("\n");
      const num = String(index + 1).padStart(2, "0");
      return `<section class="section-card">
  <div class="section-head">
    <span class="section-index">${num}</span>
    <h2 class="section-title">${formatInlineHtml(section.title)}</h2>
  </div>
  <div class="section-body">${body || '<p class="body-text muted">No content in this section.</p>'}</div>
</section>`;
    })
    .join("\n");

  const lead = introLead
    ? `<p class="hero-lead">${formatInlineHtml(introLead)}</p>`
    : "";
  const introBlock = introHtml ? `<div class="intro-block">${introHtml}</div>` : "";

  return `${lead}${introBlock}<div class="section-flow">${sectionHtml}</div>`;
}

export function blocksToCardHtml(blocks: DocBlock[]): string {
  return buildCardSectionsHtml(blocks);
}

export function markdownToHtml(markdown: string): string {
  return blocksToHtml(parseMarkdownBlocks(markdown));
}

export function markdownToPlainText(markdown: string): string {
  return parseMarkdownBlocks(markdown)
    .map((block) => {
      if (block.type === "heading") return block.text || "";
      if (block.type === "paragraph") return block.text || "";
      if (block.type === "list") return block.items?.map((item) => `• ${item}`).join("\n") || "";
      return "";
    })
    .filter(Boolean)
    .join("\n\n");
}

export function normalizeMarkdownDocument(markdown: string): string {
  return parseMarkdownBlocks(markdown)
    .map((block) => {
      if (block.type === "heading" && block.text) {
        const prefix = "#".repeat(block.level || 1);
        return `${prefix} ${block.text}`;
      }
      if (block.type === "list" && block.items) {
        return block.items
          .map((item, index) =>
            block.ordered ? `${index + 1}. ${item}` : `- ${item}`
          )
          .join("\n");
      }
      if (block.type === "paragraph" && block.text) return block.text;
      return "";
    })
    .filter(Boolean)
    .join("\n\n");
}

const DOCUMENT_CSS = `
  :root {
    --ink: #0f172a;
    --ink-soft: #334155;
    --ink-muted: #64748b;
    --surface: #ffffff;
    --surface-muted: #f8fafc;
    --line: #e2e8f0;
    --accent: #4f46e5;
    --accent-soft: #eef2ff;
    --accent-line: #c7d2fe;
    --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.04);
    --shadow-md: 0 10px 30px rgba(79, 70, 229, 0.08);
    --radius-lg: 18px;
    --radius-md: 12px;
  }

  * { box-sizing: border-box; }

  body {
    margin: 0;
    padding: 40px 20px 64px;
    font-family: "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
    color: var(--ink);
    background:
      radial-gradient(circle at top left, rgba(79, 70, 229, 0.08), transparent 28%),
      linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%);
    line-height: 1.75;
  }

  .document {
    max-width: 860px;
    margin: 0 auto;
  }

  .hero-card {
    background: var(--surface);
    border: 1px solid var(--line);
    border-radius: var(--radius-lg);
    padding: 32px 32px 28px;
    box-shadow: var(--shadow-md);
    margin-bottom: 28px;
    position: relative;
    overflow: hidden;
  }

  .hero-card::before {
    content: "";
    position: absolute;
    inset: 0 auto auto 0;
    width: 100%;
    height: 4px;
    background: linear-gradient(90deg, #6366f1, #818cf8, #a5b4fc);
  }

  .hero-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 6px 12px;
    border-radius: 999px;
    background: var(--accent-soft);
    color: var(--accent);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    margin-bottom: 18px;
  }

  .hero-title {
    margin: 0 0 14px;
    font-size: clamp(28px, 4vw, 38px);
    line-height: 1.15;
    letter-spacing: -0.02em;
    color: #1e1b4b;
  }

  .hero-lead {
    margin: 0 0 18px;
    font-size: 17px;
    line-height: 1.8;
    color: var(--ink-soft);
    max-width: 72ch;
  }

  .hero-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 8px;
  }

  .meta-chip {
    display: inline-flex;
    align-items: center;
    padding: 6px 12px;
    border-radius: 999px;
    background: var(--surface-muted);
    border: 1px solid var(--line);
    color: var(--ink-muted);
    font-size: 12px;
  }

  .intro-block {
    background: rgba(255, 255, 255, 0.72);
    border: 1px solid var(--line);
    border-radius: var(--radius-md);
    padding: 18px 20px;
    margin-bottom: 22px;
    backdrop-filter: blur(8px);
  }

  .section-flow {
    display: grid;
    gap: 18px;
  }

  .section-card {
    background: var(--surface);
    border: 1px solid var(--line);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-sm);
    overflow: hidden;
  }

  .section-head {
    display: flex;
    align-items: flex-start;
    gap: 14px;
    padding: 22px 24px 16px;
    border-bottom: 1px solid #f1f5f9;
    background: linear-gradient(180deg, #ffffff 0%, #fafbff 100%);
  }

  .section-index {
    flex: 0 0 auto;
    width: 42px;
    height: 42px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 12px;
    background: var(--accent-soft);
    color: var(--accent);
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.06em;
  }

  .section-title {
    margin: 4px 0 0;
    font-size: 22px;
    line-height: 1.3;
    color: #312e81;
    letter-spacing: -0.01em;
  }

  .section-body {
    padding: 18px 24px 24px;
  }

  .subsection-title {
    margin: 18px 0 10px;
    font-size: 16px;
    line-height: 1.4;
    color: var(--ink-soft);
    font-weight: 600;
  }

  .body-text {
    margin: 0 0 14px;
    font-size: 15px;
    color: var(--ink-soft);
  }

  .body-text:last-child { margin-bottom: 0; }
  .body-text.muted { color: var(--ink-muted); font-style: italic; }

  .list-card {
    margin: 8px 0 14px;
    padding: 14px 16px;
    border-radius: var(--radius-md);
    background: var(--surface-muted);
    border: 1px solid #edf2f7;
  }

  .point-list {
    margin: 0;
    padding-left: 18px;
  }

  .point-list li {
    margin-bottom: 8px;
    font-size: 15px;
    color: var(--ink-soft);
  }

  .point-list li:last-child { margin-bottom: 0; }

  sup.citation {
    color: var(--accent);
    font-size: 11px;
    font-weight: 700;
    vertical-align: super;
  }

  .references-card {
    margin-top: 28px;
    background: var(--surface);
    border: 1px solid var(--line);
    border-radius: var(--radius-lg);
    padding: 24px;
    box-shadow: var(--shadow-sm);
  }

  .references-title {
    margin: 0 0 16px;
    font-size: 18px;
    color: #312e81;
  }

  .reference-grid {
    display: grid;
    gap: 12px;
  }

  .reference-item {
    padding: 14px 16px;
    border-radius: var(--radius-md);
    background: var(--surface-muted);
    border: 1px solid #edf2f7;
    font-size: 13px;
    color: var(--ink-soft);
    line-height: 1.6;
  }

  .reference-item strong {
    color: var(--accent);
    margin-right: 8px;
  }

  @media print {
    body { background: #fff; padding: 0; }
    .hero-card, .section-card, .references-card {
      box-shadow: none;
      break-inside: avoid;
    }
  }
`;

export function buildStandaloneHtml(
  title: string,
  blocks: DocBlock[],
  citations: Citation[] = []
): string {
  const sectionCount = groupBlocksIntoSections(blocks).sections.length;
  const bodyHtml = buildCardSectionsHtml(blocks);

  const references =
    citations.length > 0
      ? `<section class="references-card">
  <h2 class="references-title">References</h2>
  <div class="reference-grid">${citations
    .map(
      (cite, index) =>
        `<article class="reference-item"><strong>[${index + 1}]</strong>${escapeHtml(cite.sourceTitle)} — ${escapeHtml(cite.text.slice(0, 160))}${cite.text.length > 160 ? "..." : ""}</article>`
    )
    .join("")}</div>
</section>`
      : "";

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <style>${DOCUMENT_CSS}</style>
</head>
<body>
  <article class="document">
    <header class="hero-card">
      <div class="hero-badge">Synthe · Structured Output</div>
      <h1 class="hero-title">${escapeHtml(title)}</h1>
      <div class="hero-meta">
        <span class="meta-chip">Generated by Synthe</span>
        ${sectionCount > 0 ? `<span class="meta-chip">${sectionCount} sections</span>` : ""}
        ${citations.length > 0 ? `<span class="meta-chip">${citations.length} sources cited</span>` : ""}
      </div>
    </header>
    <div class="document-body">${bodyHtml}</div>
    ${references}
  </article>
</body>
</html>`;
}

export function blocksToMarkdown(blocks: DocBlock[]): string {
  return blocks
    .map((block) => {
      if (block.type === "heading" && block.text) {
        return `${"#".repeat(block.level || 1)} ${block.text}`;
      }
      if (block.type === "list" && block.items) {
        return block.items
          .map((item, index) => (block.ordered ? `${index + 1}. ${item}` : `- ${item}`))
          .join("\n");
      }
      if (block.type === "paragraph" && block.text) return block.text;
      return "";
    })
    .filter(Boolean)
    .join("\n\n");
}

export function parseHtmlBlocks(html: string): DocBlock[] {
  if (typeof window !== "undefined") {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const sectionCards = doc.querySelectorAll("section.section-card");
    if (sectionCards.length > 0) {
      const blocks: DocBlock[] = [];
      for (const section of Array.from(sectionCards)) {
        const title = section.querySelector(".section-title")?.textContent?.trim();
        if (title) blocks.push({ type: "heading", level: 2, text: title });
        blocks.push(...parseHtmlBlockNodes(section.querySelector(".section-body")?.children ?? []));
      }
      return blocks.length ? blocks : parseMarkdownBlocks(html);
    }

    const blocks = parseHtmlBlockNodes(doc.body.children);
    return blocks.length ? blocks : parseMarkdownBlocks(html);
  }

  return parseHtmlBlocksServer(html);
}

function parseHtmlBlockNodes(nodes: HTMLCollection | Element[]): DocBlock[] {
  const blocks: DocBlock[] = [];

  for (const node of Array.from(nodes)) {
    const tag = node.tagName.toLowerCase();
    const text = node.textContent?.trim() || "";
    if (!text) continue;

    if (tag === "h1") blocks.push({ type: "heading", level: 1, text });
    else if (tag === "h2") blocks.push({ type: "heading", level: 2, text });
    else if (tag === "h3") blocks.push({ type: "heading", level: 3, text });
    else if (tag === "p") blocks.push({ type: "paragraph", text });
    else if (tag === "ul" || tag === "ol") {
      const items = Array.from(node.querySelectorAll(":scope > li"))
        .map((li) => li.textContent?.trim() || "")
        .filter(Boolean);
      if (items.length) blocks.push({ type: "list", items, ordered: tag === "ol" });
    } else if (tag === "div" && node.classList.contains("list-card")) {
      const list = node.querySelector("ul, ol");
      if (list) {
        const items = Array.from(list.querySelectorAll(":scope > li"))
          .map((li) => li.textContent?.trim() || "")
          .filter(Boolean);
        if (items.length) {
          blocks.push({ type: "list", items, ordered: list.tagName.toLowerCase() === "ol" });
        }
      }
    }
  }

  return blocks;
}

function parseHtmlBlocksServer(html: string): DocBlock[] {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const cheerio = require("cheerio") as typeof import("cheerio");
  const $ = cheerio.load(html);
  const blocks: DocBlock[] = [];

  const sectionCards = $("section.section-card");
  if (sectionCards.length > 0) {
    sectionCards.each((_, section) => {
      const title = $(section).find(".section-title").first().text().trim();
      if (title) blocks.push({ type: "heading", level: 2, text: title });
      $(section)
        .find(".section-body")
        .children()
        .each((__, element) => {
          blocks.push(...parseCheerioElement($, element));
        });
    });
    return blocks.length ? blocks : parseMarkdownBlocks(html);
  }

  $.root()
    .children()
    .each((_, element) => {
      blocks.push(...parseCheerioElement($, element));
    });

  return blocks.length ? blocks : parseMarkdownBlocks(html);
}

function parseCheerioElement(
  $: ReturnType<typeof import("cheerio").load>,
  element: unknown
): DocBlock[] {
  const blocks: DocBlock[] = [];
  const node = $(element as never);
  const tag = node.prop("tagName")?.toLowerCase();
  const text = node.text().trim();
  if (!text) return blocks;

  if (tag === "h1") blocks.push({ type: "heading", level: 1, text });
  else if (tag === "h2") blocks.push({ type: "heading", level: 2, text });
  else if (tag === "h3") blocks.push({ type: "heading", level: 3, text });
  else if (tag === "p") blocks.push({ type: "paragraph", text });
  else if (tag === "ul" || tag === "ol") {
    const items = node
      .children("li")
      .map((__, li) => $(li).text().trim())
      .get()
      .filter(Boolean);
    if (items.length) blocks.push({ type: "list", items, ordered: tag === "ol" });
  } else if (tag === "div" && node.hasClass("list-card")) {
    const list = node.find("ul, ol").first();
    const listTag = list.prop("tagName")?.toLowerCase();
    const items = list
      .children("li")
      .map((__, li) => $(li).text().trim())
      .get()
      .filter(Boolean);
    if (items.length) blocks.push({ type: "list", items, ordered: listTag === "ol" });
  }

  return blocks;
}

export function htmlToMarkdown(html: string): string {
  return blocksToMarkdown(parseHtmlBlocks(html));
}

export function formatDocumentFromMarkdown(
  markdown: string,
  title: string,
  citations: Citation[] = []
) {
  const content = normalizeMarkdownDocument(markdown);
  const blocks = parseMarkdownBlocks(content);
  const htmlContent = blocksToHtml(blocks);
  return {
    title,
    content,
    htmlContent,
    exportHtml: buildStandaloneHtml(title, blocks, citations),
  };
}
