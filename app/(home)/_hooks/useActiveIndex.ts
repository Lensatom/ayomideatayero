import { type RefObject, useEffect, useState } from "react";

/**
 * Returns the index of the element currently crossing the vertical middle of the viewport.
 * Elements are read from `refs.current` once on mount, so pass a stable list.
 */
export function useActiveIndex(refs: RefObject<(HTMLElement | null)[]>) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const els = refs.current.filter((el): el is HTMLElement => el !== null);
    if (els.length === 0) return;

    // A zero-height band at 50% of the viewport: an item is "active" while it covers the middle line.
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const i = els.indexOf(entry.target as HTMLElement);
          if (i !== -1) setActive(i);
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [refs]);

  return active;
}
