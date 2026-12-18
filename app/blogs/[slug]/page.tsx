import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getPublishedPost, getPublishedPosts } from "@/app/_lib/blog";
import { PERSON_ID, SITE, absoluteUrl, jsonLd, personJsonLd } from "@/app/_lib/site";
import { Meta } from "@/app/_components/postCard";
import { Container } from "@/app/_components/ui/container";
import { ArrowLeftIcon } from "@/app/_components/ui/icons";
import { TagList } from "@/app/_components/ui/tagList";

/** Cache Components needs at least one param to validate the route; it 404s like any unknown slug. */
const PLACEHOLDER_SLUG = "__no-posts__";

export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: PLACEHOLDER_SLUG }];
}

export async function generateMetadata({ params }: PageProps<"/blogs/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) return { title: "Post not found", robots: { index: false } };
  return {
    // The root layout's template adds " — Ayomide Atayero".
    title: post.title,
    description: post.excerpt,
    keywords: post.tags,
    authors: [{ name: SITE.name, url: SITE.url }],
    alternates: { canonical: post.href },
    // The share image comes from ./opengraph-image.tsx (the post's title on a branded card).
    openGraph: {
      type: "article",
      url: post.href,
      title: post.title,
      description: post.excerpt,
      publishedTime: post.date,
      modifiedTime: post.updatedAt,
      authors: [SITE.url],
      tags: post.tags,
    },
    // card is repeated: a page's twitter object replaces the layout's whole object.
    twitter: { card: "summary_large_image", title: post.title, description: post.excerpt },
  };
}

async function Article({ params }: { params: PageProps<"/blogs/[slug]">["params"] }) {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) notFound();

  // Tells search engines this is an article, who wrote it and when, which can earn richer search results.
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    url: absoluteUrl(post.href),
    mainEntityOfPage: absoluteUrl(post.href),
    datePublished: post.date,
    dateModified: post.updatedAt,
    keywords: post.tags,
    image: absoluteUrl(`${post.href}/opengraph-image`),
    author: personJsonLd,
    publisher: { "@id": PERSON_ID },
    isPartOf: { "@type": "Blog", "@id": absoluteUrl("/blogs#blog"), name: `Blogs — ${SITE.name}`, url: absoluteUrl("/blogs") },
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />
      <header className="mx-auto max-w-3xl">
        <Meta post={post} />
        <h1 className="mt-3 text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl">{post.title}</h1>
        {post.excerpt && <p className="mt-5 text-xl leading-relaxed text-ink/70">{post.excerpt}</p>}
        {post.tags && (
          <div className="mt-6">
            <TagList tags={post.tags} label="Topics" />
          </div>
        )}
      </header>

      {post.cover && (
        <div className="relative mx-auto mt-10 aspect-[16/9] max-w-4xl overflow-hidden rounded-2xl bg-ink/5">
          <Image src={post.cover} alt="" fill priority sizes="(min-width: 896px) 896px, 100vw" className="object-cover" />
        </div>
      )}

      {/* Written by the site owner in the admin editor. */}
      <div className="post-body mx-auto mt-12 max-w-3xl" dangerouslySetInnerHTML={{ __html: post.html }} />
    </article>
  );
}

function ArticleSkeleton() {
  return (
    <div className="mx-auto max-w-3xl animate-pulse" aria-label="Loading post">
      <div className="h-4 w-40 rounded bg-ink/10" />
      <div className="mt-4 h-12 w-4/5 rounded bg-ink/10" />
      <div className="mt-6 h-6 w-3/5 rounded bg-ink/10" />
      <div className="mt-12 space-y-3">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="h-4 rounded bg-ink/10" />
        ))}
      </div>
    </div>
  );
}

export default function BlogPostPage(props: PageProps<"/blogs/[slug]">) {
  return (
    <main className="flex-1 bg-paper py-12 md:py-16">
      <Container>
        <div className="mx-auto mb-10 max-w-3xl">
          <Link
            href="/blogs"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink/70 transition-colors hover:text-ink"
          >
            <ArrowLeftIcon className="size-4" />
            All posts
          </Link>
        </div>
        <Suspense fallback={<ArticleSkeleton />}>
          <Article params={props.params} />
        </Suspense>
      </Container>
    </main>
  );
}
