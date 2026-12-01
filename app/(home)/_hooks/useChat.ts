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
  /** Follow-up questions from the latest AI reply; null until the AI has suggested any. */
  const [suggestions, setSuggestions] = useState<string[] | null>(null);
  const openedRef = useRef(false);

  /** Sends the opening question to the AI. Only the first call does anything. */
  function sendOpening() {
    if (openedRef.current) return;
    openedRef.current = true;
    void fetchReply(messages);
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
  async function fetchReply(history: ChatMessage[]) {
    let reply: string;
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });
      const data: { reply?: string; error?: string; suggestions?: unknown } = await res.json().catch(() => ({}));
      reply = data.reply ?? data.error ?? "Something went wrong. Please try again.";
      const next = Array.isArray(data.suggestions)
        ? data.suggestions.filter((s): s is string => typeof s === "string")
        : [];
      // A reply without suggestions (an error, say) leaves the current ones in place.
      if (next.length > 0) setSuggestions(next);
    } catch {
      reply = "I couldn't reach the server. Check your connection and try again.";
    }

    setMessages((current) => [...current, { id: newId(), role: "assistant", text: reply }]);
    setPending(false);
  }

  return { messages, pending, send, sendOpening, suggestions };
}
