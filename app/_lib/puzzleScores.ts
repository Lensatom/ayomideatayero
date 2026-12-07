import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { cacheLife, cacheTag } from "next/cache";
import { LEADERBOARD_SIZE, type Game, type Score } from "@/app/(home)/_helpers/leaderboard";
import { isSolved, neighbours, planShuffle, solveShortest, solvedBoard } from "@/app/(home)/_helpers/puzzle";
import { d1Configured, d1Query } from "./d1";

/**
 * The sliding puzzle's leaderboard: fastest solves, stored in D1.
 *
 * So a time can't simply be made up, the server deals each scramble as a signed ticket. A score is only saved
 * if the player's moves really solve that ticket's board, the time is no longer than the ticket has existed, and
 * the ticket hasn't been used before.
 */

export const SCORES_TAG = "puzzle-scores";
export const SUPPORTED_SIZES = [3, 4];

/** Tickets older than this can't be submitted. */
const TICKET_MAX_AGE_MS = 6 * 60 * 60 * 1000;
/** Allowance for clock and network differences between the browser's timer and the server's. */
const CLOCK_SLACK_MS = 3000;
/** No one slides tiles faster than this, so a quicker claimed time is rejected. */
const MIN_MS_PER_MOVE = 40;
/** On a 3×3 board, every dealt scramble needs at least this many moves, so lucky easy boards don't top the list. */
const MIN_SCRAMBLE_MOVES = 18;
const MAX_MOVES = 5000;

const LABEL = "puzzle-scores";

type Ticket = { id: string; size: number; board: number[]; issuedAt: number };

function secret() {
  const value = process.env.PUZZLE_SECRET;
  return value && value.length >= 16 ? value : null;
}

export function leaderboardEnabled() {
  return secret() !== null && d1Configured("write");
}

const sign = (data: string, key: string) => createHmac("sha256", key).update(data).digest("base64url");

function encodeTicket(ticket: Ticket, key: string) {
  const data = Buffer.from(JSON.stringify(ticket)).toString("base64url");
  return `${data}.${sign(data, key)}`;
}

function decodeTicket(token: string, key: string): Ticket | null {
  const [data, signature, extra] = token.split(".");
  if (!data || !signature || extra !== undefined) return null;
  const expected = Buffer.from(sign(data, key));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    return JSON.parse(Buffer.from(data, "base64url").toString()) as Ticket;
  } catch {
    return null;
  }
}

/** Board after the gap moves through `moves` from `board`, or null if any move isn't next to the gap. */
function play(board: number[], size: number, moves: number[]): number[] | null {
  const next = [...board];
  const empty = size * size - 1;
  let gap = next.indexOf(empty);
  for (const move of moves) {
    if (!Number.isInteger(move) || !neighbours(gap, size).includes(move)) return null;
    [next[gap], next[move]] = [next[move], next[gap]];
    gap = move;
  }
  return next;
}

/** A scramble from the solved board. On 3×3 it's the shortest route to a board at least MIN_SCRAMBLE_MOVES away. */
function dealShuffle(size: number): number[] {
  const solved = solvedBoard(size);
  if (size !== 3) return planShuffle(solved, size, size * size * 2 + 4);
  for (;;) {
    const walk = planShuffle(solved, size, 80);
    const board = play(solved, size, walk)!;
    const solution = solveShortest(board, size);
    if (!solution || solution.length < MIN_SCRAMBLE_MOVES) continue;
    // The solution, run backwards: the gap retraces its steps from the solved board to `board`.
    const gaps = [board.indexOf(size * size - 1), ...solution];
    return gaps.reverse().slice(1);
  }
}

/** A new scramble with its ticket, or null if the leaderboard isn't set up. */
export function newGame(size: number): Game | null {
  const key = secret();
  if (!key) return null;
  const shuffle = dealShuffle(size);
  const board = play(solvedBoard(size), size, shuffle)!;
  return { shuffle, ticket: encodeTicket({ id: randomUUID(), size, board, issuedAt: Date.now() }, key) };
}

type Row = { name: string; time_ms: number; moves: number; created_at: string };

