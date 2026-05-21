"use client";

import { Copy, Download, FileText, Loader2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Document as DocType } from "@/lib/types";
import { saveAs } from "file-saver";
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from "docx";

interface ExportMenuProps {
  document: DocType;
}

export function ExportMenu({ document }: ExportMenuProps) {
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(document.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleMarkdown = () => {
    const blob = new Blob([document.content], { type: "text/markdown" });
    saveAs(blob, `${document.title}.md`);
  };

  const handleDocx = async () => {
    setExporting("docx");
    try {
      const lines = document.content.split("\n");
      const paragraphs = lines.map((line) => {
        if (line.startsWith("# ")) {
          return new Paragraph({ text: line.slice(2), heading: HeadingLevel.HEADING_1 });
        }
        if (line.startsWith("## ")) {
          return new Paragraph({ text: line.slice(3), heading: HeadingLevel.HEADING_2 });
        }
        if (line.startsWith("### ")) {
          return new Paragraph({ text: line.slice(4), heading: HeadingLevel.HEADING_3 });
        }
        if (line.startsWith("- ")) {
          return new Paragraph({ text: line.slice(2), bullet: { level: 0 } });
        }
        return new Paragraph({ children: [new TextRun(line || " ")] });
      });

      const doc = new Document({
        sections: [{ properties: {}, children: paragraphs }],
      });

      const blob = await Packer.toBlob(doc);
      saveAs(blob, `${document.title}.docx`);
    } finally {
      setExporting(null);
    }
  };

  const handlePdf = async () => {
    setExporting("pdf");
    try {
      const html2pdf = (await import("html2pdf.js")).default;
      const element = window.document.createElement("div");
      element.innerHTML = document.htmlContent || document.content.replace(/\n/g, "<br>");
      element.style.padding = "40px";
      element.style.fontFamily = "Georgia, serif";
      element.style.lineHeight = "1.6";

      await html2pdf()
        .set({
          margin: 10,
          filename: `${document.title}.pdf`,
          html2canvas: { scale: 2 },
          jsPDF: { unit: "mm", format: "a4" },
        })
        .from(element)
        .save();
    } finally {
      setExporting(null);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Download className="h-4 w-4" />
          Export
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Export Document</DialogTitle>
        </DialogHeader>
        <div className="grid gap-2">
          <Button variant="outline" onClick={handleCopy} className="justify-start">
            <Copy className="h-4 w-4" />
            {copied ? "Copied!" : "Copy to Clipboard"}
          </Button>
          <Button variant="outline" onClick={handleMarkdown} className="justify-start">
            <FileText className="h-4 w-4" />
            Download Markdown
          </Button>
          <Button variant="outline" onClick={handleDocx} disabled={exporting === "docx"} className="justify-start">
            {exporting === "docx" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
            Download DOCX
          </Button>
          <Button variant="outline" onClick={handlePdf} disabled={exporting === "pdf"} className="justify-start">
            {exporting === "pdf" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
            Download PDF
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
