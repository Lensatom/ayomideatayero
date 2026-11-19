import { type RefObject, useRef } from "react";
import { type Pointer, type PointerState, SAMPLE_MS, clock } from "../_helpers";

/** Keeps a short, rolling history of pointer positions relative to an element, for velocity estimates. */
export function usePointerSamples(ref: RefObject<HTMLElement | null>) {
  const pointer = useRef<PointerState>({ active: false, samples: [] });

  function localPoint(e: React.PointerEvent): Pointer {
    const rect = ref.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top, t: clock() };
  }

  function record(e: React.PointerEvent, active: boolean) {
    pointer.current.active = active;
    pointer.current.samples.push(localPoint(e));
  }

  /** Starts a fresh history from this event. */
  function restart(e: React.PointerEvent) {
    pointer.current.samples = [localPoint(e)];
    pointer.current.active = true;
  }

  function clear() {
    pointer.current.active = false;
    pointer.current.samples = [];
  }

  /** Drops samples older than SAMPLE_MS. */
  function prune(now = clock()) {
    pointer.current.samples = pointer.current.samples.filter((s) => now - s.t <= SAMPLE_MS);
  }

  return { pointer, record, restart, clear, prune };
}
