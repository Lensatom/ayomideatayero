import { type RefObject, useEffect, useRef } from "react";
import { type Body, SPAWN_GAP_MS, type World, createBody, launchBody } from "../_helpers";

/**
 * Holds the physics bodies and drops them into the court one by one the first time `spawn` is called.
 * `spawnTop` gives the height (court pixels) they appear at, e.g. just under a heading so they don't cover it.
 */
export function useBallBodies(count: number, world: RefObject<World>, spawnTop: () => number = () => 0) {
  const bodies = useRef<Body[]>(Array.from({ length: count }, createBody));

  const spawned = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  function spawn() {
    if (spawned.current) return;
    spawned.current = true;
    bodies.current.forEach((b, i) => {
      timers.current.push(setTimeout(() => launchBody(b, world.current, spawnTop()), i * SPAWN_GAP_MS));
    });
  }

  return { bodies, spawn };
}
