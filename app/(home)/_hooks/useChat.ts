import { useRef, useState } from "react";
import { CHAT_MAX_INPUT_CHARS, type ChatMessage } from "../_helpers";

const newId = () => crypto.randomUUID();

/**
 * Conversation state for the chat, and sending to /api/chat.
 * The chat starts with `openingQuestion` already asked and awaiting its answer; call `sendOpening` to fetch it.
 * `suggestions` holds the follow-up questions the API sent with its latest reply.
 */
export function useChat(openingQuestion: string) {
  // A fixed id, so the server and the browser render the same thing.
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    { id: "opening", role: "user", text: openingQuestion },
  ]);
  const [pending, setPending] = useState(true);
  /** Follow-up questions from the latest AI reply to a visitor's question; null until then. */
  const [suggestions, setSuggestions] = useState<string[] | null>(null);
  const openedRef = useRef(false);

  /** Sends the opening question to the AI. Only the first call does anything. */
  function sendOpening() {
    if (openedRef.current) return;
    openedRef.current = true;
    // The starter suggestions stay until the visitor asks something themselves.
    void fetchReply(messages, { keepSuggestions: true });
  }

  function send(raw: string) {
    const text = raw.trim().slice(0, CHAT_MAX_INPUT_CHARS);
    if (!text || pending) return;
    const history = [...messages, { id: newId(), role: "user" as const, text }];
    setMessages(history);
    setPending(true);
    void fetchReply(history);
  }

  // Not cancelled when the page is hidden: Next keeps its state, so the answer is there when the visitor returns.
  async function fetchReply(history: ChatMessage[], { keepSuggestions = false } = {}) {
    const id = newId();
    /** Shows `text` as the reply: adds the bubble the first time, then updates it in place. */
    const show = (text: string) =>
      setMessages((current) =>
        current.some((m) => m.id === id)
          ? current.map((m) => (m.id === id ? { ...m, text } : m))
          : [...current, { id, role: "assistant", text }],
      );
    const applySuggestions = (value: unknown) => {
      if (keepSuggestions) return;
      const next = Array.isArray(value) ? value.filter((s): s is string => typeof s === "string") : [];
      // A reply without suggestions (an error, say) leaves the current ones in place.
      if (next.length > 0) setSuggestions(next);
    };

    let streamed = "";
    let finished = false;
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });

      if (!res.body || !res.headers.get("Content-Type")?.includes("ndjson")) {
        // Errors (bad input, rate limits) come back as one plain JSON object.
        const data: { reply?: string; error?: string } = await res.json().catch(() => ({}));
        show(data.reply ?? data.error ?? "Something went wrong. Please try again.");
        finished = true;
      } else {
        // One JSON object per line: {"delta"} pieces of the reply, then a final {"reply", "suggestions"}.
        const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
        let buffer = "";
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += value;
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            if (!line.trim()) continue;
            const event: { delta?: unknown; reply?: unknown; suggestions?: unknown } = JSON.parse(line);
            if (typeof event.delta === "string") {
              streamed += event.delta;
              show(streamed.trimStart());
            } else if (typeof event.reply === "string") {
              show(event.reply);
              applySuggestions(event.suggestions);
              finished = true;
            }
          }
        }
      }
    } catch {}

    // The connection dropped: keep whatever arrived, or say what went wrong.
    if (!finished && !streamed.trim()) show("I couldn't reach the server. Check your connection and try again.");
    setPending(false);
  }

  return { messages, pending, send, sendOpening, suggestions };
}
