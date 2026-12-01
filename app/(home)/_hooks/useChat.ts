import { useEffect, useRef, useState } from "react";
import { CHAT_MAX_INPUT_CHARS, type ChatMessage } from "../_helpers";

const newId = () => crypto.randomUUID();

/**
 * Conversation state for the chat, and sending to /api/chat.
 * `initial` messages and `sendScripted` exchanges are UI-only: they are shown but never sent to the API.
 * `suggestions` holds the follow-up questions the API sent with its latest reply.
 */
export function useChat(initial: ChatMessage[]) {
  const [messages, setMessages] = useState<ChatMessage[]>(initial);
  const [localIds] = useState(() => new Set(initial.map((m) => m.id)));
  const [pending, setPending] = useState(false);
  /** Follow-up questions from the latest AI reply; null until the AI has suggested any. */
  const [suggestions, setSuggestions] = useState<string[] | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(
    () => () => {
      abortRef.current?.abort();
      clearTimeout(timerRef.current);
    },
    [],
  );

  /** Adds a question with a pre-written reply (id `answerId`) after a short "typing" pause, without the API. */
  function sendScripted(question: string, answerId: string) {
    if (pending) return;
    const q: ChatMessage = { id: newId(), role: "user", text: question };
    localIds.add(q.id);
    localIds.add(answerId);
    setMessages((current) => [...current, q]);
    setPending(true);
    timerRef.current = setTimeout(() => {
      setMessages((current) => [...current, { id: answerId, role: "assistant", text: "" }]);
      setPending(false);
    }, 900);
  }

  async function send(raw: string) {
    const text = raw.trim().slice(0, CHAT_MAX_INPUT_CHARS);
    if (!text || pending) return;

    const history = [...messages, { id: newId(), role: "user" as const, text }];
    setMessages(history);
    setPending(true);

    const controller = new AbortController();
    abortRef.current = controller;
    let reply: string;
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.filter((m) => !localIds.has(m.id)) }),
        signal: controller.signal,
      });
      const data: { reply?: string; error?: string; suggestions?: unknown } = await res.json().catch(() => ({}));
      reply = data.reply ?? data.error ?? "Something went wrong. Please try again.";
      const next = Array.isArray(data.suggestions)
        ? data.suggestions.filter((s): s is string => typeof s === "string")
        : [];
      // A reply without suggestions (an error, say) leaves the current ones in place.
      if (next.length > 0) setSuggestions(next);
    } catch {
      if (controller.signal.aborted) return;
      reply = "I couldn't reach the server. Check your connection and try again.";
    }

    setMessages((current) => [...current, { id: newId(), role: "assistant", text: reply }]);
    setPending(false);
  }

  return { messages, pending, send, sendScripted, suggestions };
}
