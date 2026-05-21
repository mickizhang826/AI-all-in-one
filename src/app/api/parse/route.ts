import { NextRequest, NextResponse } from "next/server";
import { parseDocx, parsePdf, parseText, parseUrl } from "@/lib/parsers";
import { summarizeSource } from "@/lib/ai";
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

      const buffer = Buffer.from(await file.arrayBuffer());
      let parsed: { title: string; content: string };

      if (type === "pdf" || file.name.endsWith(".pdf")) {
        parsed = await parsePdf(buffer);
        parsed.title = file.name.replace(/\.pdf$/i, "") || parsed.title;
      } else if (type === "docx" || file.name.endsWith(".docx")) {
        parsed = await parseDocx(buffer);
        parsed.title = file.name.replace(/\.docx$/i, "") || parsed.title;
      } else {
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
