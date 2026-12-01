"use client";

import { useEffect, useRef, useState } from "react";
import { CHAT_MAX_INPUT_CHARS, type ChatMessage, type ChatRole } from "../_helpers";
import { useChat } from "../_hooks";
import ChatBubble from "./chatBubble";
import ReadMore from "./readMore";
import TypingBubble from "./typingBubble";

const SUGGESTIONS = [
  "How does Ayomide use AI?",
  "What's Ayomide's tech stack?",
  "What has Ayomide worked on?",
  "Tell me about Ayomide's experience",
  "Is Ayomide open to work?",
  "How was this site built?",
];
const INTRO_QUESTION_ID = "intro-question";
const INTRO_ANSWER_ID = "intro-answer";
const SPEAKER: Record<ChatRole, string> = { assistant: "Ayomide.AI", user: "You" };
/** For matching typed questions to scripted ones: case, punctuation and extra spaces don't matter. */
const normalize = (q: string) => q.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();

/** Slight alternating tilts for the suggestion stickers. */
const TILTS = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2", "-rotate-[1.5deg]", "rotate-[0.5deg]"];

/**
 * Open chat that sits straight on the section background: no frame, just floating bubbles and an input line.
 * It opens on a scripted exchange: `intro.question` from the visitor and `intro.answer` (rich paragraphs) as
 * the reply, shown one paragraph at a time behind "Read more...". Questions in `scripted` (asked via a
 * suggestion or typed) also get their pre-written rich answer. None of these are sent to the API.
 */
export default function ChatBox({
  intro,
  scripted = {},
}: {
  intro: { question: string; answer: React.ReactNode[] };
  scripted?: Record<string, React.ReactNode[]>;
}) {
  const [opener] = useState<ChatMessage[]>(() => [
    { id: INTRO_QUESTION_ID, role: "user", text: intro.question },
    { id: INTRO_ANSWER_ID, role: "assistant", text: "" },
  ]);
  const { messages, pending, send, sendScripted, suggestions: aiSuggestions } = useChat(opener);
  /** Rich (JSX) answers by message id: the opener's, plus any scripted ones asked so far. */
  const [richAnswers, setRichAnswers] = useState<Record<string, React.ReactNode[]>>({
    [INTRO_ANSWER_ID]: intro.answer,
  });
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    el?.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, pending]);

  function submit(text: string) {
    if (pending || !text.trim()) return;
    const answer = Object.entries(scripted).find(([q]) => normalize(q) === normalize(text))?.[1];
    if (answer) {
      const answerId = `scripted-${crypto.randomUUID()}`;
      setRichAnswers((current) => ({ ...current, [answerId]: answer }));
      sendScripted(text.trim(), answerId);
    } else {
      send(text);
    }
    setDraft("");
  }

  // Once the AI has answered, its follow-up questions replace the starter list.
  const pool = aiSuggestions ?? SUGGESTIONS;
  const asked = new Set(messages.filter((m) => m.role === "user").map((m) => normalize(m.text)));
  const unasked = pool.filter((s) => !asked.has(normalize(s)));
  const suggestions = unasked.length > 0 ? unasked : pool;
  // Each role's nth message picks the nth bubble look.
  const seen: Record<ChatRole, number> = { assistant: 0, user: 0 };

  return (
    <div className="flex h-[min(680px,75svh)] min-h-[440px] w-full flex-col">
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
              {richAnswers[m.id] ? (
                <ChatBubble role={m.role} variant={variant}>
                  <ReadMore
                    full={richAnswers[m.id]}
                    preview={richAnswers[m.id].length > 1 ? richAnswers[m.id].slice(0, 1) : null}
                  />
                </ChatBubble>
              ) : (
                <ChatBubble role={m.role} text={m.text} variant={variant} />
              )}
            </div>
          );
        })}
        {pending && <TypingBubble variant={seen.assistant} />}
      </div>

      {/*
        Always on screen, above the input: the starter questions until the AI first replies, then the follow-ups it
        suggests with each answer. Questions already asked drop out; once all are used, they all return.
      */}
      <div className="mt-2 flex flex-wrap gap-3 py-2">
        {suggestions.map((s, i) => (
          <button
            key={s}
            type="button"
            onClick={() => submit(s)}
            disabled={pending}
            className={`cursor-pointer rounded-full bg-paper/40 hover:bg-paper/70 text-ink/80 px-3.5 py-1 text-sm font-medium transition-[rotate,translate] hover:rotate-0 hover:-translate-y-0.5 active:translate-y-0.5 disabled:pointer-events-none disabled:opacity-50 ${TILTS[i % TILTS.length]}`}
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
          className="min-w-0 flex-1 rounded-full px-6 border-1 border-paper/50 bg-transparent py-2 text-lg outline-none transition-colors placeholder:text-paper focus-visible:border-paper"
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
