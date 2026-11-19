/**
 * Content for the Projects, Experience, Blog, Leisure and footer sections.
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
  /** Screenshot shown in the sticky panel, e.g. "/projects/foo.png" (put the file in /public). Falls back to a placeholder. */
  image?: string;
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
  /** Cover image, e.g. "/blog/foo.jpg" in /public. Falls back to a coloured placeholder. */
  cover?: string;
};

export type Pastime = {
  title: string;
  blurb: string;
};

export type Social = { label: string; href: string };

// TODO: replace with your real projects.
export const PROJECTS: Project[] = [
  {
    title: "Project title",
    summary: "TODO: one or two sentences on what it does, who it's for, and the result it had.",
    stack: ["Next.js", "TypeScript", "PostgreSQL"],
    href: "#",
    repo: "#",
  },
  {
    title: "Project title",
    summary: "TODO: one or two sentences on what it does, who it's for, and the result it had.",
    stack: ["React", "NestJS", "Redis"],
    href: "#",
  },
  {
    title: "Project title",
    summary: "TODO: one or two sentences on what it does, who it's for, and the result it had.",
    stack: ["Node.js", "GraphQL", "AWS"],
    repo: "#",
  },
  {
    title: "Project title",
    summary: "TODO: one or two sentences on what it does, who it's for, and the result it had.",
    stack: ["Vite", "Tailwind CSS", "Prisma"],
    href: "#",
    repo: "#",
  },
  {
    title: "Project title",
    summary: "TODO: one or two sentences on what it does, who it's for, and the result it had.",
    stack: ["Docker", "Azure", "MongoDB"],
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

// TODO: replace with your real posts (or link to your blog platform).
export const POSTS: Post[] = [
  {
    title: "Post title",
    excerpt: "TODO: a one-line hook for the post.",
    date: "2026-01-01",
    href: "#",
    readingMinutes: 5,
    tags: ["React", "Performance"],
  },
  {
    title: "Post title",
    excerpt: "TODO: a one-line hook for the post.",
    date: "2026-01-01",
    href: "#",
    readingMinutes: 7,
    tags: ["AI", "Workflow"],
  },
  {
    title: "Post title",
    excerpt: "TODO: a one-line hook for the post.",
    date: "2026-01-01",
    href: "#",
    readingMinutes: 4,
    tags: ["Node.js", "APIs"],
  },
  {
    title: "Post title",
    excerpt: "TODO: a one-line hook for the post.",
    date: "2026-01-01",
    href: "#",
    readingMinutes: 6,
    tags: ["TypeScript"],
  },
  {
    title: "Post title",
    excerpt: "TODO: a one-line hook for the post.",
    date: "2026-01-01",
    href: "#",
    readingMinutes: 3,
    tags: ["Career"],
  },
  {
    title: "Post title",
    excerpt: "TODO: a one-line hook for the post.",
    date: "2026-01-01",
    href: "#",
    readingMinutes: 8,
    tags: ["PostgreSQL", "Databases"],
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
