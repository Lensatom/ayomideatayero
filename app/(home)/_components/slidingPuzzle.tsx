"use client";

import { Button } from "@/app/_components/ui/button";
import { EASE, FADE_MS, MANUAL_SLIDE_MS, formatTime, neighbours } from "../_helpers";
import { useSlidingPuzzle } from "../_hooks";

type Props = {
  src: string;
  size?: number;
  alt?: string;
};

export default function SlidingPuzzle({ src, size = 3, alt = "Sliding puzzle" }: Props) {
  const {
    board,
    emptyTile,
    mode,
    busy,
    scrambled,
    userSolved,
    elapsed,
    running,
    stepMs,
    drag,
    gridRef,
    shuffle,
    reset,
    onKeyDown,
    tileHandlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel },
  } = useSlidingPuzzle(size);
  const whole = !scrambled && !busy;

  const showReset = scrambled && mode !== "shuffling";
  const tilePct = 100 / size;
  const slideMs = busy ? Math.round(stepMs * 0.9) : MANUAL_SLIDE_MS;
  const gap = board.indexOf(emptyTile);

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
                    className="absolute left-0 top-0 bg-blue px-1.5 py-0.5 font-mono text-[11px] font-bold leading-none text-paper"
                    style={{ opacity: whole ? 0 : 1, transition: `opacity ${FADE_MS}ms` }}
                  >
                    {tile + 1}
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
              ✓ Reset
            </Button>
          ) : (
            <Button variant="secondary" size="sm" onClick={shuffle} disabled={busy}>
              ↻ Shuffle
            </Button>
          )}
          <Button variant="secondary" size="icon-sm" aria-label="Leaderboard" title="Leaderboard">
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
