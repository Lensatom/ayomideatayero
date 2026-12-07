export type Mode = "idle" | "shuffling" | "solving";

export const AUTO_RUN_TARGET_MS = 1000;
export const AUTO_STEP_MIN_MS = 40;
export const AUTO_STEP_MAX_MS = 75;
export const MANUAL_SLIDE_MS = 150;
export const DRAG_COMMIT = 0.3;
export const TAP_SLOP_PX = 6;
export const FADE_MS = 220;
/** Opacity of the big number over a tile that's out of place, and over one already in its right spot. */
export const NUMBER_OPACITY = 0.5;
export const NUMBER_OPACITY_PLACED = 0.15;
export const EASE = "cubic-bezier(0.25, 0.8, 0.35, 1)";
export const CLOCK_TICK_MS = 100;

export const solvedBoard = (n: number) => Array.from({ length: n * n }, (_, i) => i);
export const isSolved = (board: number[]) => board.every((tile, i) => tile === i);

export function neighbours(index: number, n: number) {
  const row = Math.floor(index / n);
  const col = index % n;
  const result: number[] = [];
  if (row > 0) result.push(index - n);
  if (row < n - 1) result.push(index + n);
  if (col > 0) result.push(index - 1);
  if (col < n - 1) result.push(index + 1);
  return result;
}

export function planShuffle(board: number[], n: number, count: number): number[] {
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

export function solveShortest(start: number[], n: number, nodeLimit = 300_000): number[] | null {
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

/**
 * Board position of the tile an arrow key should slide into the gap.
 * `null` = arrow key with no tile to move; `undefined` = not an arrow key.
 */
export function arrowKeyTarget(key: string, gap: number, n: number): number | null | undefined {
  const row = Math.floor(gap / n);
  const col = gap % n;
  switch (key) {
    case "ArrowUp":
      return row < n - 1 ? gap + n : null;
    case "ArrowDown":
      return row > 0 ? gap - n : null;
    case "ArrowLeft":
      return col < n - 1 ? gap + 1 : null;
    case "ArrowRight":
      return col > 0 ? gap - 1 : null;
    default:
      return undefined;
  }
}
