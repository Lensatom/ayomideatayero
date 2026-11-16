"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/app/_components/ui/button";

type Props = {
  src: string;
  size?: number;
  alt?: string;
};

type Mode = "idle" | "shuffling" | "solving";

const AUTO_RUN_TARGET_MS = 1000;
const AUTO_STEP_MIN_MS = 40;
const AUTO_STEP_MAX_MS = 75;
const MANUAL_SLIDE_MS = 150;
const DRAG_COMMIT = 0.3;
const TAP_SLOP_PX = 6;
const FADE_MS = 220;
const EASE = "cubic-bezier(0.25, 0.8, 0.35, 1)";
const CLOCK_TICK_MS = 100;
const clock = () => performance.now();

function formatTime(ms: number) {
  const totalTenths = Math.floor(ms / 100);
  const minutes = Math.floor(totalTenths / 600);
  const seconds = Math.floor((totalTenths % 600) / 10);
  const tenths = totalTenths % 10;
  return `${minutes}:${String(seconds).padStart(2, "0")}.${tenths}`;
}

const solvedBoard = (n: number) => Array.from({ length: n * n }, (_, i) => i);
const isSolved = (board: number[]) => board.every((tile, i) => tile === i);

function neighbours(index: number, n: number) {
  const row = Math.floor(index / n);
  const col = index % n;
  const result: number[] = [];
  if (row > 0) result.push(index - n);
  if (row < n - 1) result.push(index + n);
  if (col > 0) result.push(index - 1);
  if (col < n - 1) result.push(index + 1);
  return result;
}

function planShuffle(board: number[], n: number, count: number): number[] {
  const empty = n * n - 1;
  for (; ;) {
    const sim = [...board];
    let gap = sim.indexOf(empty);
    let previous = -1;
    const moves: number[] = [];
    for (let i = 0; i < count; i++) {
      const options = neighbours(gap, n).filter((p) => p !== previous);
      const next = options[Math.floor(Math.random() * options.length)];
      [sim[gap], sim[next]] = [sim[next], sim[gap]];
      moves.push(next);
      previous = gap;
      gap = next;
    }
    if (!isSolved(sim)) return moves;
  }
}

function solveShortest(start: number[], n: number, nodeLimit = 300_000): number[] | null {
  const empty = n * n - 1;
  const h = (b: number[]) => {
    let d = 0;
    for (let i = 0; i < b.length; i++) {
      const t = b[i];
      if (t === empty) continue;
      d += Math.abs(Math.floor(i / n) - Math.floor(t / n)) + Math.abs((i % n) - (t % n));
    }
    return d;
  };

  type Node = { board: number[]; gap: number; g: number; f: number; key: string };
  const heap: Node[] = [];
  const push = (node: Node) => {
    heap.push(node);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p].f <= heap[i].f) break;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      i = p;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop()!;
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      for (; ;) {
        const l = i * 2 + 1;
        const r = l + 1;
        let m = i;
        if (l < heap.length && heap[l].f < heap[m].f) m = l;
        if (r < heap.length && heap[r].f < heap[m].f) m = r;
        if (m === i) break;
        [heap[m], heap[i]] = [heap[i], heap[m]];
        i = m;
      }
    }
    return top;
  };

  const startKey = start.join(",");
  const parent = new Map<string, { prev: string; move: number } | null>([[startKey, null]]);
  const bestG = new Map<string, number>([[startKey, 0]]);
  push({ board: start, gap: start.indexOf(empty), g: 0, f: h(start), key: startKey });

  let expanded = 0;
  while (heap.length) {
    const node = pop();
    if (node.g !== bestG.get(node.key)) continue;
    if (isSolved(node.board)) {
      const moves: number[] = [];
      let k = node.key;
      for (let step = parent.get(k); step; step = parent.get(k)) {
        moves.push(step.move);
        k = step.prev;
      }
      return moves.reverse();
    }
    if (++expanded > nodeLimit) return null;
    for (const pos of neighbours(node.gap, n)) {
      const next = [...node.board];
      [next[node.gap], next[pos]] = [next[pos], next[node.gap]];
      const key = next.join(",");
      const g = node.g + 1;
      if (g >= (bestG.get(key) ?? Infinity)) continue;
      bestG.set(key, g);
      parent.set(key, { prev: node.key, move: pos });
      push({ board: next, gap: pos, g, f: g + h(next), key });
    }
  }
  return null;
}

