import type { ChatRole } from "../_helpers";
import ReadMore, { splitPreview } from "./readMore";

/** One look per role; only the tilt and size vary from message to message. */
const LOOK: Record<ChatRole, string> = {
  assistant: "rounded-[1.5rem_1.5rem_1.5rem_0.4rem] bg-paper text-ink",
  user: "rounded-[1.5rem_1.5rem_0.4rem_1.5rem] bg-ink text-paper",
};

/**
 * Small per-message variations, cycled by the role's nth message. Rotations use the `rotate` property, so they
 * don't clash with the `chat-bubble-in` transform animation.
 */
const VARIATIONS = [
  "-rotate-1 px-4 py-2.5 max-w-[85%]",
  "rotate-[0.75deg] px-5 py-3 max-w-[80%]",
  "-rotate-[0.5deg] px-4 py-2 max-w-[88%]",
  "rotate-[1.25deg] px-[1.125rem] py-2.5 max-w-[82%]",
];

const ALIGN: Record<ChatRole, string> = { assistant: "self-start", user: "self-end" };

/** One message in the chat. Pass `children` instead of `text` for custom content (e.g. the typing dots). */
export default function ChatBubble({
  role,
  text,
  variant = 0,
  children,
}: {
  role: ChatRole;
  text?: string;
  /** Which tilt/size variation to use; wraps around. */
  variant?: number;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={`chat-bubble-in text-[15px] leading-relaxed ${ALIGN[role]} ${LOOK[role]} ${VARIATIONS[variant % VARIATIONS.length]}`}
    >
      {children ??
        (role === "assistant" ? (
          // Long replies are cut short behind an inline "Read more...".
          <ReadMore {...splitPreview(text ?? "")} />
        ) : (
          <p className="whitespace-pre-wrap break-words">{text}</p>
        ))}
    </div>
  );
}
