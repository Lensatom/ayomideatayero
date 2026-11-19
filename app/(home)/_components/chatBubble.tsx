import type { ChatRole } from "../_helpers";

const SHAPES: Record<ChatRole, string> = {
  user: "self-end rounded-2xl rounded-br-sm bg-blue text-paper",
  assistant: "self-start rounded-2xl rounded-bl-sm border-2 border-ink bg-paper text-ink",
};

/** One message in the chat. Pass `children` instead of `text` for custom content (e.g. the typing dots). */
export default function ChatBubble({
  role,
  text,
  children,
}: {
  role: ChatRole;
  text?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={`chat-bubble-in max-w-[85%] px-4 py-2.5 text-[15px] leading-relaxed ${SHAPES[role]}`}>
      {children ?? <p className="whitespace-pre-wrap break-words">{text}</p>}
    </div>
  );
}
