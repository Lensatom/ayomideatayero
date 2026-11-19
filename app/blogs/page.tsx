import type { Metadata } from "next";
import Link from "next/link";
import { postDate, POSTS, type Post } from "@/app/(home)/_helpers/content";
import { Container } from "@/app/_components/ui/container";
import { SectionTitle } from "@/app/_components/ui/sectionTitle";

export const metadata: Metadata = {
  title: "Blogs — Ayomide Atayero",
  description: "Notes on building software, mostly written so I remember them.",
};

function PostRow({ post }: { post: Post }) {
  return (
    <li className="border-b-2 border-ink first:border-t-2">
      <a href={post.href} className="group grid gap-2 py-6 sm:grid-cols-[9rem_1fr_auto] sm:items-baseline sm:gap-8">
        <time dateTime={post.date} className="font-mono text-sm font-bold text-ink/60">
          {postDate.format(new Date(post.date))}
        </time>
        <div>
          <h2 className="text-xl font-bold tracking-tight transition-colors group-hover:text-blue sm:text-2xl">
            {post.title}
          </h2>
          <p className="mt-1 text-ink/75">{post.excerpt}</p>
        </div>
        <span className="font-mono text-sm font-bold whitespace-nowrap">
          {post.readingMinutes ? `${post.readingMinutes} min read ` : "Read "}
          <span className="inline-block transition-transform group-hover:translate-x-1" aria-hidden>
            →
          </span>
        </span>
      </a>
    </li>
  );
}

/** Every post, newest first. */
export default function BlogsPage() {
  const posts = [...POSTS].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <main className="flex-1 bg-sky py-16 md:py-24">
      <Container>
        <Link href="/#blog" className="group font-mono text-sm font-bold hover:underline">
          <span className="inline-block transition-transform group-hover:-translate-x-1" aria-hidden>
            ←
          </span>{" "}
          Back home
        </Link>
        <SectionTitle className="mt-10">Blogs</SectionTitle>
        <p className="mt-6 max-w-xl text-lg text-ink/80">Notes on building software, mostly written so I remember them.</p>
        <ul className="mt-12">
          {posts.map((post, i) => (
            <PostRow key={i} post={post} />
          ))}
        </ul>
      </Container>
    </main>
  );
}
