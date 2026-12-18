import { type RefObject, useEffect } from "react";

/** How far a project's screenshots drift apart at the edge of its row (|progress| = 0.5). */
const READING_SPREAD = 0.5;

/**
 * Drives the slight drift of each project's screenshots from scroll position, without re-rendering.
 *
 * For every project row, progress is how far the focus line (`focus` of the way down the viewport) is from the row's middle, in row
 * heights: 0 when the row is centred, 0.5 at the hand-off to the next or previous project. The matching panel
 * layer gets `--spread` = |progress| × READING_SPREAD, so the cards sit together when the project is centred and
 * drift apart as you scroll away from it. Switching projects is a separate, timed animation (see projectShowcase).
 */
export function useCollageSpread(
  rowRefs: RefObject<(HTMLElement | null)[]>,
  layerRefs: RefObject<(HTMLElement | null)[]>,
  focus = 0.5,
) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const middle = window.innerHeight * focus;
      rowRefs.current.forEach((row, i) => {
        const layer = layerRefs.current[i];
        if (!row || !layer) return;
        const rect = row.getBoundingClientRect();
        const progress = Math.min(0.5, Math.abs((middle - (rect.top + rect.height / 2)) / rect.height));
        layer.style.setProperty("--spread", (progress * READING_SPREAD * 2).toFixed(3));
      });
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [rowRefs, layerRefs, focus]);
}
