import type { Metadata } from "next";
import { Space_Grotesk, Space_Mono } from "next/font/google";
import { SiteHeader } from "./_components/siteHeader";
import { SmoothHashLinks } from "./_components/smoothHashLinks";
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
  title: "Ayomide Atayero — Software & AI Systems Engineer",
  description:
    "Ayomide Atayero builds fast, accessible interfaces, dependable backends, and production AI systems, from retrieval and agents to evaluation.",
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
