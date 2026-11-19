import { type RefObject, useRef } from "react";
import { type Body, throwBody, velocityOf } from "../_helpers";
import type { usePointerSamples } from "./usePointerSamples";

type Options = {
  courtRef: RefObject<HTMLElement | null>;
  bodies: RefObject<Body[]>;
  pointer: ReturnType<typeof usePointerSamples>;
  radius: () => number;
};

/** Picking a ball up and throwing it with the pointer's release velocity. */
export function useBallGrab({ courtRef, bodies, pointer, radius }: Options) {
  const grabbed = useRef<{ index: number; pointerId: number } | null>(null);

  function grab(e: React.PointerEvent<HTMLElement>, index: number) {
    if (grabbed.current || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.preventDefault();
    courtRef.current?.setPointerCapture(e.pointerId);
    grabbed.current = { index, pointerId: e.pointerId };
    pointer.restart(e);
    courtRef.current?.classList.add("cursor-grabbing");
  }

  function release(e: React.PointerEvent) {
    const held = grabbed.current;
    if (!held || held.pointerId !== e.pointerId) return;
    pointer.record(e, e.pointerType === "mouse");
    const v = velocityOf(pointer.pointer.current.samples);
    throwBody(bodies.current[held.index], v, radius());
    grabbed.current = null;
    courtRef.current?.classList.remove("cursor-grabbing");
  }

  return { grabbed, grab, release };
}
