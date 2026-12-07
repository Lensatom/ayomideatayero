import { useEffect, useRef, useState } from "react";
import { CLOCK_TICK_MS, clock } from "../_helpers";

/** A start/stop timer that re-renders every `tickMs` while running. */
export function useStopwatch(tickMs = CLOCK_TICK_MS) {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const startedAtRef = useRef(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setElapsed(clock() - startedAtRef.current), tickMs);
    return () => clearInterval(id);
  }, [running, tickMs]);

  function start(at = clock()) {
    startedAtRef.current = at;
    setRunning(true);
  }

  /** Stops the timer; pass `at` to record the exact finish time, which is also returned. */
  function stop(at?: number) {
    setRunning(false);
    if (at === undefined) return undefined;
    const total = at - startedAtRef.current;
    setElapsed(total);
    return total;
  }

  function clear() {
    setRunning(false);
    setElapsed(0);
  }

  return { elapsed, running, start, stop, clear };
}
