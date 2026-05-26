"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DocumentEditor } from "@/components/document/document-editor";
import { ExportMenu } from "@/components/document/export-menu";
import { AiToolbar } from "@/components/document/ai-toolbar";
import { CitationPanel } from "@/components/document/citation-panel";
import { useAppStore } from "@/lib/store";
import { htmlToMarkdown } from "@/lib/document-format";
import { Badge } from "@/components/ui/badge";
import { OUTPUT_TEMPLATES } from "@/lib/constants";

export default function DocumentPage() {
  const params = useParams();
  const router = useRouter();
  const docId = params.id as string;

  const document = useAppStore((s) => s.documents.find((d) => d.id === docId));
  const updateDocument = useAppStore((s) => s.updateDocument);
  const currentSession = useAppStore((s) => s.currentSession);

  const [selection, setSelection] = useState<{ text: string; rect: DOMRect | null }>({ text: "", rect: null });
  const [aiLoading, setAiLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  if (!document) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-8">
        <FileText className="h-12 w-12 text-slate-300 mb-4" />
        <p className="text-slate-600 mb-4">Document not found</p>
        <Link href="/dashboard">
          <Button>Back to Dashboard</Button>
        </Link>
      </div>
    );
  }

  const template = OUTPUT_TEMPLATES.find((t) => t.id === document.template);
  const sources = currentSession?.sources.filter((s) => document.sourceIds.includes(s.id)) || [];

  const handleContentChange = (html: string) => {
    updateDocument(docId, {
      htmlContent: html,
      content: htmlToMarkdown(html),
    });
  };

  const handleAiAction = async (action: string) => {
    if (!selection.text) return;
    setAiLoading(true);
    try {
      const res = await fetch("/api/rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: selection.text, action, context: document.content }),
      });
      const data = await res.json();
      if (res.ok) {
        const newContent = document.content.replace(selection.text, data.text);
        updateDocument(docId, { content: newContent });
      }
    } finally {
      setAiLoading(false);
      setSelection({ text: "", rect: null });
    }
  };

  const toolbarPosition = selection.rect
    ? { top: selection.rect.top + window.scrollY, left: selection.rect.left }
    : null;

  return (
    <div className="flex flex-col h-full min-h-screen">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Button variant="ghost" size="icon" onClick={() => router.push("/dashboard")}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="min-w-0">
              <h1 className="font-semibold truncate">{document.title}</h1>
              <div className="flex items-center gap-2 mt-0.5">
                <Badge variant="secondary" className="text-[10px]">{template?.label}</Badge>
                <span className="text-xs text-slate-500">{sources.length} sources</span>
              </div>
            </div>
          </div>
          <ExportMenu document={document} />
        </div>
      </header>

      <div className="flex flex-1 flex-col lg:flex-row">
        {/* Desktop: Source panel */}
        <aside className="hidden lg:block lg:w-72 lg:border-r lg:border-slate-200 lg:p-4 lg:overflow-y-auto">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">Sources</h3>
          <div className="space-y-2 mb-6">
            {sources.map((source) => (
              <div key={source.id} className="rounded-lg border border-slate-100 p-3">
                <p className="text-sm font-medium truncate">{source.title}</p>
                <p className="text-xs text-slate-500 mt-1 capitalize">{source.type}</p>
                {source.summary && (
                  <p className="text-xs text-slate-600 mt-2 line-clamp-3">{source.summary}</p>
                )}
              </div>
            ))}
          </div>
          <CitationPanel citations={document.citations} />
        </aside>

        {/* Document editor */}
        <main className="flex-1 p-4 lg:p-6 overflow-y-auto">
          {/* Mobile/Tablet tabs */}
          <div className="lg:hidden mb-4">
            <Tabs defaultValue="document">
              <TabsList className="w-full">
                <TabsTrigger value="document" className="flex-1">Document</TabsTrigger>
                <TabsTrigger value="sources" className="flex-1">Sources ({sources.length})</TabsTrigger>
                <TabsTrigger value="citations" className="flex-1">Citations</TabsTrigger>
              </TabsList>
              <TabsContent value="sources">
                <div className="space-y-2 mt-2">
                  {sources.map((source) => (
                    <div key={source.id} className="rounded-lg border p-3">
                      <p className="text-sm font-medium">{source.title}</p>
                      <p className="text-xs text-slate-500 capitalize">{source.type}</p>
                    </div>
                  ))}
                </div>
              </TabsContent>
              <TabsContent value="citations">
                <CitationPanel citations={document.citations} />
              </TabsContent>
            </Tabs>
          </div>

          <DocumentEditor
            content={document.htmlContent || document.content}
            onChange={handleContentChange}
            onSelectionChange={(text, rect) => setSelection({ text, rect })}
          />
        </main>
      </div>

      <AiToolbar
        position={toolbarPosition}
        onAction={handleAiAction}
        isLoading={aiLoading}
      />
    </div>
  );
}
