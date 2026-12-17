/**
 * Content for the Projects, Experience, Leisure and footer sections.
 * Blog posts come from the admin app's D1 database — see app/_lib/blog.ts.
 * Everything marked TODO is placeholder text — replace it with your own.
 * Add or remove entries freely; the sections render whatever is in these arrays.
 */

export type Project = {
  title: string;
  summary: string;
  stack: string[];
  /** Live site / demo. */
  href?: string;
  /**
   * Source code. One repo shows as a plain "Code" link; several (e.g. a client and a server) open a dialog
   * listing them all.
   */
  repos?: Repo[];
  /**
   * Screenshots shown as a collage in the project panel, first one biggest (up to 3 are shown).
   * Paths are under /public, e.g. "/projects/foo/screenshot-1.png". Without any, a numbered card shows instead.
   * Plain paths fill a landscape card, cropped from the top. Give `{ src, phone: true }` for a portrait phone
   * screenshot or recording: it gets a tall card and is shown whole.
   */
  screenshots?: Screenshot[];
  /** How the screenshots are arranged in the collage; cycles through the layouts when left out. */
  layout?: CollageLayout;
};

export type CollageLayout = "cascade" | "fan" | "diagonal" | "stack" | "split";

export type Screenshot = string | { src: string; phone: true };

export type Repo = {
  /** Short name shown in the dialog, e.g. "Client" or "Server". */
  label: string;
  /** What this repo holds, in a few words. */
  description?: string;
  href: string;
};

export type Job = {
  role: string;
  company: string;
  /** e.g. "2023 — Present" */
  period: string;
  highlights: string[];
  stack: string[];
};

export type Post = {
  title: string;
  excerpt: string;
  /** ISO date, e.g. "2026-03-14" */
  date: string;
  href: string;
  readingMinutes?: number;
  /** Topics shown as chips, e.g. ["React", "Performance"]. */
  tags?: string[];
  /** Cover image URL (uploaded to R2 from the admin). Falls back to a coloured placeholder. */
  cover?: string;
};

export type Pastime = {
  title: string;
  blurb: string;
};

export type Social = {
  label: string;
  href: string;
  /** What the contact dialog shows for it, e.g. the email address or "github.com/you". */
  display?: string;
};

