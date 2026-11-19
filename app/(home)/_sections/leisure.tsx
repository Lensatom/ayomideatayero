import { Container } from "@/app/_components/ui/container";
import { SectionTitle } from "@/app/_components/ui/sectionTitle";
import { LEISURE } from "../_helpers/content";

/** Each card is pinned at a slightly different angle, like notes on a board. */
const TILTS = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2"];
const STRIPES = ["bg-blue", "bg-orange", "bg-ink", "bg-blue-soft"];

export function Leisure() {
  return (
    <section id="leisure" className="overflow-hidden bg-paper py-20 md:py-28">
      <Container>
        <SectionTitle>Off the clock</SectionTitle>
        <p className="mt-6 max-w-xl text-lg text-ink/80">What I get up to when I&apos;m not shipping.</p>
        <ul className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {LEISURE.map((item, i) => (
            <li
              key={i}
              className={`overflow-hidden rounded-lg border-2 border-ink bg-wash shadow-brutal transition-transform duration-200 hover:rotate-0 hover:scale-[1.03] ${TILTS[i % TILTS.length]}`}
            >
              <div className={`h-3 border-b-2 border-ink ${STRIPES[i % STRIPES.length]}`} aria-hidden />
              <div className="p-5">
                <h3 className="text-xl font-bold tracking-tight">{item.title}</h3>
                <p className="mt-2 leading-relaxed text-ink/80">{item.blurb}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
