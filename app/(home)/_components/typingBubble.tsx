import ChatBubble from "./chatBubble";

/** The AI's "thinking" bubble: three bouncing dots, shown while waiting on the API. */
export default function TypingBubble({ variant = 0 }: { variant?: number }) {
  return (
    <ChatBubble role="assistant" variant={variant}>
      <span className="flex h-6 items-center gap-1.5" role="status" aria-label="Thinking">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="typing-dot size-2 rounded-full bg-current"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </span>
    </ChatBubble>
  );
}
