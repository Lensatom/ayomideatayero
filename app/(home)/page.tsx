import type { Metadata } from "next";
import { SITE, absoluteUrl, jsonLd, personJsonLd } from "@/app/_lib/site";
import { About, Blogs, Experience, Footer, Hero, Projects, Stacks } from "./_sections";

export const metadata: Metadata = {
  // The page's one official address, so search engines don't split its ranking across URL variants. (No
  // openGraph here: a page's openGraph replaces the layout's whole object, share image included.)
  alternates: { canonical: "/" },
};

/** Who this site belongs to, for search engines: ties the name to the site and to the GitHub and LinkedIn profiles. */
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    { ...personJsonLd, mainEntityOfPage: absoluteUrl("/") },
    {
      "@type": "WebSite",
      "@id": absoluteUrl("/#website"),
      url: SITE.url,
      name: SITE.name,
      description: SITE.description,
      publisher: { "@id": personJsonLd["@id"] },
    },
    {
      "@type": "ProfilePage",
      "@id": absoluteUrl("/#profile"),
      url: SITE.url,
      name: `${SITE.name} — ${SITE.jobTitle}`,
      mainEntity: { "@id": personJsonLd["@id"] },
      isPartOf: { "@id": absoluteUrl("/#website") },
    },
  ],
};

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />
      <Hero />
      <Stacks />
      <About />
      <Projects />
      {/* <Experience /> */}
      <Blogs />
      <Footer />
    </main>
  );
}
