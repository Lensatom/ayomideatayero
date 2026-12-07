import { useRef, useState } from "react";
import type { Game, Score, Solve } from "../_helpers";

/** A dealt game is used only if it was fetched this recently; the server stops accepting old tickets. */
const GAME_FRESH_MS = 30 * 60 * 1000;
/** How long Shuffle waits for the server before scrambling locally (that game then can't be submitted). */
const DEAL_TIMEOUT_MS = 2500;

type Pending = { game: Promise<Game | null>; fetchedAt: number };

async function fetchGame(size: number): Promise<Game | null> {
  try {
    const res = await fetch("/api/puzzle/game", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ size }),
    });
    if (!res.ok) return null;
    const game = (await res.json()) as Partial<Game>;
    return Array.isArray(game.shuffle) && typeof game.ticket === "string"
      ? { shuffle: game.shuffle, ticket: game.ticket }
      : null;
  } catch {
    return null;
  }
}

/**
 * The sliding puzzle's leaderboard: loading the fastest times, dealing server-checked games, and submitting solves.
 * `enabled` is false when the server has no leaderboard set up, and null until known.
 */
export function useLeaderboard(size: number) {
  const [scores, setScores] = useState<Score[] | null>(null);
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [loadError, setLoadError] = useState(false);
  const pendingRef = useRef<Pending | null>(null);

  async function load() {
    setLoadError(false);
    try {
      const res = await fetch(`/api/puzzle/scores?size=${size}`, { cache: "no-store" });
      const data = (await res.json()) as { enabled?: boolean; scores?: Score[] };
      if (!res.ok || !Array.isArray(data.scores)) throw new Error();
      setEnabled(data.enabled !== false);
      setScores(data.scores);
    } catch {
      setLoadError(true);
    }
  }

  /** Starts fetching the next game early (e.g. when the pointer nears Shuffle), so shuffling feels instant. */
  function prefetchGame() {
    const pending = pendingRef.current;
    if (pending && Date.now() - pending.fetchedAt < GAME_FRESH_MS) return;
    pendingRef.current = { game: fetchGame(size), fetchedAt: Date.now() };
  }

  /** A fresh game from the server, or null if it couldn't be had in time. Each game is handed out once. */
  async function takeGame(): Promise<Game | null> {
    prefetchGame();
    const { game } = pendingRef.current!;
    pendingRef.current = null;
    const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), DEAL_TIMEOUT_MS));
    return Promise.race([game, timeout]);
  }

  /** Puts `solve` on the leaderboard under `name`. Resolves to an error message, or null on success. */
  async function submit(solve: Solve, name: string): Promise<string | null> {
    try {
      const res = await fetch("/api/puzzle/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...solve, name }),
      });
      const data = (await res.json().catch(() => ({}))) as { scores?: Score[]; error?: string };
      if (!res.ok || !Array.isArray(data.scores)) return data.error ?? "Couldn't save your score. Please try again.";
      setScores(data.scores);
      return null;
    } catch {
      return "Couldn't reach the server. Check your connection and try again.";
    }
  }

  return { scores, enabled, loadError, load, prefetchGame, takeGame, submit };
}
