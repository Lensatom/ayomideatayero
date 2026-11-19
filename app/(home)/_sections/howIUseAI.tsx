import { SectionTitle } from "@/app/_components/ui/sectionTitle";
import { ChatBox, ReadMore } from "../_components";

// Draft essay in Ayomide's voice — edit freely.
const PARAGRAPHS = [
  <>
    In 1986, Fred Brooks wrote an essay called <em>No Silver Bullet</em>. His argument was that software has two
    kinds of difficulty. <strong>Accidental complexity</strong> comes from our tools: syntax, boilerplate, build
    configs, remembering which argument goes first. <strong>Essential complexity</strong> comes from the problem
    itself: what the system should do, how its parts fit together, and what happens when the real world doesn&apos;t
    behave.
  </>,
  <>
    Brooks predicted that no single tool would ever give us a tenfold productivity jump, because tools can only
    remove the accidental part. The essential part is the job. Nearly forty years later, AI is the most convincing
    silver-bullet candidate we&apos;ve seen, and I think Brooks&apos;s split is still the clearest way to use it well.
  </>,
  <>
    So that&apos;s how I divide the work. I hand AI the accidental complexity: scaffolding a component, writing the
    fifth variation of a test, translating an error message, sketching a first draft of an API I&apos;ve never used.
    It&apos;s fast, tireless, and good enough to react to, which is often all I need.
  </>,
  <>
    I keep the essential complexity for myself: understanding what the user actually needs, choosing the data model,
    deciding what to leave out, and reading every line before it ships. AI can suggest an answer; it can&apos;t be
    accountable for it. If I can&apos;t explain why a piece of code is right, it doesn&apos;t get merged, whoever wrote
    it.
  </>,
  <>
    The result isn&apos;t that I write less code. It&apos;s that more of my attention goes to the parts that matter.
    The chat on this page is a small example: an AI that answers questions about me, built with clear limits on what
    it&apos;s allowed to say. Try it.
  </>,
];

export function HowIUseAI() {
  return (
    // Exactly one viewport tall on desktop; the essay is clipped behind "Read more..." and the section grows once it's expanded.
    <section id="ai" className="relative bg-blue text-ink lg:h-svh lg:has-[[data-expanded]]:h-auto">
      <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-20 sm:px-6 md:py-28 lg:h-full lg:grid-cols-[1.15fr_1fr] lg:grid-rows-[minmax(0,1fr)] lg:gap-16 lg:px-8 lg:py-16">
        <article className="flex min-h-0 max-w-prose flex-col">
          <SectionTitle tone="paper">How I use AI</SectionTitle>
          <ReadMore className="mt-8 max-h-[55svh] lg:max-h-none lg:flex-1" fadeClass="from-blue">
            <div className="space-y-5 text-lg leading-relaxed text-ink">
              {PARAGRAPHS.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </ReadMore>
        </article>

        <div>
          <ChatBox />
        </div>
      </div>
    </section>
  );
}
