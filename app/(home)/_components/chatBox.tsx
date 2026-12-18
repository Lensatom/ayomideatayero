"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { CHAT_MAX_INPUT_CHARS, type ChatRole } from "../_helpers";
import { useChat } from "../_hooks";
import ChatBubble from "./chatBubble";
import TypingBubble from "./typingBubble";

/** Already asked when the chat appears, and answered by the AI. */
const OPENING_QUESTION = "Who is Ayomide?";
/** Starter questions, shown until the AI answers the visitor's first question. */
const SUGGESTIONS = [
  "How does Ayomide use AI?",
  "What's Ayomide's tech stack?",
  "What has Ayomide worked on?",
  "Tell me about Ayomide's experience",
  "Is Ayomide open to work?",
  "How was this site built?",
];
const SPEAKER: Record<ChatRole, string> = { assistant: "Ayomide.AI", user: "You" };
/** For spotting suggestions already asked: case, punctuation and extra spaces don't matter. */
const normalize = (q: string) => q.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();

/** Slight alternating tilts for the suggestion stickers (from sm up; on phones they sit straight). */
const TILTS = ["sm:-rotate-2", "sm:rotate-1", "sm:-rotate-1", "sm:rotate-2", "sm:-rotate-[1.5deg]", "sm:rotate-[0.5deg]"];

/**
 * Open chat that sits straight on the section background: no frame, just floating bubbles and an input line.
 * The opening question is sent the first time the chat scrolls into view, so visits that never reach it cost nothing.
 * Every answer comes from the API; nothing here is pre-written.
 */
export default function ChatBox() {
  const { messages, pending, send, sendOpening, suggestions: aiSuggestions } = useChat(OPENING_QUESTION);
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const onFirstVisible = useEffectEvent(sendOpening);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        onFirstVisible();
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    el?.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, pending]);

  function submit(text: string) {
    if (pending || !text.trim()) return;
    send(text);
    setDraft("");
  }

  // Once the AI has answered a question the visitor asked, its follow-up questions replace the starter list.
  const pool = aiSuggestions ?? SUGGESTIONS;
  const asked = new Set(messages.filter((m) => m.role === "user").map((m) => normalize(m.text)));
  const unasked = pool.filter((s) => !asked.has(normalize(s)));
  const suggestions = unasked.length > 0 ? unasked : pool;
  // Each role's nth message picks the nth bubble look.
  const seen: Record<ChatRole, number> = { assistant: 0, user: 0 };

  return (
    <div className="flex h-[min(680px,75svh)] min-h-[400px] w-full flex-col">
      {/* <p className="flex items-center gap-3 font-mono text-sm font-bold uppercase tracking-wider">
        <span className="relative flex size-2.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-paper opacity-75" />
          <span className="relative inline-flex size-2.5 rounded-full bg-paper" />
        </span>
        Ask me anything
      </p> */}

      <div
        ref={scrollRef}
        className="-mx-3 flex flex-1 flex-col gap-4 overflow-y-auto px-3 py-6 [mask-image:linear-gradient(to_bottom,transparent,black_2rem,black_calc(100%-1rem),transparent)] [scrollbar-width:none]"
        aria-live="polite"
      >
        {messages.map((m, i) => {
          const variant = seen[m.role]++;
          const showSpeaker = messages[i - 1]?.role !== m.role;
          return (
            <div key={m.id} className="contents">
              {/* {showSpeaker && (
                <span
                  className={`-mb-2 font-mono text-[11px] font-bold tracking-widest text-ink/60 ${m.role === "user" ? "self-end" : "self-start"
                    }`}
                >
                  {SPEAKER[m.role]}
                </span>
              )} */}
              <ChatBubble role={m.role} text={m.text} variant={variant} />
            </div>
          );
        })}
        {/* Until the first words of the answer arrive; then the answer's own bubble takes over. */}
        {pending && messages.at(-1)?.role === "user" && <TypingBubble variant={seen.assistant} />}
      </div>

      {/*
        Always on screen, above the input: the starter questions until the AI answers the visitor's first question,
        then the follow-ups it suggests with each answer. Questions already asked drop out; once all are used, they all return.
        Keyed by text, so each new question pops in (one after another) while unchanged ones stay put.
        On phones they sit straight in at most two rows that scroll sideways together, running off the screen edge
        to show there's more, so the input stays on screen; from sm up they wrap.
      */}
      <div
        className={`-mx-4 mt-2 grid auto-cols-max grid-flow-col justify-start gap-2 overflow-x-auto px-4 py-2 [scrollbar-width:none] sm:mx-0 sm:flex sm:flex-wrap sm:gap-3 sm:overflow-visible sm:px-0 ${
          suggestions.length > 2 ? "grid-rows-2" : "grid-rows-1"
        }`}
      >
        {suggestions.map((s, i) => (
          <button
            key={s}
            type="button"
            onClick={() => submit(s)}
            disabled={pending}
            style={{ animationDelay: `${i * 60}ms` }}
            className={`suggestion-in shrink-0 cursor-pointer whitespace-nowrap rounded-full bg-paper/40 hover:bg-paper/70 text-ink/80 px-3.5 py-1 text-sm font-medium transition-[rotate,translate] hover:rotate-0 hover:-translate-y-0.5 active:translate-y-0.5 disabled:pointer-events-none disabled:opacity-50 ${TILTS[i % TILTS.length]}`}
          >
            {s}
          </button>
        ))}
      </div>

      <form
        className="mt-2 flex items-center gap-3"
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
          className="min-w-0 flex-1 rounded-full px-6 border-1 border-paper/50 bg-transparent py-2 text-lg outline-none transition-colors text-paper focus-visible:border-paper"
        />
        <button
          type="submit"
          disabled={pending || !draft.trim()}
          aria-label="Send"
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border-2 border-ink bg-ink text-xl text-paper transition-[scale,background-color,color] hover:scale-110 hover:bg-paper hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-paper disabled:pointer-events-none disabled:opacity-40"
        >
          ↑
        </button>
      </form>
    </div>
  );
}
