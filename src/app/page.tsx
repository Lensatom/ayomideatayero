import SlidingPuzzle from "@/app/components/slidingPuzzle";

const stack = ["TypeScript", "React", "Next.js", "Node.js", "PostgreSQL"];

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="relative flex flex-1 items-center overflow-hidden border-b-4 border-ink">
        <div className="bg-dots pointer-events-none absolute inset-0 opacity-[0.12]" aria-hidden />

        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-14 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:px-8">
          <div className="flex flex-col items-start">


            <h1 className="text-5xl font-bold leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
              Ayomide{" "}
              <span className="relative inline-block">
                <span className="absolute inset-x-[-0.15em] bottom-[0.08em] top-[0.45em] -z-0 -rotate-1 bg-yellow" aria-hidden />
                <span className="relative">Atayero</span>
              </span>
            </h1>

            <p className="mt-6 flex items-center gap-3 font-mono text-base font-bold uppercase tracking-wider sm:text-lg">
              <span className="h-1 w-10 bg-ink" aria-hidden />
              Fullstack Engineer
            </p>

            <p className="mt-8 max-w-xl text-lg leading-relaxed text-ink/80">
              I build fast, accessible interfaces and the reliable systems behind them — from
              pixel-perfect React frontends to well-tested APIs and databases that scale. I care
              about clean code, good DX, and shipping things people enjoy using.
            </p>

            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Tech stack">
              {stack.map((item) => (
                <li
                  key={item}
                  className="rounded-full bg-ink/[0.06] px-3 py-1 font-mono text-xs font-medium text-ink/80 sm:text-sm"
                >
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-10 flex w-full flex-col gap-4 sm:w-auto sm:flex-row">
              <a
                href="#projects"
                className="border-4 border-ink bg-yellow px-7 py-3.5 text-center text-lg font-bold shadow-brutal transition-all hover:-translate-x-1 hover:-translate-y-1 hover:shadow-brutal-lg active:translate-x-1 active:translate-y-1 active:shadow-none"
              >
                View my work →
              </a>
              <a
                href="#contact"
                className="border-4 border-ink bg-white px-7 py-3.5 text-center text-lg font-bold shadow-brutal transition-all hover:-translate-x-1 hover:-translate-y-1 hover:bg-ink hover:text-yellow hover:shadow-brutal-lg active:translate-x-1 active:translate-y-1 active:shadow-none"
              >
                Get in touch
              </a>
            </div>
          </div>

          <div className="flex flex-col items-center lg:items-end">
            <p className="mb-4 self-center rotate-2 font-mono text-sm font-bold text-ink/70 lg:self-end lg:pr-4">
              psst… shuffle me ↓
            </p>
            <SlidingPuzzle src="/cat.jpg" alt="Sliding puzzle of a cat wearing a yellow shirt" />
          </div>
        </div>
      </section>
    </main>
  );
}
