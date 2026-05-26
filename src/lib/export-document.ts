import {
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
} from "docx";
import { saveAs } from "file-saver";
import type { Document as DocType } from "./types";
import {
  blocksToMarkdown,
  buildStandaloneHtml,
  markdownToPlainText,
  parseHtmlBlocks,
  parseMarkdownBlocks,
  sanitizeAiOutput,
} from "./document-format";

function getDocumentBlocks(doc: DocType) {
  if (doc.htmlContent) return parseHtmlBlocks(doc.htmlContent);
  return parseMarkdownBlocks(doc.content);
}

function getExportBody(doc: DocType) {
  const blocks = getDocumentBlocks(doc);
  const markdown = blocksToMarkdown(blocks) || sanitizeAiOutput(doc.content);
  return { markdown, blocks };
}

export function exportCopyText(doc: DocType) {
  const { blocks } = getExportBody(doc);
  return blocksToMarkdown(blocks) || markdownToPlainText(doc.content);
}

export function exportMarkdown(doc: DocType) {
  const { markdown } = getExportBody(doc);
  const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
  saveAs(blob, `${doc.title}.md`);
}

export function exportHtml(doc: DocType) {
  const { blocks } = getExportBody(doc);
  const standalone = buildStandaloneHtml(doc.title, blocks, doc.citations);
  const blob = new Blob([standalone], { type: "text/html;charset=utf-8" });
  saveAs(blob, `${doc.title}.html`);
}

export async function exportDocx(doc: DocType) {
  const { blocks } = getExportBody(doc);
  const paragraphs: Paragraph[] = [];

  for (const block of blocks) {
    if (block.type === "heading" && block.text) {
      const level =
        block.level === 1
          ? HeadingLevel.HEADING_1
          : block.level === 2
            ? HeadingLevel.HEADING_2
            : HeadingLevel.HEADING_3;
      paragraphs.push(new Paragraph({ text: block.text, heading: level }));
      continue;
    }

    if (block.type === "list" && block.items) {
      for (const item of block.items) {
        paragraphs.push(
          new Paragraph({
            text: item,
            bullet: block.ordered ? undefined : { level: 0 },
            numbering: block.ordered ? { reference: "ordered-list", level: 0 } : undefined,
          })
        );
      }
      continue;
    }

    if (block.type === "paragraph" && block.text) {
      paragraphs.push(new Paragraph({ children: [new TextRun(block.text)] }));
    }
  }

  const file = new Document({
    numbering: {
      config: [
        {
          reference: "ordered-list",
          levels: [{ level: 0, format: "decimal", text: "%1.", alignment: "start" }],
        },
      ],
    },
    sections: [{ properties: {}, children: paragraphs }],
  });

  const blob = await Packer.toBlob(file);
  saveAs(blob, `${doc.title}.docx`);
}

export async function exportPdf(doc: DocType) {
  const { blocks } = getExportBody(doc);
  const html2pdf = (await import("html2pdf.js")).default;
  const wrapper = window.document.createElement("div");
  wrapper.innerHTML = buildStandaloneHtml(doc.title, blocks, doc.citations);
  wrapper.style.width = "860px";

  await html2pdf()
    .set({
      margin: 10,
      filename: `${doc.title}.pdf`,
      html2canvas: { scale: 2 },
      jsPDF: { unit: "mm", format: "a4" },
    })
    .from(wrapper)
    .save();
}
