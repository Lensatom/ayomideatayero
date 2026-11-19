"use client";

import Link from "next/link";
import { useState } from "react";
import { CONTACT_LINKS } from "@/app/(home)/_helpers/content";

/** Sections of the home page (prefixed with "/" so they also work from other pages). */
const PAGE_LINKS = [
  { label: "About", href: "/#about" },
  { label: "Projects", href: "/#projects" },
  { label: "Experience", href: "/#experience" },
  { label: "Blogs", href: "/blogs" },
];

/** Off-site links; they open in a new tab (except mailto:, which opens the mail app). */
const EXTERNAL_LINKS = CONTACT_LINKS;

const linkClass = "text-sm font-medium text-ink/70 transition-colors hover:text-ink";

function Links({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      {PAGE_LINKS.map((l) => (
        <li key={l.label}>
          <Link href={l.href} onClick={onNavigate} className={linkClass}>
            {l.label}
          </Link>
        </li>
      ))}
      {EXTERNAL_LINKS.map((l) => (
        <li key={l.label}>
          <a
            href={l.href}
            onClick={onNavigate}
            {...(l.href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noreferrer" })}
            className={linkClass}
          >
            {l.label}
          </a>
        </li>
      ))}
    </>
  );
}

/**
 * Sticky top bar: name on the left, section and social links on the right (a dropdown on small screens).
 */
export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-wash/70 backdrop-blur-3xl backdrop-saturate-50">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Ayomide
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-6">
            <Links />
          </ul>
        </nav>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          className="cursor-pointer text-sm font-medium text-ink/70 hover:text-ink lg:hidden"
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Main" className="border-t border-ink/10 lg:hidden">
          <ul className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-5 sm:px-6">
            <Links onNavigate={() => setOpen(false)} />
          </ul>
        </nav>
      )}
    </header>
  );
}
