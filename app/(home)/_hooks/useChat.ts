import { useEffect, useRef, useState } from "react";
import { CHAT_MAX_INPUT_CHARS, type ChatMessage } from "../_helpers";

const newId = () => crypto.randomUUID();

/** Conversation state for the "Ask me anything" box, and sending to /api/chat. */
export function useChat(greeting: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: "greeting", role: "assistant", text: greeting }]);
  const [pending, setPending] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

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
        // The greeting is UI-only, so it isn't sent.
        body: JSON.stringify({ messages: history.filter((m) => m.id !== "greeting") }),
        signal: controller.signal,
      });
      const data: { reply?: string; error?: string } = await res.json().catch(() => ({}));
      reply = data.reply ?? data.error ?? "Something went wrong. Please try again.";
    } catch {
      if (controller.signal.aborted) return;
      reply = "I couldn't reach the server. Check your connection and try again.";
    }

    setMessages((current) => [...current, { id: newId(), role: "assistant", text: reply }]);
    setPending(false);
  }

  return { messages, pending, send };
}
