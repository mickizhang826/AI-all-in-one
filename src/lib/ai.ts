import OpenAI from "openai";
import type { Citation, OutputTemplate, Source } from "./types";
import { getAiClient, getModel, isMinimax } from "./ai-client";

const TEMPLATE_PROMPTS: Record<OutputTemplate, string> = {
  summary:
    "Create a concise AI summary that synthesizes all sources into a coherent overview with key insights.",
  "study-notes":
    "Create structured study notes with sections for key concepts, definitions, examples, and takeaways.",
  "blog-draft":
    "Write an engaging blog article draft with an introduction, body sections, and conclusion.",
  "work-summary":
    "Create a professional work summary suitable for reports, meetings, or stakeholder updates.",
};

function buildMockSynthesis(
  sources: Source[],
  template: OutputTemplate,
  additionalInstructions?: string
): { title: string; content: string; htmlContent: string; citations: Citation[] } {
  const citations: Citation[] = sources.map((source, index) => ({
    id: `cite-${index + 1}`,
    sourceId: source.id,
    chunkId: `chunk-${source.id}`,
    text: source.content.slice(0, 200) + (source.content.length > 200 ? "..." : ""),
    sourceTitle: source.title,
  }));

  const templateLabel = {
    summary: "Synthesis Summary",
    "study-notes": "Study Notes",
    "blog-draft": "Blog Draft",
    "work-summary": "Work Summary",
  }[template];

  const paragraphs = sources.map((source, index) => {
    const summary =
      source.summary ||
      source.content.slice(0, 300) + (source.content.length > 300 ? "..." : "");
    return `${summary} [${index + 1}]`;
  });

  const intro = `This ${templateLabel.toLowerCase()} synthesizes ${sources.length} source${sources.length > 1 ? "s" : ""} into a unified document.${additionalInstructions ? ` Focus: ${additionalInstructions}` : ""}`;

  const content = `# ${templateLabel}\n\n${intro}\n\n## Key Insights\n\n${paragraphs.join("\n\n")}\n\n## Cross-Source Analysis\n\nBy combining multiple perspectives, we identify common themes and complementary insights across all provided materials. Each claim is grounded in the original sources with inline citations.`;

  const htmlContent = content
    .split("\n\n")
    .map((block) => {
      if (block.startsWith("# ")) return `<h1>${block.slice(2)}</h1>`;
      if (block.startsWith("## ")) return `<h2>${block.slice(3)}</h2>`;
      return `<p>${block.replace(/\[(\d+)\]/g, '<sup class="citation-ref" data-cite="$1">[$1]</sup>')}</p>`;
    })
    .join("");

  return { title: templateLabel, content, htmlContent, citations };
}

function stripThinkingTags(text: string): string {
  return text
    .replace(/<think>[\s\S]*?<\/redacted_thinking>/gi, "")
    .replace(/[\s\S]*?<\/think>/gi, "")
    .trim();
}

async function chatCompletion(
  messages: OpenAI.Chat.ChatCompletionMessageParam[],
  options?: { json?: boolean; temperature?: number }
) {
  const client = getAiClient();
  if (!client) throw new Error("AI client not configured");

  const defaultTemp = isMinimax() ? 1 : 0.7;

  const response = await client.chat.completions.create({
    model: getModel(),
    messages,
    temperature: options?.temperature ?? defaultTemp,
    ...(options?.json ? { response_format: { type: "json_object" as const } } : {}),
    ...(isMinimax() ? { extra_body: { reasoning_split: true } } : {}),
  });

  const raw = response.choices[0]?.message?.content || "";
  return stripThinkingTags(raw);
}

