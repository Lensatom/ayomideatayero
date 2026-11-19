import Image from "next/image";
import { postDate, type Post } from "@/app/(home)/_helpers/content";
import { TagList } from "@/app/_components/ui/tagList";

/** Placeholder cover tones, cycled per post, for posts without a `cover`. */
const COVER_TONES = ["bg-blue", "bg-orange", "bg-ink", "bg-blue-soft", "bg-cream"];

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
          className={`bg-dots absolute inset-0 opacity-90 transition-transform duration-500 group-hover:scale-105 ${COVER_TONES[index % COVER_TONES.length]}`}
          aria-hidden
        />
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

/** A blog post card: cover, date · reading time, title, excerpt and tags. Used on /blogs and the home carousel. */
export function PostCard({ post, index }: { post: Post; index: number }) {
  return (
    <article>
      <a href={post.href} className="group flex h-full flex-col">
        <Cover post={post} index={index} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
        <div className="mt-5">
          <Meta post={post} />
        </div>
        <h3 className="mt-2 text-xl font-bold leading-snug tracking-tight transition-colors group-hover:text-blue">
          {post.title}
        </h3>
        <p className="mt-2 leading-relaxed text-ink/75">{post.excerpt}</p>
        {post.tags && (
          <div className="mt-4">
            <TagList tags={post.tags} label="Topics" />
          </div>
        )}
      </a>
    </article>
  );
}