let tableReady: Promise<boolean> | null = null;

/** Creates the scores table the first time this server process needs it. */
function ensureTable() {
  tableReady ??= (async () => {
    const created = await d1Query(
      `CREATE TABLE IF NOT EXISTS puzzle_scores (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        game_id TEXT NOT NULL UNIQUE,
        size INTEGER NOT NULL,
        name TEXT NOT NULL,
        time_ms INTEGER NOT NULL,
        moves INTEGER NOT NULL,
        created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
      )`,
      [],
      { access: "write", label: LABEL },
    );
    const indexed =
      created &&
      (await d1Query("CREATE INDEX IF NOT EXISTS puzzle_scores_rank ON puzzle_scores (size, time_ms, id)", [], {
        access: "write",
        label: LABEL,
      }));
    if (!indexed) tableReady = null; // Try again on the next request.
    return Boolean(indexed);
  })();
  return tableReady;
}

async function readTopScores(size: number): Promise<Score[] | null> {
  if (!(await ensureTable())) return null;
  const rows = await d1Query<Row>(
    "SELECT name, time_ms, moves, created_at FROM puzzle_scores WHERE size = ? ORDER BY time_ms ASC, id ASC LIMIT ?",
    [size, LEADERBOARD_SIZE],
    { access: "write", label: LABEL },
  );
  return rows?.map((r) => ({ name: r.name, timeMs: r.time_ms, moves: r.moves, createdAt: r.created_at })) ?? null;
}

/** The fastest solves for a board size, cached until a new score is saved. Null if D1 can't be read. */
export async function getTopScores(size: number): Promise<Score[] | null> {
  "use cache";
  cacheTag(SCORES_TAG);
  const scores = await readTopScores(size);
  // A failed read is cached briefly, so a D1 hiccup doesn't hide the leaderboard for long.
  if (scores) cacheLife("days");
  else cacheLife("seconds");
  return scores;
}

export type SubmitResult = { ok: true; scores: Score[] } | { ok: false; status: number; error: string };

/** Checks a solve against its ticket and saves it. Returns the updated leaderboard. */
export async function submitScore(input: {
  ticket: string;
  moves: number[];
  timeMs: number;
  name: string;
}): Promise<SubmitResult> {
  const key = secret();
  if (!key || !d1Configured("write")) return { ok: false, status: 503, error: "The leaderboard isn't available." };

  const ticket = decodeTicket(input.ticket, key);
  const now = Date.now();
  if (!ticket || !SUPPORTED_SIZES.includes(ticket.size)) return { ok: false, status: 400, error: "Invalid game." };
  if (now - ticket.issuedAt > TICKET_MAX_AGE_MS) {
    return { ok: false, status: 400, error: "This game is too old to submit. Play another!" };
  }

  const { moves, timeMs } = input;
  const end = moves.length <= MAX_MOVES ? play(ticket.board, ticket.size, moves) : null;
  if (!end || !isSolved(end)) return { ok: false, status: 400, error: "Those moves don't solve the puzzle." };
  if (
    !Number.isFinite(timeMs) ||
    timeMs > now - ticket.issuedAt + CLOCK_SLACK_MS ||
    timeMs < (moves.length - 1) * MIN_MS_PER_MOVE
  ) {
    return { ok: false, status: 400, error: "That time doesn't add up." };
  }

  if (!(await ensureTable())) return { ok: false, status: 503, error: "The leaderboard isn't available." };
  const inserted = await d1Query<{ id: number }>(
    "INSERT INTO puzzle_scores (game_id, size, name, time_ms, moves) VALUES (?, ?, ?, ?, ?) ON CONFLICT (game_id) DO NOTHING RETURNING id",
    [ticket.id, ticket.size, input.name, Math.round(timeMs), moves.length],
    { access: "write", label: LABEL },
  );
  if (!inserted) return { ok: false, status: 503, error: "Couldn't save your score. Please try again." };
  if (inserted.length === 0) return { ok: false, status: 409, error: "This solve is already on the leaderboard." };

  const scores = await readTopScores(ticket.size);
  return { ok: true, scores: scores ?? [] };
}
