import { type RefObject, useEffect, useRef, useState } from "react";

type Size = { w: number; h: number };

/** Tracks an element's client size. `onResize` fires before state updates, with the new size. */
export function useElementSize(ref: RefObject<HTMLElement | null>, onResize?: (next: Size) => void) {
  const [size, setSize] = useState<Size>({ w: 0, h: 0 });
  const onResizeRef = useRef(onResize);

  useEffect(() => {
    onResizeRef.current = onResize;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const next = { w: el.clientWidth, h: el.clientHeight };
      onResizeRef.current?.(next);
      setSize(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);

  return size;
}