export default function SlidingPuzzle({ src, size = 3, alt = "Sliding puzzle" }: Props) {
  const emptyTile = size * size - 1;
  const [board, setBoard] = useState(() => solvedBoard(size));
  const [mode, setMode] = useState<Mode>("idle");
  const [scrambled, setScrambled] = useState(false);
  const [userSolved, setUserSolved] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [stepMs, setStepMs] = useState(60);

  const boardRef = useRef(board);
  const pathRef = useRef<number[]>([emptyTile]);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const startedAtRef = useRef(0);

  const dragRef = useRef<{
    tile: number;
    position: number;
    ux: number;
    uy: number;
    startX: number;
    startY: number;
    tilePx: number;
    pointerId: number;
  } | null>(null);
  const [drag, setDrag] = useState<{ tile: number; offset: number } | null>(null);

  const busy = mode !== "idle";
  const whole = !scrambled && !busy;

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setElapsed(clock() - startedAtRef.current), CLOCK_TICK_MS);
    return () => clearInterval(id);
  }, [running]);

  function stopClock() {
    setRunning(false);
  }

  function slide(position: number) {
    const current = boardRef.current;
    const gap = current.indexOf(emptyTile);
    if (!neighbours(gap, size).includes(position)) return false;

    const next = [...current];
    [next[gap], next[position]] = [next[position], next[gap]];
    boardRef.current = next;
    setBoard(next);

    const path = pathRef.current;
    if (path.length >= 2 && path[path.length - 2] === position) path.pop();
    else path.push(position);
    if (isSolved(next)) pathRef.current = [position];
    return true;
  }

  function run(sequence: number[], nextMode: Mode, startDelay: number) {
    if (timerRef.current) clearTimeout(timerRef.current);
    const step = Math.round(
      Math.min(AUTO_STEP_MAX_MS, Math.max(AUTO_STEP_MIN_MS, AUTO_RUN_TARGET_MS / Math.max(1, sequence.length))),
    );
    setStepMs(step);
    setMode(nextMode);
    let i = 0;
    const tick = () => {
      if (i >= sequence.length) {
        setMode("idle");
        timerRef.current = null;
        if (nextMode === "solving" && isSolved(boardRef.current)) setScrambled(false);
        return;
      }
      slide(sequence[i++]);
      timerRef.current = setTimeout(tick, step);
    };
    timerRef.current = setTimeout(tick, startDelay);
  }

  function shuffle() {
    if (busy) return;
    stopClock();
    setElapsed(0);
    setUserSolved(false);
    const wasScrambled = scrambled;
    setScrambled(true);
    run(planShuffle(boardRef.current, size, size * size * 2 + 4), "shuffling", wasScrambled ? 0 : FADE_MS);
    gridRef.current?.focus();
  }

  function reset() {
    if (busy || !scrambled) return;
    stopClock();
    const route = solveShortest(boardRef.current, size) ?? pathRef.current.slice(0, -1).reverse();
    run(route, "solving", 0);
  }

  function playerMove(position: number) {
    if (busy || !scrambled) return;
    if (!slide(position)) return;
    const now = clock();
    if (!running) {
      startedAtRef.current = now;
      setRunning(true);
    }
    if (isSolved(boardRef.current)) {
      stopClock();
      setElapsed(now - startedAtRef.current);
      setUserSolved(true);
      setScrambled(false);
    }
  }

  function dragDistance(e: React.PointerEvent) {
    const d = dragRef.current!;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    const along = Math.min(d.tilePx, Math.max(0, dx * d.ux + dy * d.uy));
    return { along, travel: Math.hypot(dx, dy) };
  }

  function onPointerDown(e: React.PointerEvent<HTMLButtonElement>, tile: number, position: number) {
    if (busy || !scrambled || dragRef.current || (e.pointerType === "mouse" && e.button !== 0)) return;
    const g = boardRef.current.indexOf(emptyTile);
    if (!neighbours(g, size).includes(position)) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      tile,
      position,
      ux: (g % size) - (position % size),
      uy: Math.floor(g / size) - Math.floor(position / size),
      startX: e.clientX,
      startY: e.clientY,
      tilePx: (gridRef.current?.clientWidth ?? 0) / size,
      pointerId: e.pointerId,
    };
    setDrag({ tile, offset: 0 });
  }

  function onPointerMove(e: React.PointerEvent) {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.pointerId) return;
    setDrag({ tile: d.tile, offset: dragDistance(e).along });
  }

  function onPointerUp(e: React.PointerEvent) {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.pointerId) return;
    const { along, travel } = dragDistance(e);
    dragRef.current = null;
    setDrag(null);
    if (travel < TAP_SLOP_PX || along >= d.tilePx * DRAG_COMMIT) playerMove(d.position);
  }

  function onPointerCancel(e: React.PointerEvent) {
    if (dragRef.current?.pointerId !== e.pointerId) return;
    dragRef.current = null;
    setDrag(null);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const gap = board.indexOf(emptyTile);
    const row = Math.floor(gap / size);
    const col = gap % size;
    const map: Record<string, number | null> = {
      ArrowUp: row < size - 1 ? gap + size : null,
      ArrowDown: row > 0 ? gap - size : null,
      ArrowLeft: col < size - 1 ? gap + 1 : null,
      ArrowRight: col > 0 ? gap - 1 : null,
    };
    if (!(e.key in map)) return;
    e.preventDefault();
    const from = map[e.key];
    if (from !== null) playerMove(from);
  }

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
