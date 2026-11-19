import { Container } from "@/app/_components/ui/container";
import { SectionTitle } from "@/app/_components/ui/sectionTitle";
import { TagList } from "@/app/_components/ui/tagList";
import { EXPERIENCE, type Job } from "../_helpers/content";

function JobEntry({ job }: { job: Job }) {
  return (
    <li className="relative pb-12 pl-8 last:pb-0 sm:pl-10">
      <span
        className="absolute -left-[9px] top-1.5 size-4 rounded-full border-2 border-ink bg-blue"
        aria-hidden
      />
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
        <h3 className="text-xl font-bold tracking-tight sm:text-2xl">
          {job.role} <span className="text-blue">· {job.company}</span>
        </h3>
        <p className="shrink-0 font-mono text-sm font-bold text-ink/60">{job.period}</p>
      </div>
      <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-ink/80 marker:text-blue">
        {job.highlights.map((h, i) => (
          <li key={i}>{h}</li>
        ))}
      </ul>
      <div className="mt-4">
        <TagList tags={job.stack} />
      </div>
    </li>
  );
}

export function Experience() {
  return (
    <section id="experience" className="bg-paper py-20 md:py-28">
      <Container>
        <SectionTitle>Work experience</SectionTitle>
        <ol className="mt-14 max-w-3xl border-l-2 border-ink">
          {EXPERIENCE.map((job, i) => (
            <JobEntry key={i} job={job} />
          ))}
        </ol>
      </Container>
    </section>
  );
}