// `href` is the live site; the "Live" link only shows when it's set.
// TODO: add each project's tech stack, and swap the placeholder screenshots in /public/projects/<project>/ for real ones.
export const PROJECTS: Project[] = [
  {
    title: "Collaborative Editor",
    summary:
      "A collaborative document editor where several people can edit the same document at once. Edits are merged with CRDTs (conflict-free replicated data types), and a sync server relays them between everyone on the document, so concurrent changes never conflict and every copy ends up identical.",
    // The editing GIF leads: it shows the product working. The landing page and notebook list support it.
    screenshots: [
      "/projects/collaborative-editor/screenshot-2.gif",
      "/projects/collaborative-editor/screenshot-1.png",
      "/projects/collaborative-editor/screenshot-3.png",
    ],
    layout: "cascade",
    stack: [],
    href: "https://crdt-client-indol.vercel.app/",
    repos: [
      { label: "Client", description: "The editor in the browser", href: "https://github.com/Lensatom/crdt-client" },
      {
        label: "Server",
        description: "Syncs CRDT updates between collaborators",
        href: "https://github.com/Lensatom/crdt-server",
      },
    ],
  },
  {
    title: "Portfolio Website",
    summary:
      "This site. Built with Next.js and React, it pairs playful interactive sections with an AI chat that answers questions about me, grounded in my own profile through retrieval on Cloudflare Workers AI, and a blog published from a separate admin app.",
    // The AI chat leads: it's the standout feature, and its blue stands out from this section's pale background
    // (the hero shares that background, so it reads better as a smaller card).
    screenshots: [
      "/projects/portfolio-website/screenshot-2.png",
      "/projects/portfolio-website/screenshot-1.png",
      "/projects/portfolio-website/screenshot-3.png",
    ],
    // Side by side, so no shot hides another.
    layout: "split",
    stack: [],
    repos: [
      { label: "Website", description: "This site", href: "https://github.com/Lensatom/ayomideatayero" },
      {
        label: "RAG service",
        description: "Finds the parts of my profile that answer each chat question",
        href: "https://github.com/Lensatom/ayomideatayero-rag",
      },
    ],
  },
  {
    title: "Microwd",
    summary:
      "Event attendance that can't be faked. Attendees check in by scanning a QR code that keeps rotating, and the server validates every check-in, rejecting expired or forged codes, so only people actually at the event can mark themselves present.",
    screenshots: [
      "/projects/microwd/screenshot-1.jpg",
      "/projects/microwd/screenshot-2.jpg",
      // TODO: placeholder; swap for the phone screen recording of a QR check-in (screenshot-3.gif).
      { src: "/projects/microwd/screenshot-3.svg", phone: true },
    ],
    // Dashboard in the middle, the form tucked top-left, the phone in front at the bottom-right.
    layout: "diagonal",
    stack: [],
    href: "https://microwd-webapp.vercel.app/",
    repos: [
      {
        label: "Client",
        description: "The web app: organisers' dashboard and attendee check-in",
        href: "https://github.com/Lensatom/microwd-webapp",
      },
      {
        label: "Server",
        description: "Issues rotating QR codes and validates check-ins",
        href: "https://github.com/Lensatom/microwd-backend",
      },
    ],
  },
  {
    title: "Uclid",
    summary:
      "A maths game that tests how quickly you can solve simple arithmetic. Play on your own, or race other players head-to-head in multiplayer.",
    // A game in progress leads; the home page and the multiplayer room support it.
    screenshots: [
      "/projects/uclid/screenshot-2.png",
      "/projects/uclid/screenshot-1.png",
      "/projects/uclid/screenshot-3.png",
    ],
    layout: "cascade",
    stack: [],
    href: "https://uclid.vercel.app/",
    repos: [{ label: "Uclid", href: "https://github.com/Lensatom/uclid" }],
  },
];

// TODO: replace with your real work history, most recent first.
export const EXPERIENCE: Job[] = [
  {
    role: "Job title",
    company: "Company",
    period: "Year — Present",
    highlights: ["TODO: something you built or improved, with a number if you have one.", "TODO: another highlight."],
    stack: ["TypeScript", "React", "Node.js"],
  },
  {
    role: "Job title",
    company: "Company",
    period: "Year — Year",
    highlights: ["TODO: something you built or improved, with a number if you have one.", "TODO: another highlight."],
    stack: ["NestJS", "PostgreSQL", "Docker"],
  },
  {
    role: "Job title",
    company: "Company",
    period: "Year — Year",
    highlights: ["TODO: something you built or improved, with a number if you have one."],
    stack: ["JavaScript", "MongoDB"],
  },
];

/** Shared date format for posts, e.g. "14 Mar 2026". */
export const postDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

// TODO: replace with what you actually do for fun.
export const LEISURE: Pastime[] = [
  { title: "Hobby", blurb: "TODO: a sentence about it." },
  { title: "Hobby", blurb: "TODO: a sentence about it." },
  { title: "Hobby", blurb: "TODO: a sentence about it." },
  { title: "Hobby", blurb: "TODO: a sentence about it." },
];

export const SOCIALS: Social[] = [
  { label: "GitHub", href: "https://github.com/lensatom", display: "github.com/lensatom" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/lensatom/", display: "linkedin.com/in/lensatom" },
  { label: "Email", href: "mailto:atayerotommiwa@gmail.com", display: "atayerotommiwa@gmail.com" },
];

/** Email, then GitHub and LinkedIn: the order used in the header, footer and contact dialog. */
export const CONTACT_LINKS: Social[] = [
  ...SOCIALS.filter((l) => l.label === "Email"),
  ...SOCIALS.filter((l) => l.label !== "Email"),
];
