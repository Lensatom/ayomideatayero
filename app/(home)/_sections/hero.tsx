import { ContactDialog, SlidingPuzzle } from "../_components";
import { Button } from "@/app/_components/ui/button";

export function Hero() {
  // Fills the screen below the 3.5rem (h-14) sticky header.
  return (
    <section className="relative flex min-h-[calc(100svh-3.5rem)] items-center overflow-hidden">
      <div className="pointer-events-none absolute inset-0 opacity-[0.12]" aria-hidden />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-14 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:px-8">
        <div className="flex flex-col items-start">

          <h1 className="self-center text-center lg:self-auto lg:text-left text-5xl font-bold leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
            <span className="block lg:inline">Ayomide</span>{" "}
            <span className="relative inline-block">
              {/* Reaches just below the line, so the tail of the "y" ends right on the highlight's bottom edge. */}
              <span
                className="absolute inset-x-[-0.15em] top-0 -bottom-[0.09em] -z-0 -rotate-1 rounded-md bg-blue"
                aria-hidden
              />
              <span className="relative text-paper">Atayero</span>
            </span>
          </h1>

          <p className="mt-6 flex items-center gap-3 self-center lg:self-auto text-lg font-bold tracking-wider sm:text-lg">
            Software &amp; AI Systems Engineer
          </p>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-ink/80 self-center text-center lg:self-auto lg:text-left">
            I work across the stack. On the frontend, I make interfaces that are fast and easy to use. On the backend, I design the APIs and data systems that power them. In AI, I build retrieval pipelines, agents and the evals that keep them grounded.
          </p>

          <div className="mt-10 flex w-full flex-col gap-4 sm:w-auto sm:flex-row self-center lg:self-auto">
            <Button href="#projects" variant="primary" size="lg">
              View my work →
            </Button>
            <ContactDialog />
          </div>
        </div>

        <div className="flex flex-col items-center lg:items-end">
          <SlidingPuzzle src="/ayomide.jpg" alt="Sliding puzzle of a portrait of Ayomide Atayero" />
        </div>
      </div>
    </section>
  )
}