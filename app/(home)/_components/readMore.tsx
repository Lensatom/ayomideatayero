"use client";

import { useEffect, useRef, useState } from "react";

/** Characters shown before a plain-text reply is cut behind "Read more...". */
const PREVIEW_CHARS = 320;

/**
 * Splits a plain-text reply into paragraphs and, if it's longer than `budget` characters, a shorter preview
 * cut at a word boundary. `preview` is null when the whole text already fits.
 */
export function splitPreview(text: string, budget = PREVIEW_CHARS) {
  const full = text.split(/\n{2,}/).filter((p) => p.trim());
  if (text.length <= budget) return { full, preview: null };

  const preview: string[] = [];
  let left = budget;
  for (const p of full) {
    if (p.length <= left) {
      preview.push(p);
      left -= p.length;
      continue;
    }
    const cut = p.slice(0, left).replace(/\s+\S*$/, "");
    if (cut) preview.push(`${cut}…`);
    break;
  }
  return { full, preview };
}

const toggleClass = "cursor-pointer font-bold hover:underline";

/**
 * Shows `preview` with a bold inline "Read more..." after its last word; clicking swaps in `full`, ending with
 * "See less". The height eases between the two. With no `preview`, `full` is shown as is.
 */
export default function ReadMore({
  full,
  preview,
  className = "space-y-3",
}: {
  full: React.ReactNode[];
  preview: React.ReactNode[] | null;
  /** Classes for the paragraph stack (spacing etc.). */
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const innerRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();
  const hasPreview = preview !== null;

  // Track the content's height so the wrapper can transition to it whenever the shown text changes.
  useEffect(() => {
    const el = innerRef.current;
    if (!el || !hasPreview) return;
    const ro = new ResizeObserver(() => setHeight(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [hasPreview]);

  const shown = preview && !open ? preview : full;

  const paragraphs = (
    <div ref={innerRef} className={className}>
      {shown.map((p, i) => (
        <p key={i} className="whitespace-pre-wrap break-words">
          {p}
          {preview && i === shown.length - 1 && (
            <>
              {" "}
              <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className={toggleClass}>
                {open ? "See less" : "Read more..."}
              </button>
            </>
          )}
        </p>
      ))}
    </div>
  );

  if (!preview) return paragraphs;

  return (
    <div
      className="overflow-hidden transition-[height] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
      style={{ height }}
    >
      {paragraphs}
    </div>
  );
}
