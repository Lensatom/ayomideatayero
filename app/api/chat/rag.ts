/** Looks up the parts of Ayomide's profile that are relevant to a question, from the RAG Worker. */

const RAG_SEARCH_URL = "https://ayomideatayero-rag.ayomidetommiwa.workers.dev/search";
/** Give up on a slow search rather than leave the visitor waiting. */
const RAG_TIMEOUT_MS = 10_000;

/** One search result. `section` is its heading path, like "Ayomide Atayero CV > Skills". */
type Passage = { id: string; score: number; section: string; text: string };

function isPassage(value: unknown): value is Passage {
  const p = value as Partial<Passage> | null;
  return typeof p === "object" && p !== null && typeof p.section === "string" && typeof p.text === "string";
}

/** Passages relevant to `question`, ready for the prompt; empty if nothing matched. Throws if the search fails. */
export async function searchProfile(question: string): Promise<string> {
  const token = process.env.RAG_API_TOKEN;
  if (!token) throw new Error("RAG_API_TOKEN is not set (see .env.example).");

  const response = await fetch(RAG_SEARCH_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
    cache: "no-store",
    signal: AbortSignal.timeout(RAG_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`RAG search failed with status ${response.status}.`);

  const body: unknown = await response.json();
  if (!Array.isArray(body) || !body.every(isPassage)) {
    throw new Error("RAG search returned an unexpected response.");
  }
  return body.map((p) => `[${p.section}]\n${p.text.trim()}`).join("\n\n");
}
