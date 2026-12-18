import type { Metadata } from "next";
import Link from "next/link";
import type { Post } from "@/app/(home)/_helpers/content";
import { getPublishedPosts } from "@/app/_lib/blog";
import { SITE } from "@/app/_lib/site";
import { Cover, Meta, PostCard } from "@/app/_components/postCard";
import { Container } from "@/app/_components/ui/container";
import { ArrowLeftIcon } from "@/app/_components/ui/icons";
import { TagList } from "@/app/_components/ui/tagList";

export const metadata: Metadata = {
  title: "Blogs",
  description: SITE.blogDescription,
  alternates: { canonical: "/blogs" },
  openGraph: { type: "website", url: "/blogs", title: `Blogs — ${SITE.name}`, description: SITE.blogDescription },
  twitter: { card: "summary_large_image", title: `Blogs — ${SITE.name}`, description: SITE.blogDescription },
};

/** The newest post, shown big across the top. */
function FeaturedPost({ post }: { post: Post }) {
  return (
    <article>
      <a href={post.href} className="group grid items-center gap-8 md:grid-cols-[1.3fr_1fr] md:gap-12">
        <Cover post={post} index={0} sizes="(min-width: 768px) 60vw, 100vw" />
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-blue">Latest</p>
          <h2 className="mt-3 text-3xl font-bold leading-tight tracking-tight transition-colors group-hover:text-blue sm:text-4xl">
            {post.title}
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-ink/75">{post.excerpt}</p>
          <div className="mt-5">
            <Meta post={post} />
          </div>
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

/** Every post, newest first: a featured latest post, then a grid of the rest. */
export default async function BlogsPage() {
  const [latest, ...rest] = await getPublishedPosts();

  return (
    <main className="flex-1 bg-paper py-12 md:py-16">
      <Container>
        <header className="border-b border-ink/10 pb-10">
          {/* The way back sits beside the title, where the eye starts, not at the end of a long list. */}
          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/"
              aria-label="Back home"
              title="Back home"
              className="-ml-2 grid size-11 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-ink/5 hover:text-ink sm:size-12"
            >
              <ArrowLeftIcon className="size-7 sm:size-8" />
            </Link>
            <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">Blogs</h1>
          </div>
          <p className="mt-4 max-w-xl text-lg text-ink/70">Original articles by Ayomide Atayero</p>
        </header>

        {latest ? (
          <>
            <div className="py-12">
              <FeaturedPost post={latest} />
            </div>

            {rest.length > 0 && (
              <section aria-labelledby="more-posts" className="border-t border-ink/10 pt-12">
                <h2 id="more-posts" className="font-mono text-xs font-bold uppercase tracking-widest text-ink/60">
                  More posts
                </h2>
                <div className="mt-8 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((post, i) => (
                    <PostCard key={post.href} post={post} index={i + 1} />
                  ))}
                </div>
              </section>
            )}
          </>
        ) : (
          <p className="py-16 text-lg text-ink/60">No posts yet. Check back soon.</p>
        )}
      </Container>
    </main>
  );
}
