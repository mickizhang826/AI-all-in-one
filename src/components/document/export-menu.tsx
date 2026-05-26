"use client";

import { Copy, Download, FileCode, FileText, Loader2 } from "lucide-react";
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
import {
  exportCopyText,
  exportDocx,
  exportHtml,
  exportMarkdown,
  exportPdf,
} from "@/lib/export-document";

interface ExportMenuProps {
  document: DocType;
}

const EXPORT_OPTIONS = [
  { id: "copy", label: "Copy to Clipboard", icon: Copy, group: "quick" },
  { id: "markdown", label: "Markdown (.md)", icon: FileText, group: "document" },
  { id: "html", label: "HTML (.html)", icon: FileCode, group: "document" },
  { id: "docx", label: "Word (.docx)", icon: FileText, group: "document" },
  { id: "pdf", label: "PDF (.pdf)", icon: FileText, group: "document" },
] as const;

export function ExportMenu({ document }: ExportMenuProps) {
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);

  const handleExport = async (id: (typeof EXPORT_OPTIONS)[number]["id"]) => {
    if (id === "copy") {
      await navigator.clipboard.writeText(exportCopyText(document));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      return;
    }

    setExporting(id);
    try {
      if (id === "markdown") exportMarkdown(document);
      else if (id === "html") exportHtml(document);
      else if (id === "docx") await exportDocx(document);
      else if (id === "pdf") await exportPdf(document);
    } finally {
      setExporting(null);
    }
  };

  const quickOptions = EXPORT_OPTIONS.filter((o) => o.group === "quick");
  const docOptions = EXPORT_OPTIONS.filter((o) => o.group === "document");

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Download className="h-4 w-4" />
          Export
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Export Document</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <section>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500 mb-2">Quick</p>
            <div className="grid gap-2">
              {quickOptions.map(({ id, label, icon: Icon }) => (
                <Button
                  key={id}
                  variant="outline"
                  onClick={() => handleExport(id)}
                  className="justify-start"
                >
                  <Icon className="h-4 w-4" />
                  {id === "copy" && copied ? "Copied!" : label}
                </Button>
              ))}
            </div>
          </section>

          <section>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500 mb-2">Documents</p>
            <div className="grid gap-2">
              {docOptions.map(({ id, label, icon: Icon }) => (
                <Button
                  key={id}
                  variant="outline"
                  onClick={() => handleExport(id)}
                  disabled={exporting === id}
                  className="justify-start"
                >
                  {exporting === id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Icon className="h-4 w-4" />
                  )}
                  {label}
                </Button>
              ))}
            </div>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
