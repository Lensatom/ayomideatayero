import { useEffect, useRef, useState } from "react";
import { AUTO_RUN_TARGET_MS, AUTO_STEP_MAX_MS, AUTO_STEP_MIN_MS, type Mode } from "../_helpers";

/** Plays a list of moves one at a time, paced so the whole run takes about AUTO_RUN_TARGET_MS. */
export function useMovePlayback(apply: (move: number) => void) {
  const [mode, setMode] = useState<Mode>("idle");
  const [stepMs, setStepMs] = useState(60);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  function play(sequence: number[], nextMode: Exclude<Mode, "idle">, startDelay: number, onDone?: () => void) {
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
        onDone?.();
        return;
      }
      apply(sequence[i++]);
      timerRef.current = setTimeout(tick, step);
    };
    timerRef.current = setTimeout(tick, startDelay);
  }

  return { mode, busy: mode !== "idle", stepMs, play };
}
