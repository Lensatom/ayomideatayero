"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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
  "inline-flex min-h-11 items-center text-sm font-medium text-ink/70 transition-colors hover:text-ink md:min-h-0";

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

  // Tell the page whether the bar is showing, so sticky things (the projects collage on phones) can sit below it.
  useEffect(() => {
    document.documentElement.dataset.header = hidden ? "hidden" : "shown";
  }, [hidden]);
  const close = () => setOpen(false);

  // Close the menu whenever the route changes (back/forward, or a link outside the menu).
  const pathname = usePathname();
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpen(false);
  }

  // While open: Escape closes it, the page behind can't scroll, and in-page jumps (/#projects) close it too.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onHash = () => setOpen(false);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    window.addEventListener("hashchange", onHash);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("hashchange", onHash);
    };
  }, [open]);

  return (
    <>
    <header
      className={`sticky top-0 z-50 border-b border-ink/10 bg-wash/70 backdrop-blur-3xl backdrop-saturate-50 transition-transform duration-300 ease-out ${
        hidden ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Ayomide
        </Link>

        {/* Inline links from tablet width (md) up; the drawer below md. */}
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-6">
            <Links />
          </ul>
        </nav>

        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label="Open menu"
          className="-mr-2.5 grid size-11 cursor-pointer place-items-center rounded-full text-ink/70 transition-colors hover:bg-ink/5 hover:text-ink md:hidden"
        >
          <MenuIcon />
        </button>
      </div>

    </header>

    {/* Mobile menu: a drawer that slides over the page from the right. Kept outside <header>, whose
        backdrop blur and transform would otherwise trap this fixed element inside the bar. */}
    <div className={`fixed inset-0 z-[60] md:hidden ${open ? "" : "pointer-events-none"}`} inert={!open}>
      <div
        onClick={close}
        className={`absolute inset-0 bg-ink/30 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
        aria-hidden
      />
      <nav
        id="mobile-nav"
        aria-label="Main"
        className={`absolute inset-y-0 right-0 flex w-72 max-w-[85vw] flex-col border-l border-ink/10 bg-paper shadow-xl transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex h-14 shrink-0 items-center justify-end px-4 sm:px-6">
          <button
            type="button"
            onClick={close}
            aria-label="Close menu"
            className="-mr-2.5 grid size-11 cursor-pointer place-items-center rounded-full text-ink/70 transition-colors hover:bg-ink/5 hover:text-ink"
          >
            <CloseIcon className="size-6" />
          </button>
        </div>
        <ul className="flex flex-col overflow-y-auto px-6 pb-6">
          <Links onNavigate={close} />
        </ul>
      </nav>
    </div>
    </>
  );
}
