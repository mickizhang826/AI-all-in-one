export type SourceType = "url" | "pdf" | "docx" | "txt" | "excel" | "ppt" | "prompt" | "notes";

export type OutputTemplate =
  | "summary"
  | "study-notes"
  | "blog-draft"
  | "work-summary";

export type SourceStatus = "pending" | "parsing" | "ready" | "error";

export interface Source {
  id: string;
  type: SourceType;
  title: string;
  content: string;
  tokenEstimate: number;
  status: SourceStatus;
  summary?: string;
  keyPoints?: string[];
  metadata?: Record<string, string>;
  error?: string;
}

export interface Citation {
  id: string;
  sourceId: string;
  chunkId: string;
  text: string;
  sourceTitle: string;
}

export interface Document {
  id: string;
  title: string;
  content: string;
  htmlContent: string;
  template: OutputTemplate;
  citations: Citation[];
  sourceIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Session {
  id: string;
  prompt: string;
  sources: Source[];
  additionalInstructions: string;
  template: OutputTemplate;
  documentId?: string;
  createdAt: string;
}

export interface SynthesisRequest {
  prompt: string;
  sources: Source[];
  template: OutputTemplate;
  additionalInstructions?: string;
}

export interface SynthesisResponse {
  title: string;
  content: string;
  htmlContent: string;
  citations: Citation[];
}

export interface RewriteRequest {
  text: string;
  action: "rewrite" | "shorter" | "longer" | "formal" | "simplify" | "continue";
  context?: string;
}
