import OpenAI from "openai";

export function getAiClient(): OpenAI | null {
  // Use SYNTHE_* prefix to avoid collision with system-wide MINIMAX_API_KEY
  const apiKey =
    process.env.SYNTHE_MINIMAX_API_KEY ||
    process.env.MINIMAX_API_KEY ||
    process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const isMinimaxKey = Boolean(
    process.env.SYNTHE_MINIMAX_API_KEY || process.env.MINIMAX_API_KEY
  );

  const baseURL =
    process.env.SYNTHE_MINIMAX_BASE_URL ||
    process.env.MINIMAX_BASE_URL ||
    process.env.OPENAI_BASE_URL ||
    (isMinimaxKey ? "https://api.minimax.io/v1" : undefined);

  return new OpenAI({ apiKey: apiKey.trim(), baseURL });
}

export function getModel(): string {
  return (
    process.env.SYNTHE_MINIMAX_MODEL ||
    process.env.MINIMAX_MODEL ||
    process.env.OPENAI_MODEL ||
    (process.env.SYNTHE_MINIMAX_API_KEY || process.env.MINIMAX_API_KEY
      ? "MiniMax-M2.5"
      : "gpt-4o-mini")
  );
}

export function isMinimax(): boolean {
  return Boolean(process.env.SYNTHE_MINIMAX_API_KEY || process.env.MINIMAX_API_KEY);
}
