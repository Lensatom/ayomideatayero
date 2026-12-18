import { type RefObject, useEffect, useState } from "react";

/**
 * Returns the index of the element currently crossing a horizontal line across the viewport, `focus` of the way
 * down (0.5, the middle, by default). Elements are read from `refs.current` once on mount, so pass a stable list.
 */
export function useActiveIndex(refs: RefObject<(HTMLElement | null)[]>, focus = 0.5) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const els = refs.current.filter((el): el is HTMLElement => el !== null);
    if (els.length === 0) return;

    // A zero-height band at `focus` of the viewport: an item is "active" while it covers that line.
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const i = els.indexOf(entry.target as HTMLElement);
          if (i !== -1) setActive(i);
        }
      },
      { rootMargin: `-${focus * 100}% 0px -${(1 - focus) * 100}% 0px` },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [refs, focus]);

  return active;
}
