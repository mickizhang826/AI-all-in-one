import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { getAiClient, getModel, isMinimax } from "@/lib/ai-client";

export const runtime = "nodejs";

export async function GET() {
  const key = (
    process.env.SYNTHE_MINIMAX_API_KEY ||
    process.env.MINIMAX_API_KEY ||
    process.env.OPENAI_API_KEY ||
    ""
  ).trim();

  if (!key) {
    return NextResponse.json({ ok: false, error: "No API key configured" });
  }

  try {
    const client = getAiClient();
    const response = await client!.chat.completions.create({
      model: getModel(),
      messages: [{ role: "user", content: "Reply with exactly: OK" }],
      temperature: isMinimax() ? 1 : 0.7,
      ...(isMinimax() ? { extra_body: { reasoning_split: true } } : {}),
    });

    const content = (response.choices[0]?.message?.content || "")
      .replace(/<think>[\s\S]*?<\/redacted_thinking>/gi, "")
      .trim();

    return NextResponse.json({
      ok: true,
      provider: isMinimax() ? "minimax" : "openai",
      model: getModel(),
      keyHash: createHash("sha256").update(key).digest("hex").slice(0, 12),
      content,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
