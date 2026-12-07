import { BallCourt, BucketTally } from "../_components";

export function Stacks() {
  return (
    <section
      id="stack"
      className="relative flex min-h-svh flex-col overflow-hidden bg-paper text-ink"
    >
      <BallCourt>
        <div className="absolute flex flex-col items-center justify-center w-full h-full top-50vh">
          <span className="relative z-10 mt-40 inline-block -rotate-1 rounded-sm bg-blue px-3 text-xl font-bold text-paper">
            <span className="inline-block rotate-1">
              Let&apos;s just say
            </span>
          </span>
          <div className="relative">
            <h2 className="relative z-10 text-6xl font-bold leading-none tracking-tight sm:text-8xl text-black">I know ball</h2>
            {/* data-court-ceiling: the balls drop in below this line, not over the heading. */}
            <div data-court-ceiling className="absolute inset-x-0 top-full mt-5 flex justify-center">
              <BucketTally />
            </div>
          </div>
        </div>
      </BallCourt>
    </section>
  )
}