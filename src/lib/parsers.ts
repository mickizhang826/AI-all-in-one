import * as cheerio from "cheerio";
import mammoth from "mammoth";

export async function parseUrl(url: string): Promise<{ title: string; content: string }> {
  const response = await fetch(url, {
    headers: { "User-Agent": "Synthe/1.0 (Knowledge Workspace)" },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch URL: ${response.status}`);
  }

  const html = await response.text();
  const $ = cheerio.load(html);

  $("script, style, nav, footer, header, aside, iframe, noscript").remove();

  const title =
    $("meta[property='og:title']").attr("content") ||
    $("title").text().trim() ||
    url;

  const content =
    $("article").text().trim() ||
    $("main").text().trim() ||
    $("body").text().trim().replace(/\s+/g, " ");

  if (!content || content.length < 50) {
    throw new Error("Could not extract meaningful content from URL");
  }

  return { title, content: content.slice(0, 50000) };
}

export async function parseDocx(buffer: Buffer): Promise<{ title: string; content: string }> {
  const result = await mammoth.extractRawText({ buffer });
  const content = result.value.trim();

  if (!content) {
    throw new Error("Could not extract text from DOCX file");
  }

  return { title: "Uploaded Document", content: content.slice(0, 50000) };
}

export async function parsePdf(buffer: Buffer): Promise<{ title: string; content: string }> {
  const pdfParse = (await import("pdf-parse")).default;
  const data = await pdfParse(buffer);
  const content = data.text.trim();

  if (!content) {
    throw new Error("Could not extract text from PDF (may be scanned/image-based)");
  }

  return { title: data.info?.Title || "PDF Document", content: content.slice(0, 50000) };
}

export function parseText(text: string, title = "Text Input"): { title: string; content: string } {
  return { title, content: text.trim() };
}
