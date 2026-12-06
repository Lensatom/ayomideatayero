import { CHAT_HISTORY_LIMIT, CHAT_MAX_INPUT_CHARS, type ChatMessage } from "@/app/(home)/_helpers/chat";
import { LlmError, streamModel, type LlmMessage } from "./llm";
import { ReplyExtractor } from "./replyStream";
import { searchProfile } from "./rag";
import { takeChatSlot, visitorKey } from "./rateLimit";

/** Sent, word for word, whenever a question isn't about Ayomide. */
const OFF_TOPIC_REPLY =
  "I'm Ayomide's AI, trained only to answer questions about Ayomide. Ask me about Ayomide's work, " +
  "projects, skills or experience.";

/** How many follow-up questions to offer after each answer. */
const SUGGESTION_COUNT = 6;
/** Longest suggestion kept; they're shown as small chips. */
const SUGGESTION_MAX_CHARS = 70;

/**
 * Pins down the JSON layout. JSON Mode can't be used while streaming, so this replaces it; on_topic comes first so
 * the server knows whether to show the reply before the reply arrives.
 */
const FORMAT_RULES = [
  "Output only one JSON object: no code fences and no text before or after it. Its keys, in this order:",
  "on_topic: true or false, always written out;",
  "reply: the reply text, or an empty string when on_topic is false;",
  `suggestions: an array of up to ${SUGGESTION_COUNT} questions.`,
  'The shape, for example: {"on_topic": true, "reply": "...", "suggestions": ["...?", "...?"]}',
].join("\n");

/** The instructions from CHAT_INSTRUCTIONS, plus the passages the RAG search found: the model's only facts. */
function buildSystemPrompt(context: string) {
  const instructions = process.env.CHAT_INSTRUCTIONS?.trim();
  if (!instructions) throw new Error("CHAT_INSTRUCTIONS is not set (see .env.example).");
  return `${instructions}\n\n${FORMAT_RULES}\n\n<about_me>\n${context || "(No matching passages were found.)"}\n</about_me>`;
}

function toApiMessages(history: ChatMessage[]): LlmMessage[] {
  const recent = history.slice(-CHAT_HISTORY_LIMIT);
  // Start the conversation on a user turn.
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

type ParsedReply = { on_topic: boolean; reply: string; suggestions: string[] };

/** Trimmed, de-duplicated, length-checked suggestions, at most SUGGESTION_COUNT. */
function cleanSuggestions(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of value) {
    if (typeof item !== "string") continue;
    const text = item.replace(/\s+/g, " ").trim();
    const key = text.toLowerCase();
    if (!text || text.length > SUGGESTION_MAX_CHARS || seen.has(key)) continue;
    seen.add(key);
    out.push(text);
    if (out.length === SUGGESTION_COUNT) break;
  }
  return out;
}

/** The structured reply, or null if the model's output couldn't be read. */
function parseReply(output: string): ParsedReply | null {
  try {
    // Tolerates code fences or stray words around the object.
    const json = output.slice(output.indexOf("{"), output.lastIndexOf("}") + 1);
    const value = JSON.parse(json) as Record<string, unknown> | null;
    if (value && typeof value.on_topic === "boolean" && typeof value.reply === "string") {
      return { on_topic: value.on_topic, reply: value.reply, suggestions: cleanSuggestions(value.suggestions) };
    }
  } catch {}
  return null;
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!isValidHistory(body?.messages)) {
    return Response.json({ error: "Invalid message." }, { status: 400 });
  }

  // Checked after validation, so malformed requests don't use up a visitor's questions.
  const slot = takeChatSlot(visitorKey(request));
  if (!slot.ok) {
    const minutes = Math.max(1, Math.ceil(slot.retryAfterSeconds / 60));
    return Response.json(
      {
        error: `You've asked a lot of questions! Please try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`,
      },
      { status: 429, headers: { "Retry-After": String(slot.retryAfterSeconds) } },
    );
  }

  let tokens: AsyncGenerator<string>;
  try {
    const question = body.messages[body.messages.length - 1].text.trim();
    const context = await searchProfile(question);
    tokens = await streamModel([
      { role: "system", content: buildSystemPrompt(context) },
      ...toApiMessages(body.messages),
    ]);
  } catch (error) {
    if (error instanceof LlmError) {
      console.error(`Workers AI error ${error.status}:`, error.message);
      if (error.dailyLimitReached) {
        return Response.json({ error: "I've answered all I can for today. Please come back tomorrow!" }, { status: 429 });
      }
      if (error.status === 429) {
        return Response.json({ error: "Lots of questions right now. Try again in a moment." }, { status: 429 });
      }
    } else {
      // Includes a failed RAG search or missing env vars (see .env.example).
      console.error("Chat route error:", error);
    }
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }

  return new Response(replyStream(tokens), {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" },
  });
}

/**
 * The answer as newline-delimited JSON: `{"delta": "..."}` lines while the reply is written, then one final
 * `{"reply": "...", "suggestions": [...]}` line whose reply replaces the streamed text (it's the checked version,
 * and the off-topic or error message when there is one).
 */
function replyStream(tokens: AsyncGenerator<string>): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  return new ReadableStream({
    async start(controller) {
      let open = true;
      const send = (event: object) => {
        if (!open) return;
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        } catch {
          // The visitor went away; stop writing.
          open = false;
        }
      };
      const extractor = new ReplyExtractor();
      try {
        for await (const token of tokens) {
          const delta = extractor.push(token);
          if (delta) send({ delta });
        }
        send(finalReply(extractor.text));
      } catch (error) {
        console.error("Chat stream error:", error);
        send({ reply: "Something went wrong. Please try again." });
      }
      if (open) controller.close();
    },
    async cancel() {
      await tokens.return(undefined);
    },
  });
}

function finalReply(output: string) {
  const result = parseReply(output);
  if (!result) return { reply: "Hmm, I don't have an answer for that. Try asking another way." };
  // Suggestions are only sent when there are enough to fill the panel; otherwise the page keeps its current ones.
  const suggestions = result.suggestions.length >= 3 ? result.suggestions : undefined;
  if (!result.on_topic) return { reply: OFF_TOPIC_REPLY, suggestions };
  return { reply: result.reply.trim() || "Hmm, I don't have an answer for that.", suggestions };
}
