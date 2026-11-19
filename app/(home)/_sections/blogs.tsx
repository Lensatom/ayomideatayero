import Link from "next/link";
import { Container } from "@/app/_components/ui/container";
import { SectionTitle } from "@/app/_components/ui/sectionTitle";
import { BlogCarousel } from "../_components";
import { POSTS } from "../_helpers/content";

/** How many posts the home-page carousel shows; the rest are on /blogs. */
const CAROUSEL_LIMIT = 8;

export function Blogs() {
  return (
    <section id="blog" className="bg-sky py-20 md:py-28">
      <Container>
        <BlogCarousel
          posts={POSTS.slice(0, CAROUSEL_LIMIT)}
          heading={
            <>
              <SectionTitle>Blogs</SectionTitle>
              <p className="mt-6 max-w-xl text-lg text-ink/80">
                Notes on building software, mostly written so I remember them.
              </p>
            </>
          }
          actions={
            <Link
              href="/blogs"
              className="group inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 font-mono text-sm font-bold text-paper transition-[scale] hover:scale-105"
            >
              See all
              <span className="inline-block transition-transform group-hover:translate-x-1" aria-hidden>
                →
              </span>
            </Link>
          }
        />
      </Container>
    </section>
  );
}
