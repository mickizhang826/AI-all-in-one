import { NextRequest, NextResponse } from "next/server";
import { rewriteText } from "@/lib/ai";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const { text, action, context } = await request.json();

    if (!text || !action) {
      return NextResponse.json({ error: "Text and action required" }, { status: 400 });
    }

    const result = await rewriteText(text, action, context);
    return NextResponse.json({ text: result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Rewrite failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
