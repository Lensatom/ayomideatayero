import { revalidateTag } from "next/cache";
import { cleanName } from "@/app/(home)/_helpers/leaderboard";
import { SCORES_TAG, SUPPORTED_SIZES, getTopScores, leaderboardEnabled, submitScore } from "@/app/_lib/puzzleScores";

/** The sliding puzzle's fastest solves: `?size=3`. */
export async function GET(request: Request) {
  const size = Number(new URL(request.url).searchParams.get("size") ?? 3);
  if (!SUPPORTED_SIZES.includes(size)) return Response.json({ error: "Unsupported board size." }, { status: 400 });
  if (!leaderboardEnabled()) return Response.json({ enabled: false, scores: [] });

  const scores = await getTopScores(size);
  if (!scores) return Response.json({ error: "Couldn't load the leaderboard." }, { status: 503 });
  return Response.json({ enabled: true, scores }, { headers: { "Cache-Control": "no-store" } });
}

/** Adds a solve to the leaderboard: `{ ticket, moves, timeMs, name }`. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? cleanName(body.name) : "";
  const moves: unknown = body?.moves;
  if (
    !name ||
    typeof body?.ticket !== "string" ||
    typeof body?.timeMs !== "number" ||
    !Array.isArray(moves) ||
    !moves.every((m) => typeof m === "number")
  ) {
    return Response.json({ error: name ? "Invalid score." : "Please enter a name." }, { status: 400 });
  }

  const result = await submitScore({ ticket: body.ticket, moves, timeMs: body.timeMs, name });
  if (!result.ok) return Response.json({ error: result.error }, { status: result.status });

  revalidateTag(SCORES_TAG, { expire: 0 });
  return Response.json({ scores: result.scores });
}
