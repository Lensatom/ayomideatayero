import { type RefObject, useEffect, useRef } from "react";

type Options = {
  /** Called each time the element scrolls into view. */
  onVisible?: () => void;
  threshold?: number;
};

/**
 * Runs `onFrame(dt)` on every animation frame, but only while the element is on screen
 * and the tab is visible. `dt` is in seconds, capped at 1/30.
 */
export function useVisibleFrameLoop(
  ref: RefObject<HTMLElement | null>,
  onFrame: (dt: number) => void,
  { onVisible, threshold = 0.2 }: Options = {},
) {
  const onFrameRef = useRef(onFrame);
  const onVisibleRef = useRef(onVisible);

  useEffect(() => {
    onFrameRef.current = onFrame;
    onVisibleRef.current = onVisible;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let raf = 0;
    let last = 0;
    let visible = false;

    const frame = (t: number) => {
      const dt = Math.min(1 / 30, last ? (t - last) / 1000 : 1 / 60);
      last = t;
      onFrameRef.current(dt);
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (raf) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          onVisibleRef.current?.();
          start();
        } else {
          stop();
        }
      },
      { threshold },
    );
    io.observe(el);

    const onVisibility = () => {
      if (document.hidden) stop();
      else if (visible) start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [ref, threshold]);
}
