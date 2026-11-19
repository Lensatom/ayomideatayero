import { Container } from "@/app/_components/ui/container";
import { SectionTitle } from "@/app/_components/ui/sectionTitle";
import { POSTS, type Post } from "../_helpers/content";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function PostRow({ post }: { post: Post }) {
  return (
    <li className="border-b-2 border-ink first:border-t-2">
      <a
        href={post.href}
        className="group grid gap-2 py-6 sm:grid-cols-[9rem_1fr_auto] sm:items-baseline sm:gap-8"
      >
        <time dateTime={post.date} className="font-mono text-sm font-bold text-ink/60">
          {dateFormat.format(new Date(post.date))}
        </time>
        <div>
          <h3 className="text-xl font-bold tracking-tight transition-colors group-hover:text-blue sm:text-2xl">
            {post.title}
          </h3>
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

export function Blogs() {
  return (
    <section id="blog" className="bg-sky py-20 md:py-28">
      <Container>
        <SectionTitle>Blog</SectionTitle>
        <p className="mt-6 max-w-xl text-lg text-ink/80">Notes on building software, mostly written so I remember them.</p>
        <ul className="mt-12">
          {POSTS.map((post, i) => (
            <PostRow key={i} post={post} />
          ))}
        </ul>
      </Container>
    </section>
  );
}
