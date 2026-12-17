"use client";

import { useState } from "react";
import { Button } from "@/app/_components/ui/button";
import {
  EASE,
  FADE_MS,
  MANUAL_SLIDE_MS,
  NUMBER_OPACITY,
  formatDuration,
  formatTime,
  leaderboardPlace,
  neighbours,
  type Score,
  type Solve,
} from "../_helpers";
import { useLeaderboard, useSlidingPuzzle } from "../_hooks";
import { LeaderboardPanel, RecordPrompt } from "./puzzleLeaderboard";
import SolveCelebration from "./solveCelebration";

type Props = {
  src: string;
  size?: number;
  alt?: string;
};

/** One small outlined circle (not a filled dot) for the board's background pattern. */
const RING =
  "radial-gradient(circle, transparent 4px, color-mix(in srgb, var(--blue) 6%, transparent) 4.5px 6px, transparent 6.5px)";

/** Delay between each diagonal of tiles in the solve ripple. */
const TILE_POP_STAGGER_MS = 70;

/** What to say when the player finishes, depending on how quick they were. */
function solvedMessage(ms: number) {
  const time = formatDuration(ms);
  if (ms < 15_000) return `Wow, just ${time}. That was quick!`;
  if (ms < 45_000) return `Nicely done! ${time}.`;
  if (ms < 120_000) return `You got it in ${time}!`;
  return `Got there in ${time}. Nice!`;
}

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
  /** The player just solved it: the tiles ripple and the celebration plays. */
  const celebrating = userSolved && whole;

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
          className="relative aspect-square w-full overflow-hidden rounded-xl border-2 border-ink bg-white shadow-brutal-lg outline-none focus-visible:ring-4 focus-visible:ring-blue focus-visible:ring-offset-4 focus-visible:ring-offset-paper"
        >
          {/* Little rings in the site's blues, in staggered rows: the empty tray the tiles slide over. */}
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `${RING}, ${RING}`,
              backgroundSize: "26px 26px",
              backgroundPosition: "0 0, 13px 13px",
            }}
            aria-hidden
          />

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
                  className={`absolute inset-px block overflow-hidden rounded-md border-2 border-ink ${
                    celebrating ? "puzzle-tile-pop" : ""
                  } ${movable ? "group-hover:brightness-90" : ""}`}
                  style={{
                    ["--pop-delay" as string]: `${(row + col) * TILE_POP_STAGGER_MS}ms`,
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
                      opacity: whole ? 0 : NUMBER_OPACITY,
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

        </div>

        {celebrating && <SolveCelebration />}

        {offeredSolve && place !== null && !leaderboardOpen && (
          <RecordPrompt
            key={offeredSolve.ticket}
            place={place}
            timeMs={offeredSolve.timeMs}
            onSubmit={addToLeaderboard}
            onDismiss={() => {
              setHandledSolve(offeredSolve);
              gridRef.current?.focus({ preventScroll: true });
            }}
          />
        )}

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

      {/* The message wraps onto more lines when it's long; the buttons always stay on the first. */}
      <div className="mt-4 flex items-center justify-between gap-3">
        <span
          className="min-w-0 flex-1 font-mono text-sm font-bold text-ink/70"
          aria-live={running ? "off" : "polite"}
        >
          {celebrating ? (
            <span className="puzzle-solved-pop inline-block text-ink">{solvedMessage(elapsed)}</span>
          ) : (
            status
          )}
        </span>
        <div className="flex shrink-0 gap-2">
          {showReset ? (
            <Button variant="secondary" size="xs" onClick={reset} disabled={busy} className="rounded-full! border!">
              ↻ Reset
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="xs"
              onClick={startGame}
              onPointerEnter={leaderboard.prefetchGame}
              onFocus={leaderboard.prefetchGame}
              disabled={busy}
              className="rounded-full! border!"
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
            className="rounded-full! border!"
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
    </div>
  );
}
