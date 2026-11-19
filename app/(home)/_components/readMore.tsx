"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Clips its children to whatever height the parent layout gives it (`className` sets that) and, only when the
 * content doesn't fit, fades the bottom edge and shows a "Read more..." toggle that expands it in place.
 * Sets `data-expanded` on itself so ancestors can relax their own height with `has-[[data-expanded]]:`.
 */
export default function ReadMore({
  children,
  className = "",
  fadeClass = "from-paper",
}: {
  children: React.ReactNode;
  /** Height constraints for the collapsed state, e.g. "max-h-[50svh] lg:max-h-none lg:flex-1". */
  className?: string;
  /** Tailwind `from-*` class matching the background, for the bottom fade. */
  fadeClass?: string;
}) {
  const clipRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [overflowing, setOverflowing] = useState(false);

  useEffect(() => {
    const clip = clipRef.current;
    const content = contentRef.current;
    if (!clip || !content || expanded) return;
    const measure = () => setOverflowing(content.scrollHeight > clip.clientHeight + 1);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(clip);
    ro.observe(content);
    return () => ro.disconnect();
  }, [expanded]);

  const collapse = () => {
    setExpanded(false);
    clipRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };

  return (
    <div data-expanded={expanded || undefined} className={`flex min-h-0 flex-col ${expanded ? "" : className}`}>
      <div ref={clipRef} className={`relative min-h-0 flex-1 ${expanded ? "" : "overflow-hidden"}`}>
        <div ref={contentRef}>{children}</div>
        {!expanded && overflowing && (
          <div
            className={`pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t ${fadeClass} to-transparent`}
            aria-hidden
          />
        )}
      </div>
      {(overflowing || expanded) && (
        <button
          type="button"
          onClick={expanded ? collapse : () => setExpanded(true)}
          aria-expanded={expanded}
          className="mt-4 cursor-pointer self-start font-mono text-sm font-bold underline decoration-2 underline-offset-4 hover:text-paper"
        >
          {expanded ? "Show less" : "Read more..."}
        </button>
      )}
    </div>
  );
}
