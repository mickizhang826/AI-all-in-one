import type { SourceType } from "./types";
import { MAX_UPLOAD_FILE_SIZE } from "./constants";

const EXTENSION_TYPE_MAP: Record<string, SourceType> = {
  pdf: "pdf",
  docx: "docx",
  txt: "txt",
  xlsx: "excel",
  xls: "excel",
  pptx: "ppt",
  ppt: "ppt",
};

export function getSourceTypeFromFilename(filename: string): SourceType | null {
  const ext = filename.split(".").pop()?.toLowerCase();
  if (!ext) return null;
  return EXTENSION_TYPE_MAP[ext] ?? null;
}

export function isFileWithinSizeLimit(size: number): boolean {
  return size <= MAX_UPLOAD_FILE_SIZE;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
