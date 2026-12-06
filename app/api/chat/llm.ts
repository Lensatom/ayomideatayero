/** Runs the chat model on Cloudflare Workers AI. */

/** On Workers AI's free plan. */
const MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
/** A one-to-three-sentence reply plus six short suggestions, as JSON; this caps the cost of any one answer. */
const MAX_TOKENS = 600;
const LLM_TIMEOUT_MS = 30_000;
/** Workers AI's error code for "today's free allowance is used up" (it resets at 00:00 UTC). */
const DAILY_LIMIT_CODE = 3036;

export type LlmMessage = { role: "system" | "user" | "assistant"; content: string };

type RunResponse = {
  errors?: { code?: number; message?: string }[];
};

export class LlmError extends Error {
  constructor(
    message: string,
    readonly status: number,
    /** The account's free allowance for today is used up. */
    readonly dailyLimitReached: boolean,
  ) {
    super(message);
    this.name = "LlmError";
  }
}

/**
 * Starts the model and streams its output, token by token. Resolves once the response has started, so errors from
 * Workers AI (rate limits, a bad token) are thrown here, before any text is sent on.
 * JSON Mode doesn't support streaming, so the JSON shape comes from the prompt alone and isn't guaranteed.
 */
export async function streamModel(messages: LlmMessage[]): Promise<AsyncGenerator<string>> {
  const { CLOUDFLARE_ACCOUNT_ID: account, CLOUDFLARE_AI_TOKEN: token } = process.env;
  if (!account || !token) {
    throw new Error("CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_AI_TOKEN must be set (see .env.example).");
  }

  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/${MODEL}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messages,
      max_tokens: MAX_TOKENS,
      // Low, so answers stay close to the passages.
      temperature: 0.2,
      stream: true,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(LLM_TIMEOUT_MS),
  });

  if (!response.ok || !response.body) {
    const body = (await response.json().catch(() => null)) as RunResponse | null;
    const errors = body?.errors ?? [];
    throw new LlmError(
      errors.map((e) => `${e.code}: ${e.message}`).join("; ") || `HTTP ${response.status}`,
      response.status,
      errors.some((e) => e.code === DAILY_LIMIT_CODE),
    );
  }
  return readTokens(response.body);
}

/** The `response` text of each server-sent event, until `[DONE]`. */
async function* readTokens(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) return;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trim();
        if (data === "[DONE]") return;
        try {
          const text = tokenText(JSON.parse(data));
          if (text) yield text;
        } catch {}
      }
    }
  } finally {
    reader.cancel().catch(() => {});
  }
}

type StreamEvent = { response?: unknown; choices?: { delta?: { content?: unknown } }[] };

/**
 * The text of one streamed event. `choices[].delta.content` comes first: `response` sometimes arrives already
 * JSON-parsed, so a token like " true" shows up there as the boolean true, without its leading space.
 */
function tokenText(event: StreamEvent): string {
  const content = event.choices?.[0]?.delta?.content;
  if (typeof content === "string") return content;
  const response = event.response;
  if (typeof response === "string") return response;
  if (typeof response === "number" || typeof response === "boolean") return String(response);
  return "";
}
