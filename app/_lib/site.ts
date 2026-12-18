import { SOCIALS } from "@/app/(home)/_helpers/content";

/**
 * Who the site is about and where it lives: one place for the search metadata, sitemap, robots.txt, share images
 * and structured data to read from.
 */
export const SITE = {
  url: "https://ayomideatayero.com",
  name: "Ayomide Atayero",
  jobTitle: "Software & AI Systems Engineer",
  description:
    "Ayomide Atayero builds fast, accessible interfaces, dependable backends, and production AI systems, from retrieval and agents to evaluation.",
  blogDescription: "Original articles by Ayomide Atayero",
} as const;

/** Profiles that belong to the same person (GitHub, LinkedIn): tells search engines they're all one identity. */
export const SAME_AS = SOCIALS.filter((s) => s.href.startsWith("https://")).map((s) => s.href);

/** An absolute URL on the site, for structured data (which needs full URLs). */
export const absoluteUrl = (path = "/") => new URL(path, SITE.url).toString();

/**
 * JSON for a <script type="application/ld+json">. `<` is escaped so text from a post can't close the script tag
 * early (the approach the Next.js JSON-LD guide recommends).
 */
export const jsonLd = (data: object) => JSON.stringify(data).replace(/</g, "\\u003c");

/** The site's owner, as structured data. Referenced by id from articles, so it's described once. */
export const PERSON_ID = absoluteUrl("/#person");

export const personJsonLd = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: SITE.name,
  url: SITE.url,
  jobTitle: SITE.jobTitle,
  description: SITE.description,
  // A real photo lets search engines show a face with the name (a knowledge panel, image results).
  image: absoluteUrl("/ayomide.jpg"),
  sameAs: SAME_AS,
  knowsAbout: [
    "Software engineering",
    "Frontend development",
    "Backend development",
    "AI systems",
    "Retrieval-augmented generation",
    "AI agents",
    "LLM evaluation",
    "TypeScript",
    "React",
    "Next.js",
    "Node.js",
    "Python",
  ],
};
