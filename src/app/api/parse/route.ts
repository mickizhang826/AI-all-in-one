import { NextRequest, NextResponse } from "next/server";
import {
  parseDocx,
  parseExcel,
  parsePdf,
  parsePpt,
  parseText,
  parseUrl,
} from "@/lib/parsers";
import { summarizeSource } from "@/lib/ai";
import { MAX_UPLOAD_FILE_SIZE, MAX_UPLOAD_FILE_SIZE_LABEL } from "@/lib/constants";
import { getSourceTypeFromFilename } from "@/lib/upload";
import { estimateTokens } from "@/lib/utils";
import type { SourceType } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file") as File | null;
      const type = formData.get("type") as SourceType;

      if (!file) {
        return NextResponse.json({ error: "No file provided" }, { status: 400 });
      }

      if (file.size > MAX_UPLOAD_FILE_SIZE) {
        return NextResponse.json(
          { error: `File exceeds ${MAX_UPLOAD_FILE_SIZE_LABEL} size limit` },
          { status: 400 }
        );
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      const fileType = type || getSourceTypeFromFilename(file.name);

      if (!fileType) {
        return NextResponse.json({ error: "Unsupported file format" }, { status: 400 });
      }

      let parsed: { title: string; content: string };

      switch (fileType) {
        case "pdf":
          parsed = await parsePdf(buffer);
          parsed.title = file.name.replace(/\.pdf$/i, "") || parsed.title;
          break;
        case "docx":
          parsed = await parseDocx(buffer);
          parsed.title = file.name.replace(/\.docx$/i, "") || parsed.title;
          break;
        case "excel":
          parsed = await parseExcel(buffer, file.name);
          break;
        case "ppt":
          parsed = await parsePpt(buffer, file.name);
          break;
        default:
          parsed = parseText(buffer.toString("utf-8"), file.name.replace(/\.txt$/i, ""));
      }

      return NextResponse.json({
        ...parsed,
        tokenEstimate: estimateTokens(parsed.content),
      });
    }

    const body = await request.json();
    const { type, content, url, title } = body as {
      type: SourceType;
      content?: string;
      url?: string;
      title?: string;
    };

    let parsed: { title: string; content: string };

    if (type === "url" && url) {
      parsed = await parseUrl(url);
    } else if (content) {
      parsed = parseText(content, title || "Notes");
    } else {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const summaryData = await summarizeSource({
      id: "temp",
      type,
      title: parsed.title,
      content: parsed.content,
      tokenEstimate: estimateTokens(parsed.content),
      status: "ready",
    });

    return NextResponse.json({
      ...parsed,
      tokenEstimate: estimateTokens(parsed.content),
      ...summaryData,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Parse failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
