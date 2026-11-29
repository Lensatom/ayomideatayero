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
  /** Source code. */
  repo?: string;
  /**
   * Screenshots shown as a collage in the project panel, first one biggest (up to 3 are shown).
   * Paths are under /public, e.g. "/projects/foo/screenshot-1.png". Without any, a numbered card shows instead.
   */
  screenshots?: string[];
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

export type Social = { label: string; href: string };

// TODO: add each project's tech stack, replace the "#" links with the real URLs (href = live site,
// repo = source code), and swap the placeholder screenshots in /public/projects/<project>/ for real ones.
export const PROJECTS: Project[] = [
  {
    title: "CRDT Client",
    summary:
      "A collaborative document editor where several people can edit the same document at once. Edits are merged with CRDTs (conflict-free replicated data types), so concurrent changes never conflict and every copy of the document ends up identical.",
    screenshots: [
      "/projects/crdt-client/screenshot-1.svg",
      "/projects/crdt-client/screenshot-2.svg",
      "/projects/crdt-client/screenshot-3.svg",
    ],
    stack: [],
    href: "#",
    repo: "#",
  },
  {
    title: "CRDT Server",
    summary:
      "The backend behind the CRDT editor. It syncs CRDT updates between everyone working on a document, so simultaneous edits merge cleanly and all collaborators stay in step without conflicts.",
    screenshots: [
      "/projects/crdt-server/screenshot-1.svg",
      "/projects/crdt-server/screenshot-2.svg",
      "/projects/crdt-server/screenshot-3.svg",
    ],
    stack: [],
    repo: "#",
  },
  {
    title: "Microwd Client",
    summary:
      "Event attendance that can't be faked. Attendees check in by scanning a QR code that keeps rotating, so a screenshot or forwarded code is useless and only people actually at the event can mark themselves present.",
    screenshots: [
      "/projects/microwd-client/screenshot-1.svg",
      "/projects/microwd-client/screenshot-2.svg",
      "/projects/microwd-client/screenshot-3.svg",
    ],
    stack: [],
    href: "#",
    repo: "#",
  },
  {
    title: "Microwd Server",
    summary:
      "The backend for Microwd. It issues the rotating QR codes and validates every check-in, rejecting expired or forged codes so the attendance record reflects who was really there.",
    screenshots: [
      "/projects/microwd-server/screenshot-1.svg",
      "/projects/microwd-server/screenshot-2.svg",
      "/projects/microwd-server/screenshot-3.svg",
    ],
    stack: [],
    repo: "#",
  },
  {
    title: "Uclid",
    summary:
      "A maths game that tests how quickly you can solve simple arithmetic. Play on your own, or race other players head-to-head in multiplayer.",
    screenshots: [
      "/projects/uclid/screenshot-1.svg",
      "/projects/uclid/screenshot-2.svg",
      "/projects/uclid/screenshot-3.svg",
    ],
    stack: [],
    href: "#",
    repo: "#",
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

// TODO: your real links.
/** Link to your CV (e.g. "/resume.pdf" in /public). TODO: set it. */
export const RESUME_HREF = "#";

export const SOCIALS: Social[] = [
  { label: "GitHub", href: "#" },
  { label: "LinkedIn", href: "#" },
  { label: "Email", href: "#" },
];

/** Email, GitHub, LinkedIn, then Resume: the order used in the header and footer. */
export const CONTACT_LINKS: Social[] = [
  ...SOCIALS.filter((l) => l.label === "Email"),
  ...SOCIALS.filter((l) => l.label !== "Email"),
  { label: "Resume", href: RESUME_HREF },
];
