import { SectionTitle } from "@/app/_components/ui/sectionTitle";
import { ChatBox } from "../_components";

// The chat's opening answer to "Who is Ayomide Atayero?" — edit freely.
const ABOUT = [
  <>
    Ayomide Atayero is a fullstack software engineer. Ayomide builds fast, accessible interfaces and the reliable
    systems behind them, from pixel-perfect React frontends to well-tested APIs and databases that scale.
  </>,
  <>
    Ayomide cares about clean code, good developer experience, and shipping things people enjoy using. Ask me
    anything else about Ayomide below.
  </>,
];

// The scripted answer to "How does Ayomide use AI?", in Ayomide's voice — edit freely.
const PARAGRAPHS = [
  <>
    In 1986, Fred Brooks wrote an essay called No Silver Bullet. His argument was that software has two
    kinds of difficulty. Accidental complexity comes from our tools: syntax, boilerplate, build
    configs, remembering which argument goes first. Essential complexity comes from the problem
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
    <section id="ai" className="relative flex min-h-svh items-center bg-blue text-ink box-content py-12">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 md:py-18 lg:px-8">
        <SectionTitle className="text-center">About me</SectionTitle>

        <div className="mx-auto mt-16 max-w-3xl">
          <ChatBox
            intro={{ question: "Who is Ayomide Atayero?", answer: ABOUT }}
            scripted={{ "How does Ayomide use AI?": PARAGRAPHS }}
          />
        </div>
      </div>
    </section>
  );
}
