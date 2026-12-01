/** Runs the chat model on Cloudflare Workers AI. */

/** On Workers AI's free plan, and one of the models that supports JSON Mode. */
const MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
/** A one-to-three-sentence reply plus six short suggestions, as JSON; this caps the cost of any one answer. */
const MAX_TOKENS = 600;
const LLM_TIMEOUT_MS = 30_000;
/** Workers AI's error code for "today's free allowance is used up" (it resets at 00:00 UTC). */
const DAILY_LIMIT_CODE = 3036;

export type LlmMessage = { role: "system" | "user" | "assistant"; content: string };

type RunResponse = {
  success?: boolean;
  result?: { response?: unknown } | null;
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

/** The model's JSON answer: usually already parsed, sometimes a string. Not guaranteed to match `schema`. */
export async function runModel(messages: LlmMessage[], schema: object): Promise<unknown> {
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
      response_format: { type: "json_schema", json_schema: schema },
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(LLM_TIMEOUT_MS),
  });

  const body = (await response.json().catch(() => null)) as RunResponse | null;
  if (!response.ok || !body?.success) {
    const errors = body?.errors ?? [];
    throw new LlmError(
      errors.map((e) => `${e.code}: ${e.message}`).join("; ") || `HTTP ${response.status}`,
      response.status,
      errors.some((e) => e.code === DAILY_LIMIT_CODE),
    );
  }
  return body.result?.response;
}
