import Link from "next/link";
import { Container } from "@/app/_components/ui/container";
import { BlogCarousel } from "../_components";
import { getPublishedPosts } from "@/app/_lib/blog";

/** How many posts the home-page carousel shows; the rest are on /blogs. */
const CAROUSEL_LIMIT = 8;

export async function Blogs() {
  const posts = await getPublishedPosts();
  if (posts.length === 0) return null;

  return (
    <section id="blog" className="bg-paper py-20 md:py-28">
      <Container>
        <BlogCarousel
          posts={posts.slice(0, CAROUSEL_LIMIT)}
          heading={
            <h2 className="text-4xl font-bold leading-none tracking-tight sm:text-6xl">Blogs</h2>
          }
          actions={
            <Link
              href="/blogs"
              className="font-bold underline hover:underline"
            >
              See all
            </Link>
          }
        />
      </Container>
    </section>
  );
}
