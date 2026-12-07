import { cacheLife } from "next/cache";
import { Container } from "@/app/_components/ui/container";
import { CONTACT_LINKS } from "../_helpers/content";

/** Cached so the page can still be prerendered; refreshes daily so the year rolls over on its own. */
async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export function Footer() {
  return (
    <footer id="contact" className="bg-ink py-6 text-paper">
      <Container className="flex flex-col items-center justify-between gap-3 sm:flex-row">
        <p className="font-mono text-sm">
          {/* Space Mono draws © small and raised, like a superscript; Space Grotesk's sits on the line. */}
          <span className="font-sans">©</span> <CopyrightYear /> Ayomide Atayero
        </p>
        <ul className="flex gap-6">
          {CONTACT_LINKS.map((s) => (
            <li key={s.label}>
              <a
                href={s.href}
                {...(s.href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noreferrer" })}
                // min-h-11: a 44px-tall tap target, though the text itself stays small.
                className="inline-flex min-h-11 items-center font-mono text-sm font-bold transition-colors hover:text-blue">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </Container>
    </footer>
  );
}
