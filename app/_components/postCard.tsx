import Image from "next/image";
import { postDate, type Post } from "@/app/(home)/_helpers/content";
import { TagList } from "@/app/_components/ui/tagList";

/** Placeholder cover tones (background + keyboard line colour), cycled per post, for posts without a `cover`. */
const COVER_TONES = [
  "bg-blue text-paper",
  "bg-orange text-paper",
  "bg-ink text-blue-soft",
  "bg-blue-soft text-blue",
  "bg-cream text-orange-deep",
];

/** Key widths per row, in key units; every row adds up to 15 (a standard 60% layout). */
const KEY_ROWS = [
  [...Array(13).fill(1), 2],
  [1.5, ...Array(12).fill(1), 1.5],
  [1.75, ...Array(11).fill(1), 2.25],
  [2.25, ...Array(10).fill(1), 2.75],
  [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25],
];

const KB = { x: 58, y: 88, width: 364, rowPitch: 27, keyHeight: 22, gap: 4 };
const UNIT = (KB.width + KB.gap) / 15;

/** Every key's rectangle, laid out once. */
const KEYS = KEY_ROWS.flatMap((row, r) => {
  let x = KB.x;
  return row.map((units) => {
    const key = { x, y: KB.y + r * KB.rowPitch, width: units * UNIT - KB.gap };
    x += units * UNIT;
    return key;
  });
});

/** A faded line drawing of a keyboard, drawn in the current text colour. */
function KeyboardIllustration() {
  return (
    <svg
      viewBox="0 0 480 300"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 size-full opacity-35"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
    >
      <g transform="rotate(-8 240 165) translate(0 6)">
        <rect x="40" y="70" width="400" height="168" rx="18" />
        {KEYS.map((k, i) => (
          <rect key={i} x={k.x} y={k.y} width={k.width} height={KB.keyHeight} rx="4" />
        ))}
      </g>
    </svg>
  );
}

export function Cover({ post, index, sizes }: { post: Post; index: number; sizes: string }) {
  return (
    <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-ink/5">
      {post.cover ? (
        <Image
          src={post.cover}
          alt=""
          fill
          sizes={sizes}
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div
          className={`absolute inset-0 transition-transform duration-500 group-hover:scale-105 ${COVER_TONES[index % COVER_TONES.length]}`}
          aria-hidden
        >
          <KeyboardIllustration />
        </div>
      )}
    </div>
  );
}

/** Date · reading time. */
export function Meta({ post }: { post: Post }) {
  return (
    <p className="flex items-center gap-2 text-sm text-ink/60">
      <time dateTime={post.date}>{postDate.format(new Date(post.date))}</time>
      {post.readingMinutes && (
        <>
          <span aria-hidden>·</span>
          <span>{post.readingMinutes} min read</span>
        </>
      )}
    </p>
  );
}

/**
 * A blog post card: cover, date · reading time, title, excerpt and tags. Used on /blogs and the home carousel.
 * `featured` lays it out across a full row (cover beside the text from md up), for when it's the only post.
 */
export function PostCard({ post, index, featured = false }: { post: Post; index: number; featured?: boolean }) {
  return (
    <article>
      <a
        href={post.href}
        className={`group flex h-full flex-col ${featured ? "md:grid md:grid-cols-2 md:items-center md:gap-10" : ""}`}
      >
        <Cover
          post={post}
          index={index}
          sizes={featured ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
        />
        <div>
          <div className={featured ? "mt-5 md:mt-0" : "mt-5"}>
            <Meta post={post} />
          </div>
          <h3
            className={`mt-2 font-bold leading-snug tracking-tight transition-colors group-hover:text-blue ${
              featured ? "text-2xl md:text-3xl" : "text-xl"
            }`}
          >
            {post.title}
          </h3>
          <p className="mt-2 leading-relaxed text-ink/75">{post.excerpt}</p>
          {post.tags && (
            <div className="mt-4">
              <TagList tags={post.tags} label="Topics" />
            </div>
          )}
        </div>
      </a>
    </article>
  );
}
