import { cacheLife } from "next/cache";
import { Container } from "@/app/_components/ui/container";
import { GitHubIcon, LinkedInIcon, MailIcon } from "@/app/_components/ui/icons";
import { CONTACT_LINKS } from "../_helpers/content";

/** Cached so the page can still be prerendered; refreshes daily so the year rolls over on its own. */
async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

/** Icon for each contact link, by label; a link without one falls back to its text. */
const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Email: MailIcon,
  GitHub: GitHubIcon,
  LinkedIn: LinkedInIcon,
};

export function Footer() {
  return (
    <footer id="contact" className="bg-ink py-6 text-paper">
      {/* Copyright on the left, icon links on the right, at every screen size. -mr-2.5 lines the last icon up with
          the page edge (its 44px tap target is wider than the icon). */}
      <Container className="flex items-center justify-between gap-4">
        <p className="font-mono text-sm">
          {/* Space Mono draws © small and raised, like a superscript; Space Grotesk's sits on the line. */}
          <span className="font-sans">©</span> <CopyrightYear /> Ayomide Atayero
        </p>
        <ul className="-mr-2.5 flex gap-1">
          {CONTACT_LINKS.map((s) => {
            const Icon = ICONS[s.label];
            return (
              <li key={s.label}>
                <a
                  href={s.href}
                  {...(s.href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noreferrer" })}
                  aria-label={s.label}
                  title={s.label}
                  // size-11: a 44px tap target around the 24px icon.
                  className="grid size-11 place-items-center rounded-full transition-colors hover:bg-paper/10 hover:text-blue"
                >
                  {Icon ? <Icon className="size-6" /> : <span className="font-mono text-sm font-bold">{s.label}</span>}
                </a>
              </li>
            );
          })}
        </ul>
      </Container>
    </footer>
  );
}
