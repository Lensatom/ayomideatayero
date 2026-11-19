"use client";

import { useEffect, useRef, useState } from "react";
import { postDate, type Post } from "../_helpers/content";

function PostCard({ post, index }: { post: Post; index: number }) {
  return (
    <li className="shrink-0 snap-start">
      <a
        href={post.href}
        className="group flex h-[22rem] w-[min(78vw,22rem)] flex-col rounded-2xl border-2 border-ink bg-paper p-6 transition-[translate,background-color] duration-300 hover:-translate-y-1.5 hover:bg-cream"
      >
        <div className="flex items-center justify-between font-mono text-xs font-bold text-ink/60">
          <time dateTime={post.date}>{postDate.format(new Date(post.date))}</time>
          <span>{String(index + 1).padStart(2, "0")}</span>
        </div>
        <h3 className="mt-6 text-2xl font-bold leading-tight tracking-tight sm:text-3xl">{post.title}</h3>
        <p className="mt-3 text-ink/75">{post.excerpt}</p>
        <span className="mt-auto font-mono text-sm font-bold">
          {post.readingMinutes ? `${post.readingMinutes} min read ` : "Read "}
          <span className="inline-block transition-transform group-hover:translate-x-1" aria-hidden>
            →
          </span>
        </span>
      </a>
    </li>
  );
}

const arrowClass =
  "absolute top-1/2 z-10 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full border-2 border-ink bg-paper text-xl transition-[scale,opacity,background-color,color] hover:scale-110 hover:bg-ink hover:text-paper disabled:pointer-events-none disabled:opacity-0";

/**
 * A row of post cards that scrolls sideways on its own (trackpad, shift + wheel, touch swipe, or the ← → buttons),
 * independent of the page's vertical scroll. Cards snap into place and the scrollbar is hidden.
 * `heading` sits on the left of the top row and `actions` (e.g. a "See all" link) on the right; the arrows sit on
 * either side of the row.
 */
export default function BlogCarousel({
  posts,
  heading,
  actions,
}: {
  posts: Post[];
  heading?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const updateEnds = () => {
    const el = trackRef.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 1);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 1);
  };

  useEffect(() => {
    updateEnds();
    const el = trackRef.current;
    if (!el) return;
    const ro = new ResizeObserver(updateEnds);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /** Scrolls by one card (its width plus the gap). */
  const step = (dir: 1 | -1) => {
    const el = trackRef.current;
    const card = el?.querySelector("li");
    if (!el || !card) return;
    el.scrollBy({ left: dir * (card.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "0")), behavior: "smooth" });
  };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>{heading}</div>
        {actions}
      </div>

      {/* Arrows sit over the left and right edges of the row, vertically centred; each hides at its end. */}
      <div className="relative mt-12">
        <button
          type="button"
          onClick={() => step(-1)}
          disabled={atStart}
          aria-label="Previous posts"
          className={`${arrowClass} -left-2 sm:-left-5`}
        >
          ←
        </button>
        <button
          type="button"
          onClick={() => step(1)}
          disabled={atEnd}
          aria-label="Next posts"
          className={`${arrowClass} -right-2 sm:-right-5`}
        >
          →
        </button>

        <ul
          ref={trackRef}
          onScroll={updateEnds}
          className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-6 overflow-x-auto px-4 py-2 [scrollbar-width:none] sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:-mx-8 lg:scroll-px-8 lg:px-8 [&::-webkit-scrollbar]:hidden"
          aria-label="Blog posts"
        >
          {posts.map((post, i) => (
            <PostCard key={i} post={post} index={i} />
          ))}
        </ul>
      </div>
    </>
  );
}