export async function synthesizeDocument(
  sources: Source[],
  template: OutputTemplate,
  prompt: string,
  additionalInstructions?: string
) {
  if (!getAiClient()) {
    return buildMockSynthesis(sources, template, additionalInstructions);
  }

  const sourceContext = sources
    .map(
      (s, i) =>
        `[Source ${i + 1}] (${s.type}: ${s.title})\n${s.content.slice(0, 8000)}`
    )
    .join("\n\n---\n\n");

  const systemPrompt = `You are an expert knowledge synthesizer. ${TEMPLATE_PROMPTS[template]}
  
Rules:
- Synthesize across ALL sources, don't just summarize each separately
- Include inline citation markers like [1], [2] referencing source numbers
- Identify connections, contrasts, and unified themes
- Output in Markdown format
- Be factual and grounded in the sources`;

  const userPrompt = `${prompt ? `User prompt: ${prompt}\n\n` : ""}${additionalInstructions ? `Additional instructions: ${additionalInstructions}\n\n` : ""}Sources:\n${sourceContext}`;

  const content = await chatCompletion(
    [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    { temperature: isMinimax() ? 1 : 0.7 }
  );

  const title = content.match(/^#\s+(.+)/m)?.[1] || "Synthesized Document";

  const citations: Citation[] = sources.map((source, index) => ({
    id: `cite-${index + 1}`,
    sourceId: source.id,
    chunkId: `chunk-${source.id}`,
    text: source.content.slice(0, 300),
    sourceTitle: source.title,
  }));

  const htmlContent = markdownToHtml(content);

  return { title, content, htmlContent, citations };
}

export async function summarizeSource(source: Source) {
  if (!getAiClient()) {
    return {
      summary: source.content.slice(0, 200),
      keyPoints: ["Key point extracted from source"],
      topics: ["General"],
      keywords: ["source"],
    };
  }

  try {
    const content = await chatCompletion(
      [
        {
          role: "system",
          content:
            'Summarize the source. Return ONLY valid JSON with keys: summary (string), keyPoints (string[]), topics (string[]), keywords (string[])',
        },
        { role: "user", content: source.content.slice(0, 12000) },
      ],
      { json: true, temperature: isMinimax() ? 1 : 0.3 }
    );
    return JSON.parse(content);
  } catch {
    const content = await chatCompletion(
      [
        {
          role: "system",
          content: "Summarize the source in 2-3 sentences.",
        },
        { role: "user", content: source.content.slice(0, 12000) },
      ],
      { temperature: isMinimax() ? 1 : 0.3 }
    );
    return { summary: content.slice(0, 300), keyPoints: [], topics: [], keywords: [] };
  }
}

export async function rewriteText(
  text: string,
  action: string,
  context?: string
) {
  const actionPrompts: Record<string, string> = {
    rewrite: "Rewrite this text while preserving meaning",
    shorter: "Make this text shorter and more concise",
    longer: "Expand this text with more detail",
    formal: "Make this text more formal and professional",
    simplify: "Simplify this text for easier understanding",
    continue: "Continue writing from where this text ends",
  };

  if (!getAiClient()) {
    return `[${action}] ${text}`;
  }

  const result = await chatCompletion(
    [
      {
        role: "system",
        content: `${actionPrompts[action] || actionPrompts.rewrite}. Return only the rewritten text.${context ? ` Context: ${context.slice(0, 2000)}` : ""}`,
      },
      { role: "user", content: text },
    ],
    { temperature: isMinimax() ? 1 : 0.7 }
  );

  return result || text;
}

function markdownToHtml(markdown: string): string {
  return markdown
    .split("\n\n")
    .map((block) => {
      if (block.startsWith("### "))
        return `<h3>${inlineFormat(block.slice(4))}</h3>`;
      if (block.startsWith("## "))
        return `<h2>${inlineFormat(block.slice(3))}</h2>`;
      if (block.startsWith("# "))
        return `<h1>${inlineFormat(block.slice(2))}</h1>`;
      if (block.startsWith("- "))
        return `<ul>${block.split("\n").map((li) => `<li>${inlineFormat(li.slice(2))}</li>`).join("")}</ul>`;
      return `<p>${inlineFormat(block)}</p>`;
    })
    .join("");
}

function inlineFormat(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/\[(\d+)\]/g, '<sup class="citation-ref" data-cite="$1">[$1]</sup>');
}
