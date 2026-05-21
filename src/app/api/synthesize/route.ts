import { NextRequest, NextResponse } from "next/server";
import { synthesizeDocument } from "@/lib/ai";
import type { OutputTemplate, Source } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sources, template, prompt, additionalInstructions } = body as {
      sources: Source[];
      template: OutputTemplate;
      prompt?: string;
      additionalInstructions?: string;
    };

    if (!sources?.length) {
      return NextResponse.json({ error: "At least one source is required" }, { status: 400 });
    }

    const result = await synthesizeDocument(
      sources,
      template,
      prompt || "",
      additionalInstructions
    );

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Synthesis failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
