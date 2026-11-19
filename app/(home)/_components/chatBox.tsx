"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/app/_components/ui/button";
import { CHAT_MAX_INPUT_CHARS } from "../_helpers";
import { useChat } from "../_hooks";
import ChatBubble from "./chatBubble";
import TypingBubble from "./typingBubble";

const GREETING = "Hi! I'm Ayomide's AI assistant. Ask me anything about Ayomide — skills, work, how Ayomide builds.";
const SUGGESTIONS = ["What's your tech stack?", "How do you use AI?", "Are you open to work?"];

export default function ChatBox() {
  const { messages, pending, send } = useChat(GREETING);
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    el?.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, pending]);

  function submit(text: string) {
    if (pending || !text.trim()) return;
    send(text);
    setDraft("");
  }

  const fresh = messages.length === 1;

  return (
    <div className="flex h-[560px] w-full flex-col overflow-hidden rounded-xl border-2 border-ink bg-wash shadow-brutal-lg">
      <div className="flex items-center gap-3 border-b-2 border-ink bg-paper px-4 py-3">
        <span className="relative flex size-2.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-blue opacity-60" />
          <span className="relative inline-flex size-2.5 rounded-full bg-blue" />
        </span>
        <p className="font-mono text-sm font-bold uppercase tracking-wider">Ask me anything</p>
      </div>

      <div ref={scrollRef} className="flex flex-1 flex-col gap-3 overflow-y-auto px-4 py-5" aria-live="polite">
        {messages.map((m) => (
          <ChatBubble key={m.id} role={m.role} text={m.text} />
        ))}
        {pending && <TypingBubble />}
        {fresh && !pending && (
          <div className="mt-auto flex flex-wrap gap-2 pt-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => submit(s)}
                className="cursor-pointer rounded-full border-2 border-ink bg-paper px-3 py-1 text-sm font-medium transition-colors hover:bg-sky"
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      <form
        className="flex items-center gap-2 border-t-2 border-ink bg-paper p-3"
        onSubmit={(e) => {
          e.preventDefault();
          submit(draft);
        }}
      >
        <label htmlFor="chat-input" className="sr-only">
          Your question
        </label>
        <input
          id="chat-input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={CHAT_MAX_INPUT_CHARS}
          placeholder="Ask about Ayomide…"
          autoComplete="off"
          className="min-w-0 flex-1 rounded-lg border-2 border-ink bg-paper px-3 py-2 outline-none placeholder:text-ink/40 focus-visible:ring-4 focus-visible:ring-blue/40"
        />
        <Button type="submit" size="sm" disabled={pending || !draft.trim()}>
          Send
        </Button>
      </form>
    </div>
  );
}
