"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { v4 as uuidv4 } from "uuid";
import {
  FileUp,
  Globe,
  Loader2,
  PenLine,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useAppStore } from "@/lib/store";
import { OUTPUT_TEMPLATES, PROCESSING_STEPS, UPLOAD_ACCEPT, UPLOAD_FORMATS_LABEL, MAX_UPLOAD_FILE_SIZE_LABEL } from "@/lib/constants";
import { getSourceTypeFromFilename, isFileWithinSizeLimit } from "@/lib/upload";
import { estimateTokens } from "@/lib/utils";
import type { OutputTemplate, Source, SourceType } from "@/lib/types";
import { cn } from "@/lib/utils";

const SOURCE_TYPE_LABELS: Record<SourceType, string> = {
  url: "URL",
  pdf: "PDF",
  docx: "DOCX",
  txt: "TXT",
  excel: "Excel",
  ppt: "PPT",
  prompt: "Prompt",
  notes: "Notes",
};

export default function NewSessionPage() {
  const router = useRouter();
  const addDocument = useAppStore((s) => s.addDocument);
  const setCurrentSession = useAppStore((s) => s.setCurrentSession);

  const [prompt, setPrompt] = useState("");
  const [sources, setSources] = useState<Source[]>([]);
  const [template, setTemplate] = useState<OutputTemplate>("summary");
  const [instructions, setInstructions] = useState("");
  const [urlInput, setUrlInput] = useState("");
  const [notesInput, setNotesInput] = useState("");
  const [showNotes, setShowNotes] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addSource = useCallback((source: Source) => {
    setSources((prev) => [...prev, source]);
  }, []);

  const removeSource = (id: string) => {
    setSources((prev) => prev.filter((s) => s.id !== id));
  };

  const handleAddUrl = async () => {
    if (!urlInput.trim()) return;
    setError("");
    const id = uuidv4();
    addSource({
      id,
      type: "url",
      title: urlInput,
      content: "",
      tokenEstimate: 0,
      status: "parsing",
    });

    try {
      const res = await fetch("/api/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "url", url: urlInput }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSources((prev) =>
        prev.map((s) =>
          s.id === id
            ? {
                ...s,
                title: data.title,
                content: data.content,
                tokenEstimate: data.tokenEstimate,
                summary: data.summary,
                status: "ready" as const,
              }
            : s
        )
      );
      setUrlInput("");
    } catch (e) {
      setSources((prev) =>
        prev.map((s) =>
          s.id === id
            ? { ...s, status: "error" as const, error: e instanceof Error ? e.message : "Failed" }
            : s
        )
      );
    }
  };

  const handleAddNotes = () => {
    if (!notesInput.trim()) return;
    addSource({
      id: uuidv4(),
      type: "notes",
      title: "User Notes",
      content: notesInput,
      tokenEstimate: estimateTokens(notesInput),
      status: "ready",
    });
    setNotesInput("");
    setShowNotes(false);
  };

  const handleFileUpload = async (files: FileList | null) => {
    if (!files?.length) return;
    setError("");

    for (const file of Array.from(files)) {
      const fileType = getSourceTypeFromFilename(file.name);
      if (!fileType) {
        setError(`Unsupported file format: ${file.name}`);
        continue;
      }

      if (!isFileWithinSizeLimit(file.size)) {
        setError(`"${file.name}" exceeds the ${MAX_UPLOAD_FILE_SIZE_LABEL} file size limit`);
        continue;
      }

      const id = uuidv4();
      const type = fileType;

      addSource({
        id,
        type,
        title: file.name,
        content: "",
        tokenEstimate: 0,
        status: "parsing",
      });

      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", type);

      try {
        const res = await fetch("/api/parse", { method: "POST", body: formData });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        setSources((prev) =>
          prev.map((s) =>
            s.id === id
              ? {
                  ...s,
                  title: data.title || file.name,
                  content: data.content,
                  tokenEstimate: data.tokenEstimate,
                  status: "ready" as const,
                }
              : s
          )
        );
      } catch (e) {
        setSources((prev) =>
          prev.map((s) =>
            s.id === id
              ? { ...s, status: "error" as const, error: e instanceof Error ? e.message : "Failed" }
              : s
          )
        );
      }
    }
  };

  const handleGenerate = async () => {
    const readySources = sources.filter((s) => s.status === "ready");
    if (readySources.length === 0 && !prompt.trim()) {
      setError("Add at least one source or enter a prompt");
      return;
    }

    setIsGenerating(true);
    setError("");
    setProcessingStep(0);

    const stepInterval = setInterval(() => {
      setProcessingStep((prev) => Math.min(prev + 1, PROCESSING_STEPS.length - 1));
    }, 1500);

    try {
      const allSources = [...readySources];
      if (prompt.trim()) {
        allSources.unshift({
          id: uuidv4(),
          type: "prompt",
          title: "User Prompt",
          content: prompt,
          tokenEstimate: estimateTokens(prompt),
          status: "ready",
        });
      }

      const res = await fetch("/api/synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sources: allSources,
          template,
          prompt,
          additionalInstructions: instructions,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      const docId = uuidv4();
      const now = new Date().toISOString();

      addDocument({
        id: docId,
        title: data.title,
        content: data.content,
        htmlContent: data.htmlContent,
        template,
        citations: data.citations,
        sourceIds: allSources.map((s) => s.id),
        createdAt: now,
        updatedAt: now,
      });

      setCurrentSession({
        id: uuidv4(),
        prompt,
        sources: allSources,
        additionalInstructions: instructions,
        template,
        documentId: docId,
        createdAt: now,
      });

      router.push(`/document/${docId}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Generation failed");
    } finally {
      clearInterval(stepInterval);
      setIsGenerating(false);
    }
  };

  if (isGenerating) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-8">
        <Loader2 className="h-12 w-12 animate-spin text-indigo-600 mb-6" />
        <h2 className="text-xl font-semibold text-slate-900 mb-2">Generating Document</h2>
        <p className="text-slate-600 mb-6">{PROCESSING_STEPS[processingStep]}</p>
        <Progress value={((processingStep + 1) / PROCESSING_STEPS.length) * 100} className="w-64" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl p-4 sm:p-6 lg:p-8 pb-28">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">New Session</h1>

      <section className="mb-8">
        <Label htmlFor="prompt" className="mb-2 block">Prompt (optional)</Label>
        <Textarea
          id="prompt"
          placeholder="What do you want to learn or create from these sources?"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="min-h-[80px]"
        />
      </section>

      <section className="mb-8">
        <h2 className="text-lg font-semibold mb-4">Sources</h2>
        <div className="grid gap-3 sm:grid-cols-3 mb-4">
          <Card
            className="cursor-pointer hover:border-indigo-300 transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            <CardContent className="flex flex-col items-center justify-center p-6 text-center">
              <FileUp className="h-8 w-8 text-indigo-600 mb-2" />
              <p className="text-sm font-medium">Upload Files</p>
              <p className="text-xs text-slate-500">{UPLOAD_FORMATS_LABEL}</p>
              <p className="text-xs text-slate-400 mt-1">Max {MAX_UPLOAD_FILE_SIZE_LABEL} per file</p>
            </CardContent>
          </Card>

          <Card className="hover:border-indigo-300 transition-colors">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Globe className="h-5 w-5 text-indigo-600" />
                <p className="text-sm font-medium">Add URL</p>
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="https://..."
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddUrl()}
                />
                <Button size="sm" onClick={handleAddUrl} disabled={!urlInput.trim()}>Add</Button>
              </div>
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer hover:border-indigo-300 transition-colors"
            onClick={() => setShowNotes(true)}
          >
            <CardContent className="flex flex-col items-center justify-center p-6 text-center">
              <PenLine className="h-8 w-8 text-indigo-600 mb-2" />
              <p className="text-sm font-medium">Add Notes</p>
              <p className="text-xs text-slate-500">Paste or type text</p>
            </CardContent>
          </Card>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept={UPLOAD_ACCEPT}
          multiple
          className="hidden"
          onChange={(e) => handleFileUpload(e.target.files)}
        />

        {showNotes && (
          <Card className="mb-4">
            <CardContent className="p-4">
              <div className="flex justify-between items-center mb-2">
                <Label>Add Notes</Label>
                <Button variant="ghost" size="icon" onClick={() => setShowNotes(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <Textarea
                placeholder="Paste or type your notes here..."
                value={notesInput}
                onChange={(e) => setNotesInput(e.target.value)}
                className="min-h-[120px] mb-3"
              />
              <Button size="sm" onClick={handleAddNotes} disabled={!notesInput.trim()}>Add Notes</Button>
            </CardContent>
          </Card>
        )}

        {sources.length > 0 && (
          <div className="space-y-2">
            {sources.map((source) => (
              <Card key={source.id}>
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <Badge variant={source.status === "ready" ? "success" : source.status === "error" ? "error" : "warning"}>
                      {SOURCE_TYPE_LABELS[source.type]}
                    </Badge>
                    <div className="min-w-0">
                      <p className="font-medium text-sm truncate">{source.title}</p>
                      <p className="text-xs text-slate-500">
                        {source.status === "parsing" && "Parsing..."}
                        {source.status === "ready" && `${source.tokenEstimate.toLocaleString()} tokens`}
                        {source.status === "error" && source.error}
                      </p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => removeSource(source.id)}>
                    <Trash2 className="h-4 w-4 text-slate-400" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="mb-8">
        <h2 className="text-lg font-semibold mb-4">Output Template</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {OUTPUT_TEMPLATES.map((t) => (
            <Card
              key={t.id}
              className={cn(
                "cursor-pointer transition-all",
                template === t.id ? "border-indigo-600 ring-1 ring-indigo-600" : "hover:border-slate-300"
              )}
              onClick={() => setTemplate(t.id)}
            >
              <CardHeader className="p-4">
                <CardTitle className="text-sm">{t.label}</CardTitle>
                <p className="text-xs text-slate-500">{t.description}</p>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <section className="mb-8">
        <Label htmlFor="instructions" className="mb-2 block">Additional Instructions (optional)</Label>
        <Input
          id="instructions"
          placeholder="e.g. Focus on investment perspective, use bullet points..."
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
        />
      </section>

      {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

      <div className="fixed bottom-20 left-0 right-0 border-t border-slate-200 bg-white p-4 lg:static lg:border-0 lg:bg-transparent lg:p-0">
        <Button
          size="lg"
          className="w-full lg:w-auto"
          onClick={handleGenerate}
          disabled={sources.filter((s) => s.status === "ready").length === 0 && !prompt.trim()}
        >
          <Sparkles className="h-4 w-4" />
          Generate Document
        </Button>
      </div>
    </div>
  );
}
