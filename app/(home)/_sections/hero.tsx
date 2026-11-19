import { SlidingPuzzle } from "../_components";
import { Button } from "@/app/_components/ui/button";

export function Hero() {
  // Fills the screen below the 3.5rem (h-14) sticky header.
  return (
    <section className="relative flex min-h-[calc(100svh-3.5rem)] items-center overflow-hidden">
      <div className="pointer-events-none absolute inset-0 opacity-[0.12]" aria-hidden />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-14 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:px-8">
        <div className="flex flex-col items-start">

          <h1 className="text-5xl font-bold leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
            Ayomide{" "}
            <span className="relative inline-block">
              <span className="absolute inset-x-[-0.15em] inset-y-0 -z-0 -rotate-1 rounded-md bg-blue" aria-hidden />
              <span className="relative text-paper">Atayero</span>
            </span>
          </h1>

          <p className="mt-6 flex items-center gap-3 font-mono text-base font-bold uppercase tracking-wider sm:text-lg">
            Fullstack Software Engineer
          </p>

          <p className="mt-8 max-w-xl text-lg leading-relaxed text-ink/80">
            I build fast, accessible interfaces and the reliable systems behind them — from
            pixel-perfect React frontends to well-tested APIs and databases that scale. I care
            about clean code, good DX, and shipping things people enjoy using.
          </p>

          <div className="mt-10 flex w-full flex-col gap-4 sm:w-auto sm:flex-row">
            <Button href="#projects" variant="primary" size="lg">
              View my work →
            </Button>
            <Button href="#contact" variant="secondary" size="lg">
              Get in touch
            </Button>
          </div>
        </div>

        <div className="flex flex-col items-center lg:items-end">
          <SlidingPuzzle src="/cat.jpg" alt="Sliding puzzle of a cat wearing a yellow shirt" />
        </div>
      </div>
    </section>
  )
}