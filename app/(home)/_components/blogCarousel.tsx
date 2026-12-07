"use client";

import { useEffect, useRef, useState } from "react";
import { PostCard } from "@/app/_components/postCard";
import type { Post } from "../_helpers/content";

function CarouselItem({ post, index, only }: { post: Post; index: number; only: boolean }) {
  // A lone post takes the whole row rather than sitting in one narrow column with empty space beside it.
  return (
    <li className={only ? "w-full" : "w-[min(78vw,22rem)] shrink-0 snap-start"}>
      <PostCard post={post} index={index} featured={only} />
    </li>
  );
}

/**
 * A row of post cards that scrolls sideways on its own (trackpad, shift + wheel, touch swipe), independent of the
 * page's vertical scroll. Cards snap into place, the scrollbar is hidden, and dots underneath show and set the
 * position. `heading` sits on the left of the top row and `actions` (e.g. a "See all" link) on the right.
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
  /** Scroll positions the row can actually stop at: each card's start, capped at the end of the row. */
  const [stops, setStops] = useState<number[]>([]);
  const [active, setActive] = useState(0);

  const updateActive = () => {
    const el = trackRef.current;
    if (!el || stops.length === 0) return;
    let nearest = 0;
    stops.forEach((x, i) => {
      if (Math.abs(x - el.scrollLeft) < Math.abs(stops[nearest] - el.scrollLeft)) nearest = i;
    });
    setActive(nearest);
  };

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const measure = () => {
      const max = el.scrollWidth - el.clientWidth;
      const cards = Array.from(el.children) as HTMLElement[];
      const first = cards[0]?.offsetLeft ?? 0;
      // Once the remaining cards all fit, the row can't scroll further, so later cards share the last stop.
      const next = [...new Set(cards.map((c) => Math.min(Math.round(c.offsetLeft - first), Math.max(0, Math.round(max)))))];
      setStops(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [posts.length]);

  const goTo = (i: number) => trackRef.current?.scrollTo({ left: stops[i], behavior: "smooth" });

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>{heading}</div>
        {actions}
      </div>

      <ul
        ref={trackRef}
        onScroll={updateActive}
        className="mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Blog posts"
      >
        {posts.map((post, i) => (
          <CarouselItem key={i} post={post} index={i} only={posts.length === 1} />
        ))}
      </ul>

      {/* One dot per stop; the active one stretches into a pill. Hidden when everything already fits. */}
      {stops.length > 1 && (
        <div className="mt-8 flex justify-center gap-2">
          {stops.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Go to post ${i + 1}`}
              aria-current={i === active}
              className={`h-2 cursor-pointer rounded-full transition-[width,background-color] duration-300 ${
                i === active ? "w-6 bg-ink" : "w-2 bg-ink/25 hover:bg-ink/50"
              }`}
            />
          ))}
        </div>
      )}
    </>
  );
}
