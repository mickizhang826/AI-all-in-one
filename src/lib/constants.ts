import type { OutputTemplate } from "./types";

export const APP_NAME = "Synthe";

export const OUTPUT_TEMPLATES: {
  id: OutputTemplate;
  label: string;
  description: string;
}[] = [
  {
    id: "summary",
    label: "AI Summary",
    description: "Concise overview synthesizing all sources",
  },
  {
    id: "study-notes",
    label: "Study Notes",
    description: "Structured notes with key concepts and takeaways",
  },
  {
    id: "blog-draft",
    label: "Blog Draft",
    description: "Article-style draft ready for editing",
  },
  {
    id: "work-summary",
    label: "Work Summary",
    description: "Professional summary for work contexts",
  },
];

export const PROCESSING_STEPS = [
  "Parsing sources...",
  "Summarizing sources...",
  "Synthesizing information...",
  "Generating document...",
];

export const ACCEPTED_FILE_TYPES = {
  "application/pdf": [".pdf"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [
    ".docx",
  ],
  "text/plain": [".txt"],
};
