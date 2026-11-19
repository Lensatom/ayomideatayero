"use client";

import { useLayoutEffect, useRef } from "react";
import { useBucketCount } from "../_hooks";

const MARK_GAP = 11;
const MARK_H = 40;
const GROUP_W = MARK_GAP * 3;
const GROUP_BOX = GROUP_W + 12;
const GROUP_GAP = 20;
const GROUPS_PER_ROW = 5;
const SLATE_ROWS = 6;
/** Marks on one slate before it's banked as "+N" and wiped: 6 rows of 5 groups of 5 = 150. */
const SLATE_SIZE = GROUPS_PER_ROW * 5 * SLATE_ROWS;
const SLIDE_MS = 350;
const SLIDE_EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";

/** Small, stable wobble so the marks look hand-drawn rather than ruled. */
const wobble = (i: number, spread: number) => (((i * 37) % 7) - 3) * (spread / 3);

function drawIn(el: SVGPathElement | null) {
  el?.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 260, easing: "ease-out" });
}

function TallyGroup({ start, count }: { start: number; count: number }) {
  return (
    <svg
      width={GROUP_BOX}
      height={MARK_H + 8}
      viewBox={`-6 -4 ${GROUP_BOX} ${MARK_H + 8}`}
      fill="none"
      strokeLinecap="round"
      strokeWidth={4}
      className="overflow-visible"
    >
      {Array.from({ length: Math.min(count, 4) }, (_, k) => {
        const i = start + k;
        const x = k * MARK_GAP;
        return (
          <path
            key={i}
            ref={drawIn}
            d={`M${x + wobble(i, 1.5)},${wobble(i + 3, 2)} L${x - wobble(i + 1, 1.5)},${MARK_H - wobble(i + 5, 2)}`}
            stroke="var(--blue)"
            pathLength={1}
            strokeDasharray={1}
          />
        );
      })}
      {count === 5 && (
        <path
          ref={drawIn}
          d={`M-5,${MARK_H * 0.78} L${GROUP_W + 5},${MARK_H * 0.22}`}
          stroke="var(--orange)"
          pathLength={1}
          strokeDasharray={1}
        />
      )}
    </svg>
  );
}

function popIn(el: HTMLElement | null) {
  el?.animate(
    [
      { transform: "scale(1.6)", opacity: 0 },
      { transform: "scale(1)", opacity: 1 },
    ],
    {
      duration: 400,
      easing: "cubic-bezier(0.3, 1.5, 0.5, 1)",
    },
  );
}

/**
 * FLIP: animates every `[data-glide]` element from where it was to where it is now whenever `dep`
 * changes, so re-centring after a new group glides instead of jumping. Changing `resetKey`
 * forgets old positions (used when the slate is wiped, so nothing glides from the old layout).
 */
function useGlideOnReflow(dep: number, resetKey: number) {
  const rowRef = useRef<HTMLDivElement>(null);
  const last = useRef<{ key: number; rects: Map<string, DOMRect> }>({ key: resetKey, rects: new Map() });

  useLayoutEffect(() => {
    const items = Array.from(rowRef.current?.querySelectorAll<HTMLElement>("[data-glide]") ?? []);
    const previous = last.current.key === resetKey ? last.current.rects : new Map<string, DOMRect>();
    const rects = new Map<string, DOMRect>();
    for (const el of items) {
      const id = el.dataset.glide!;
      const rect = el.getBoundingClientRect();
      rects.set(id, rect);
      const before = previous.get(id);
      if (!before) continue;
      const dx = before.left - rect.left;
      const dy = before.top - rect.top;
      if (!dx && !dy) continue;
      el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], {
        duration: SLIDE_MS,
        easing: SLIDE_EASE,
      });
    }
    last.current = { key: resetKey, rects };
  }, [dep, resetKey]);

  return rowRef;
}

/**
 * The bucket count as hand-drawn tally marks, grouped in fives. Once a slate fills up
 * (SLATE_SIZE marks), it's banked as "+150", "+300"… (one running total) and a fresh slate starts.
 * The "+N" takes the first slot on the slate, and the groups wrap after it.
 */
export default function BucketTally() {
  const score = useBucketCount();
  const banked = score > 0 ? Math.floor((score - 1) / SLATE_SIZE) * SLATE_SIZE : 0;
  const onSlate = score - banked;
  const groups = Math.ceil(onSlate / 5);
  const rowRef = useGlideOnReflow(groups, banked);

  if (!score) {
    return <p className="text-sm font-bold tracking-[0.2em] text-ink/50">Click anywhere to shoot</p>;
  }

  return (
    <div
      ref={rowRef}
      key={`slate-${banked}`}
      className="flex flex-wrap items-center justify-center gap-y-2 opacity-35"
      style={{ columnGap: GROUP_GAP, maxWidth: GROUPS_PER_ROW * GROUP_BOX + (GROUPS_PER_ROW - 1) * GROUP_GAP }}
      aria-hidden
    >
      {banked > 0 && (
        <span
          ref={popIn}
          data-glide="bank"
          className="flex items-center text-4xl font-bold leading-none tracking-tight text-blue"
          style={{ height: MARK_H + 8 }}
        >
          +{banked}
        </span>
      )}
      {Array.from({ length: groups }, (_, g) => (
        <div key={g} data-glide={`g${g}`}>
          <TallyGroup start={banked + g * 5} count={Math.min(5, onSlate - g * 5)} />
        </div>
      ))}
    </div>
  );
}
