import type { Metadata } from "next";
import { Space_Grotesk, Space_Mono } from "next/font/google";
import { SiteHeader } from "./_components/siteHeader";
import { SmoothHashLinks } from "./_components/smoothHashLinks";
import { SITE } from "./_lib/site";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  weight: ["400", "700"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // Lets every relative URL below (canonical links, share images) resolve to the real domain.
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — ${SITE.jobTitle}`,
    // A page that sets `title: "Blogs"` shows as "Blogs — Ayomide Atayero".
    template: `%s — ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  openGraph: {
    type: "website",
    siteName: SITE.name,
    title: `${SITE.name} — ${SITE.jobTitle}`,
    description: SITE.description,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.name} — ${SITE.jobTitle}`,
    description: SITE.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // Lets Next.js skip the smooth scroll on page-to-page navigation; in-page jumps are handled by <SmoothHashLinks />.
      data-scroll-behavior="smooth"
      className={`${spaceGrotesk.variable} ${spaceMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SmoothHashLinks />
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
