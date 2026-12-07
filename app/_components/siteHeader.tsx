"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CONTACT_LINKS } from "@/app/(home)/_helpers/content";
import { CloseIcon, MenuIcon } from "./ui/icons";

/** Sections of the home page (prefixed with "/" so they also work from other pages). */
const PAGE_LINKS = [
  { label: "About", href: "/#about" },
  { label: "Projects", href: "/#projects" },
  { label: "Blogs", href: "/blogs" },
];

/** Off-site links; they open in a new tab (except mailto:, which opens the mail app). */
const EXTERNAL_LINKS = CONTACT_LINKS;

// At least 44px tall (min-h-11), so the links are easy to tap on phones.
const linkClass =
  "inline-flex min-h-11 items-center text-sm font-medium text-ink/70 transition-colors hover:text-ink lg:min-h-0";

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

/** Ignore scroll movements smaller than this (px), so trackpad jitter doesn't flicker the header. */
const SCROLL_THRESHOLD = 8;
/** Within this distance of the top (px), the header always shows. */
const TOP_ZONE = 56;

/** True while the header should be hidden: after scrolling down, until the next scroll up. */
function useHiddenOnScrollDown() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (y <= TOP_ZONE) {
        setHidden(false);
        lastY = y;
        return;
      }
      const delta = y - lastY;
      if (Math.abs(delta) < SCROLL_THRESHOLD) return;
      setHidden(delta > 0);
      lastY = y;
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return hidden;
}

/**
 * Sticky top bar: name on the left, section and social links on the right (a dropdown on small screens).
 * Slides out of view when scrolling down and back in when scrolling up.
 */
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const hidden = useHiddenOnScrollDown() && !open;

  return (
    <header
      className={`sticky top-0 z-50 border-b border-ink/10 bg-wash/70 backdrop-blur-3xl backdrop-saturate-50 transition-transform duration-300 ease-out ${
        hidden ? "-translate-y-full" : "translate-y-0"
      }`}
    >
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
          aria-label={open ? "Close menu" : "Open menu"}
          className="-mr-2.5 grid size-11 cursor-pointer place-items-center rounded-full text-ink/70 transition-colors hover:bg-ink/5 hover:text-ink lg:hidden"
        >
          {open ? <CloseIcon className="size-6" /> : <MenuIcon />}
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Main" className="border-t border-ink/10 lg:hidden">
          <ul className="mx-auto flex w-full max-w-6xl flex-col px-4 py-3 sm:px-6">
            <Links onNavigate={() => setOpen(false)} />
          </ul>
        </nav>
      )}
    </header>
  );
}
