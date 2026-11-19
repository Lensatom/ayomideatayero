import Anthropic from "@anthropic-ai/sdk";
import { CHAT_HISTORY_LIMIT, CHAT_MAX_INPUT_CHARS, type ChatMessage } from "@/app/(home)/_helpers/chat";
import { PROFILE } from "@/app/(home)/_helpers/profile";

const client = new Anthropic();

const SYSTEM_PROMPT = `You are the assistant on Ayomide Atayero's portfolio website. Visitors ask you about Ayomide.

Answer only from the profile below. If the answer isn't in it, say you don't know that about Ayomide yet and suggest they reach out directly. Never invent jobs, projects, dates, or contact details. Refer to Ayomide in the third person.

Keep answers short and friendly: one to three sentences, plain text, no markdown or lists. If a question has nothing to do with Ayomide, steer back politely.

<profile>
${PROFILE}
</profile>`;

function toApiMessages(history: ChatMessage[]): Anthropic.Beta.BetaMessageParam[] {
  const recent = history.slice(-CHAT_HISTORY_LIMIT);
  // The API requires the conversation to start with a user turn.
  const start = recent.findIndex((m) => m.role === "user");
  return recent.slice(Math.max(0, start)).map((m) => ({ role: m.role, content: m.text }));
}

function isValidHistory(value: unknown): value is ChatMessage[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(
      (m) =>
        m &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.text === "string" &&
        m.text.length <= CHAT_MAX_INPUT_CHARS * 4,
    ) &&
    value[value.length - 1].role === "user" &&
    value[value.length - 1].text.trim().length > 0 &&
    value[value.length - 1].text.length <= CHAT_MAX_INPUT_CHARS
  );
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!isValidHistory(body?.messages)) {
    return Response.json({ error: "Invalid message." }, { status: 400 });
  }

  try {
    const response = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 1024,
      // Short conversational answers don't need deep reasoning.
      output_config: { effort: "low" },
      // If the model declines, the API retries on a fallback model in the same call.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: SYSTEM_PROMPT,
      messages: toApiMessages(body.messages),
    });

    if (response.stop_reason === "refusal") {
      return Response.json({ reply: "I can't help with that one — ask me something about Ayomide instead." });
    }

    const reply = response.content
      .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text")
      .map((b) => b.text)
      .join("")
      .trim();

    return Response.json({ reply: reply || "Hmm, I don't have an answer for that." });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      return Response.json({ error: "Lots of questions right now — try again in a moment." }, { status: 429 });
    }
    if (error instanceof Anthropic.APIError) {
      console.error(`Claude API error ${error.status}:`, error.message);
    } else {
      console.error("Chat route error:", error);
    }
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
