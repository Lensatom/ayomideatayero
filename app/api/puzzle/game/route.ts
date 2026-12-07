import { SUPPORTED_SIZES, newGame } from "@/app/_lib/puzzleScores";

/** Deals a scramble for the sliding puzzle, with the ticket needed to put the solve on the leaderboard. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const size = Number(body?.size);
  if (!SUPPORTED_SIZES.includes(size)) return Response.json({ error: "Unsupported board size." }, { status: 400 });

  const game = newGame(size);
  if (!game) return Response.json({ error: "The leaderboard isn't set up." }, { status: 503 });
  return Response.json(game, { headers: { "Cache-Control": "no-store" } });
}
