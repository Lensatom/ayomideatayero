import { type RefObject, useRef } from "react";
import {
  SUBSTEPS,
  type Tech,
  type World,
  aimAtHoop,
  clock,
  geometryFor,
  radiusFor,
  rescaleBodies,
  stepWorld,
} from "../_helpers";
import { useBallBodies } from "./useBallBodies";
import { useBallGrab } from "./useBallGrab";
import { useBuckets } from "./useBuckets";
import { useElementSize } from "./useElementSize";
import { usePointerSamples } from "./usePointerSamples";
import { useVisibleFrameLoop } from "./useVisibleFrameLoop";

/**
 * Wires the court's size, physics loop, pointer input and scoring together. Balls first appear just below the
 * bottom of `ceilingRef` (e.g. the section heading), so they fall in under it rather than over it.
 */
export function useBallCourt(balls: Tech[], ceilingRef?: RefObject<HTMLElement | null>) {
  const courtRef = useRef<HTMLDivElement>(null);
  const ballEls = useRef<(HTMLDivElement | null)[]>([]);
  const world = useRef<World>({ w: 0, h: 0, r: 28 });

  const spawnTop = () => {
    const court = courtRef.current?.getBoundingClientRect();
    const ceiling = ceilingRef?.current?.getBoundingClientRect();
    return court && ceiling ? ceiling.bottom - court.top + 8 : 0;
  };
  const { bodies, spawn } = useBallBodies(balls.length, world, spawnTop);
  const pointer = usePointerSamples(courtRef);
  const { grabbed, grab, release } = useBallGrab({
    courtRef,
    bodies,
    pointer,
    radius: () => world.current.r,
  });
  const { netRef, score, flash, recordBucket } = useBuckets();
  /** True while the current press started on a ball, so its click doesn't also fire a shot. */
  const pressedBall = useRef(false);

  const size = useElementSize(courtRef, (next) => {
    rescaleBodies(bodies.current, world.current, next);
    world.current = { ...next, r: radiusFor(next.w) };
  });

  useVisibleFrameLoop(
    courtRef,
    (dt) => {
      pointer.prune();
      for (let i = 0; i < SUBSTEPS; i++) {
        const now = clock();
        stepWorld(bodies.current, world.current, grabbed.current?.index ?? null, pointer.pointer.current, dt / SUBSTEPS, now, (index) =>
          recordBucket(balls[index].name, now),
        );
      }
      const r = world.current.r;
      bodies.current.forEach((b, i) => {
        const el = ballEls.current[i];
        if (!el) return;
        el.style.opacity = b.live ? "1" : "0";
        el.style.transform = `translate3d(${b.x - r}px, ${b.y - r}px, 0) rotate(${b.angle}rad)`;
      });
    },
    { onVisible: spawn },
  );

  function shoot() {
    const { w, h, r } = world.current;
    const g = geometryFor(w, h, r);
    const candidates = bodies.current.filter(
      (b, i) => b.live && grabbed.current?.index !== i && b.x < g.rimX1 - r,
    );
    if (!candidates.length) return;
    aimAtHoop(candidates[Math.floor(Math.random() * candidates.length)], g, r);
  }

  const r = radiusFor(size.w);

  return {
    courtRef,
    ballEls,
    netRef,
    size,
    score,
    flash,
    r,
    geo: geometryFor(size.w, size.h, r),
    onBallPointerDown: (e: React.PointerEvent<HTMLElement>, index: number) => {
      pressedBall.current = true;
      grab(e, index);
    },
    sectionHandlers: {
      onPointerDownCapture: () => {
        pressedBall.current = false;
      },
      onClick: () => {
        if (!pressedBall.current) shoot();
      },
    },
    courtHandlers: {
      onPointerMove: (e: React.PointerEvent) =>
        pointer.record(e, e.pointerType === "mouse" || grabbed.current !== null),
      onPointerLeave: () => {
        if (!grabbed.current) pointer.clear();
      },
      onPointerUp: release,
      onPointerCancel: release,
    },
  };
}
