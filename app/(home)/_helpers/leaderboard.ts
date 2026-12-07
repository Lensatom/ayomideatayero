/** Shared between the sliding puzzle and the /api/puzzle routes. */

/** How many of the fastest times the leaderboard shows. */
export const LEADERBOARD_SIZE = 10;
/** Longest name a player can put on the leaderboard. */
export const NAME_MAX_CHARS = 20;

export type Score = { name: string; timeMs: number; moves: number; createdAt: string };

/** A scramble dealt by the server. `ticket` proves where the board started; null when dealt locally. */
export type Game = { shuffle: number[]; ticket: string | null };

/** A finished solve, kept until the player adds it to the leaderboard or plays again. */
export type Solve = { ticket: string; moves: number[]; timeMs: number };

/** Trims a player's name to plain, single-spaced text. Empty if nothing usable is left. */
export function cleanName(raw: string) {
  return raw
    .replace(/[\p{C}]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, NAME_MAX_CHARS)
    .trim();
}

/**
 * The 1-based place `timeMs` would take on the leaderboard, or null if it's too slow to appear.
 * Ties go to whoever got there first.
 */
export function leaderboardPlace(scores: Score[], timeMs: number): number | null {
  const place = scores.filter((s) => s.timeMs <= timeMs).length + 1;
  return place <= LEADERBOARD_SIZE ? place : null;
}
