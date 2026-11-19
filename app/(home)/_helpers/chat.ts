/** Shared between the chat UI and the /api/chat route. */

export type ChatRole = "user" | "assistant";
export type ChatMessage = { id: string; role: ChatRole; text: string };

/** Longest question a visitor can send. */
export const CHAT_MAX_INPUT_CHARS = 500;
/** How many recent messages are sent as context (keeps each request small). */
export const CHAT_HISTORY_LIMIT = 12;
