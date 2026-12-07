"use client";

import { useRef } from "react";
import { CloseIcon } from "@/app/_components/ui/icons";
import type { Repo } from "../_helpers/content";

// min-h-11: a 44px-tall tap target, though the text itself stays small.
const linkClass =
  "inline-flex min-h-11 cursor-pointer items-center font-mono text-sm font-bold underline decoration-2 underline-offset-4 hover:text-blue";

/**
 * The project's "Code" link. With one repo it links straight to it; with several (a client and a server, say) it
 * opens a dialog listing each one. The native <dialog> traps focus and closes on Escape; clicking the backdrop
 * closes it too.
 */
export default function RepoLinks({ title, repos }: { title: string; repos: Repo[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  if (repos.length === 0) return null;
  if (repos.length === 1) {
    return (
      <a href={repos[0].href} target="_blank" rel="noreferrer" className={linkClass}>
        Code ↗
      </a>
    );
  }

  return (
    <>
      <button type="button" onClick={() => dialogRef.current?.showModal()} className={linkClass}>
        Code ({repos.length})
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={`${slug(title)}-repos`}
        // A click that lands on the dialog element itself (not its content) is a click on the backdrop.
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-lg border border-ink/10 bg-white p-0 text-ink shadow-xl shadow-ink/10 backdrop:bg-ink/15"
      >
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-gray-500">Source code</p>
              <h4 id={`${slug(title)}-repos`} className="mt-1 text-2xl font-bold tracking-tight">
                {title}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close"
              className="-mr-1 -mt-1 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-ink/60 transition-colors hover:bg-wash hover:text-ink"
            >
              <CloseIcon />
            </button>
          </div>

          <ul className="mt-5 flex flex-col gap-2">
            {repos.map((repo) => (
              <li key={repo.label}>
                <a
                  href={repo.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between gap-4 rounded-md border border-ink/10 bg-white px-4 py-3 transition-colors hover:border-blue hover:bg-wash"
                >
                  <span>
                    <span className="block font-bold transition-colors group-hover:text-blue">{repo.label}</span>
                    {repo.description && <span className="block text-sm text-ink/70">{repo.description}</span>}
                  </span>
                  <span
                    aria-hidden
                    className="text-lg transition-[translate,color] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue"
                  >
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
