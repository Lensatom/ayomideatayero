"use client";

import { useState } from "react";
import { Button } from "@/app/_components/ui/button";
import {
  EASE,
  FADE_MS,
  MANUAL_SLIDE_MS,
  NUMBER_OPACITY,
  NUMBER_OPACITY_PLACED,
  formatTime,
  leaderboardPlace,
  neighbours,
  type Score,
  type Solve,
} from "../_helpers";
import { useLeaderboard, useSlidingPuzzle } from "../_hooks";
import { LeaderboardPanel, RecordPrompt } from "./puzzleLeaderboard";

type Props = {
  src: string;
  size?: number;
  alt?: string;
};

export default function SlidingPuzzle({ src, size = 3, alt = "Sliding puzzle" }: Props) {
  const leaderboard = useLeaderboard(size);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  /** The player's entry, highlighted after they add it. */
  const [highlight, setHighlight] = useState<Score | null>(null);
  /** The solve the player has already added or declined, so it isn't offered again. */
  const [handledSolve, setHandledSolve] = useState<Solve | null>(null);

  const {
    board,
    emptyTile,
    mode,
    busy,
    scrambled,
    userSolved,
    solve,
    elapsed,
    running,
    stepMs,
    drag,
    gridRef,
    shuffle,
    reset,
    onKeyDown,
    tileHandlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel },
  } = useSlidingPuzzle(size, { deal: leaderboard.takeGame });
  const whole = !scrambled && !busy;

  const showReset = scrambled && mode !== "shuffling";
  const tilePct = 100 / size;
  const slideMs = busy ? Math.round(stepMs * 0.9) : MANUAL_SLIDE_MS;
  const gap = board.indexOf(emptyTile);

  const offeredSolve = solve && solve !== handledSolve && leaderboard.enabled ? solve : null;
  const place = offeredSolve && leaderboard.scores ? leaderboardPlace(leaderboard.scores, offeredSolve.timeMs) : null;

  function startGame() {
    setLeaderboardOpen(false);
    setHighlight(null);
    // Fresh times, so a solve can be checked against the leaderboard the moment it's done.
    void leaderboard.load();
    void shuffle();
  }

  function toggleLeaderboard() {
    if (!leaderboardOpen) void leaderboard.load();
    setLeaderboardOpen(!leaderboardOpen);
  }

  async function addToLeaderboard(name: string) {
    if (!offeredSolve) return null;
    const error = await leaderboard.submit(offeredSolve, name);
    if (error) return error;
    setHandledSolve(offeredSolve);
    setHighlight({ name, timeMs: offeredSolve.timeMs, moves: offeredSolve.moves.length, createdAt: "" });
    setLeaderboardOpen(true);
    return null;
  }

  const status =
    mode === "shuffling"
      ? "Shuffling…"
      : mode === "solving"
        ? "Solving…"
        : scrambled || userSolved
          ? `Time: ${formatTime(elapsed)}`
          : "Press Shuffle to play";

  return (
    <div className="w-full max-w-[460px]">
      <div className="relative">
        <div
          ref={gridRef}
          role="group"
          tabIndex={0}
          aria-label={`${alt}. Press Shuffle to scramble it, then drag or click a tile next to the gap, or use the arrow keys, to slide it back into place.`}
          onKeyDown={onKeyDown}
          className="relative aspect-square w-full overflow-hidden rounded-xl border-2 border-ink bg-sky shadow-brutal-lg outline-none focus-visible:ring-4 focus-visible:ring-blue focus-visible:ring-offset-4 focus-visible:ring-offset-paper"
        >
          <div className="bg-dots absolute inset-0 opacity-25" aria-hidden />

          {board.map((tile, position) => {
            const row = Math.floor(position / size);
            const col = position % size;
            const srcRow = Math.floor(tile / size);
            const srcCol = tile % size;
            const isGap = tile === emptyTile;
            const hidden = isGap && scrambled;
            const movable = scrambled && !busy && neighbours(gap, size).includes(position);
            const dragging = drag?.tile === tile;
            const ux = (gap % size) - col;
            const uy = Math.floor(gap / size) - row;
            const ox = dragging ? drag.offset * ux : 0;
            const oy = dragging ? drag.offset * uy : 0;
            return (
              <button
                key={tile}
                type="button"
                tabIndex={-1}
                aria-hidden
                onPointerDown={(e) => onPointerDown(e, tile, position)}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerCancel}
                className={`group absolute left-0 top-0 select-none ${dragging ? "z-10 cursor-grabbing" : movable ? "cursor-grab" : "cursor-default"
                  }`}
                style={{
                  width: `${tilePct}%`,
                  height: `${tilePct}%`,
                  transform: `translate3d(calc(${col * 100}% + ${ox}px), calc(${row * 100}% + ${oy}px), 0)`,
                  touchAction: movable ? "none" : undefined,
                  opacity: hidden ? 0 : 1,
                  transition: dragging
                    ? `opacity ${FADE_MS}ms`
                    : `transform ${slideMs}ms ${EASE}, opacity ${FADE_MS}ms`,
                  pointerEvents: hidden ? "none" : undefined,
                  willChange: "transform",
                }}
              >
                <span
                  className={`absolute inset-0.5 block overflow-hidden rounded-md border-2 border-ink ${movable
                    ? "group-hover:brightness-90"
                    : ""
                    }`}
                  style={{
                    transition: "filter 120ms ease-out",
                    backgroundImage: `url(${src})`,
                    backgroundSize: `${size * 100}% ${size * 100}%`,
                    backgroundPosition: `${(srcCol / (size - 1)) * 100}% ${(srcRow / (size - 1)) * 100}%`,
                  }}
                >
                  <span
                    className="pointer-events-none absolute inset-0 flex items-center justify-center font-mono font-bold leading-none text-paper"
                    style={{
                      containerType: "size",
                      opacity: whole ? 0 : tile === position ? NUMBER_OPACITY_PLACED : NUMBER_OPACITY,
                      transition: `opacity ${FADE_MS}ms`,
                    }}
                  >
                    <span style={{ fontSize: "75cqmin", WebkitTextStroke: "0.03em var(--ink)" }}>
                    {tile + 1}
                    </span>
                  </span>
                </span>
              </button>
            );
          })}

          {userSolved && whole && (
            <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
              <span className="rotate-[-3deg] rounded-lg border-2 border-ink bg-blue shadow-brutal px-4 py-1 text-lg font-bold text-paper">
                Solved in {formatTime(elapsed)}!
              </span>
            </div>
          )}
        </div>

        {leaderboardOpen && (
          <LeaderboardPanel
            scores={leaderboard.scores}
            enabled={leaderboard.enabled}
            loadError={leaderboard.loadError}
            highlight={highlight}
            onRetry={() => void leaderboard.load()}
            onClose={() => {
              setLeaderboardOpen(false);
              gridRef.current?.focus({ preventScroll: true });
            }}
          />
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <span
          className="font-mono text-sm font-bold text-ink/70"
          aria-live={running ? "off" : "polite"}
        >
          {status}
        </span>
        <div className="flex flex-wrap gap-3">
          {showReset ? (
            <Button variant="secondary" size="sm" onClick={reset} disabled={busy}>
              ↻ Reset
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              onClick={startGame}
              onPointerEnter={leaderboard.prefetchGame}
              onFocus={leaderboard.prefetchGame}
              disabled={busy}
            >
              Shuffle
            </Button>
          )}
          <Button
            variant="secondary"
            size="icon-sm"
            aria-label="Leaderboard"
            aria-expanded={leaderboardOpen}
            title="Leaderboard"
            onClick={toggleLeaderboard}
          >
            <svg
              viewBox="0 0 24 24"
              className="size-5 text-ink/80"
              fill="currentColor"
              aria-hidden
            >
              <rect x="3" y="13" width="5" height="8" />
              <rect x="9.5" y="7" width="5" height="14" />
              <rect x="16" y="10" width="5" height="11" />
            </svg>
          </Button>
        </div>
      </div>

      {offeredSolve && place !== null && (
        <RecordPrompt
          key={offeredSolve.ticket}
          place={place}
          timeMs={offeredSolve.timeMs}
          onSubmit={addToLeaderboard}
          onDismiss={() => setHandledSolve(offeredSolve)}
        />
      )}
    </div>
  );
}
