"use client";

import { useRef, useState } from "react";
import { Button } from "@/app/_components/ui/button";
import { CloseIcon } from "@/app/_components/ui/icons";
import { CONTACT_LINKS, type Social } from "../_helpers/content";

/** How long "Copied" shows after copying the email address. */
const COPIED_MS = 1800;

/** Links still set to the "#" placeholder in content.ts are left out. */
const CONTACTS = CONTACT_LINKS.filter((c) => c.href && c.href !== "#");

const isEmail = (c: Social) => c.href.startsWith("mailto:");

function ContactRow({ contact }: { contact: Social }) {
  const [copied, setCopied] = useState(false);
  const email = isEmail(contact);
  const shown = contact.display ?? (email ? contact.href.replace(/^mailto:/, "") : contact.label);

  async function copy() {
    try {
      await navigator.clipboard.writeText(shown);
      setCopied(true);
      setTimeout(() => setCopied(false), COPIED_MS);
    } catch {}
  }

  return (
    <li className="flex items-stretch gap-2">
      <a
        href={contact.href}
        {...(email ? {} : { target: "_blank", rel: "noreferrer" })}
        className="group flex min-w-0 flex-1 items-center justify-between gap-3 rounded-md border border-ink/10 bg-white px-4 py-3 transition-colors hover:border-blue hover:bg-wash"
      >
        <span className="min-w-0">
          <span className="block text-sm font-bold text-ink/60">{contact.label}</span>
          {/* Never cut off: on a narrow phone an email address wraps just after the "@". */}
          <span className="block font-bold [overflow-wrap:anywhere] transition-colors group-hover:text-blue">
            {email && shown.includes("@") ? (
              <>
                {shown.slice(0, shown.indexOf("@") + 1)}
                <wbr />
                {shown.slice(shown.indexOf("@") + 1)}
              </>
            ) : (
              shown
            )}
          </span>
        </span>
        <span
          aria-hidden
          className="text-lg transition-[translate,color] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue"
        >
          ↗
        </span>
      </a>
      {email && (
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? "Email address copied" : "Copy email address"}
          className="shrink-0 cursor-pointer rounded-md border border-ink/10 bg-white px-3 font-mono text-xs font-bold transition-colors hover:border-blue hover:bg-wash hover:text-blue"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      )}
    </li>
  );
}

/**
 * The hero's "Get in touch" button, and the dialog of contact details it opens. The native <dialog> traps focus
 * and closes on Escape; clicking the backdrop closes it too.
 */
export default function ContactDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <>
      <Button variant="secondary" size="lg" onClick={() => dialogRef.current?.showModal()}>
        Get in touch
      </Button>

      <dialog
        ref={dialogRef}
        aria-labelledby="contact-title"
        // A click that lands on the dialog element itself (not its content) is a click on the backdrop.
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-lg border border-ink/10 bg-white p-0 text-ink shadow-xl shadow-ink/10 backdrop:bg-ink/15"
      >
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="contact-title" className="text-2xl font-bold tracking-tight">
                Get in touch
              </h2>
              <p className="mt-1 text-sm text-ink/70">
                Got a project, a role or just a question? I&apos;d love to hear from you.
              </p>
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
            {CONTACTS.map((contact) => (
              <ContactRow key={contact.label} contact={contact} />
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}
