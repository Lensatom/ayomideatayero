"use client";

import Image from "next/image";
import { useRef } from "react";
import { TagList } from "@/app/_components/ui/tagList";
import type { Project } from "../_helpers/content";
import { useActiveIndex } from "../_hooks";

const pad = (n: number) => String(n).padStart(2, "0");

/** Placeholder tones, cycled per project, for projects without an `image`. */
const PLACEHOLDER_TONES = [
  "bg-blue text-paper",
  "bg-orange text-ink",
  "bg-ink text-paper",
  "bg-sky text-ink",
  "bg-cream text-ink",
];

function ProjectLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="font-mono text-sm font-bold underline decoration-2 underline-offset-4 hover:text-blue"
    >
      {children} ↗
    </a>
  );
}

/** The project's screenshot, or a numbered placeholder card when there isn't one. */
function ProjectVisual({ project, index, sizes }: { project: Project; index: number; sizes: string }) {
  if (project.image) {
    return <Image src={project.image} alt={project.title} fill sizes={sizes} className="object-cover" />;
  }
  return (
    <div className={`relative grid size-full place-items-center ${PLACEHOLDER_TONES[index % PLACEHOLDER_TONES.length]}`}>
      <div className="bg-dots absolute inset-0 opacity-15" aria-hidden />
      <span className="relative font-mono text-[7rem] font-bold leading-none tracking-tighter sm:text-[9rem]">
        {pad(index + 1)}
      </span>
    </div>
  );
}

/**
 * Sticky image panel. Every project is a stacked layer, higher index on top. Layers up to the active one are
 * revealed (clip-path inset 0), later ones are clipped away to the bottom edge, so scrolling down wipes the next
 * image up over the current one and scrolling back up wipes it down again.
 */
function StickyPanel({ projects, active }: { projects: Project[]; active: number }) {
  return (
    <div className="sticky top-[25vh] h-[50vh]">
      <div className="relative size-full overflow-hidden rounded-2xl border-2 border-ink bg-paper shadow-brutal-lg">
        {projects.map((project, i) => (
          <div
            key={i}
            aria-hidden={i !== active}
            className="absolute inset-0 transition-[clip-path] duration-700 ease-[cubic-bezier(0.7,0,0.2,1)]"
            style={{ zIndex: i, clipPath: i <= active ? "inset(0 0 0 0)" : "inset(100% 0 0 0)" }}
          >
            <div
              className="relative size-full transition-transform duration-1000 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
              style={{ transform: i === active ? "scale(1)" : "scale(1.12)" }}
            >
              <ProjectVisual project={project} index={i} sizes="(min-width: 1024px) 50vw, 0px" />
            </div>
          </div>
        ))}

        {/* Counter + title badge, re-keyed so it replays its entrance on every switch.
        <div className="absolute bottom-4 left-4 z-[100] flex items-center gap-3 rounded-full border-2 border-ink bg-paper py-1.5 pl-1.5 pr-4 shadow-brutal">
          <span className="rounded-full bg-ink px-2.5 py-0.5 font-mono text-xs font-bold text-paper">
            {pad(active + 1)} / {pad(projects.length)}
          </span>
          <span key={active} className="chat-bubble-in text-sm font-bold">
            {projects[active]?.title}
          </span>
        </div> */}
      </div>
    </div>
  );
}

export default function ProjectShowcase({ projects }: { projects: Project[] }) {
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const active = useActiveIndex(itemRefs);

  return (
    <div className="mt-14 lg:grid lg:grid-cols-2 lg:gap-16">
      <ol className="flex flex-col gap-16 lg:gap-0">
        {projects.map((project, i) => (
          <li
            key={i}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            className={`flex flex-col justify-center transition-opacity duration-500 lg:min-h-[80vh] ${i === active ? "lg:opacity-100" : "lg:opacity-25"
              }`}
          >
            {/* Below lg there's no sticky panel, so each project shows its own image inline. */}
            <div className="relative mb-6 aspect-[4/3] overflow-hidden rounded-2xl border-2 border-ink shadow-brutal lg:hidden">
              <ProjectVisual project={project} index={i} sizes="(min-width: 1024px) 0px, 100vw" />
            </div>

            <span className="font-mono text-sm font-bold text-blue">{pad(i + 1)}</span>
            <h3 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">{project.title}</h3>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink/80">{project.summary}</p>
            <div className="mt-5">
              <TagList tags={project.stack} />
            </div>
            {(project.href || project.repo) && (
              <div className="mt-5 flex gap-5">
                {project.href && <ProjectLink href={project.href}>Live</ProjectLink>}
                {project.repo && <ProjectLink href={project.repo}>Code</ProjectLink>}
              </div>
            )}
          </li>
        ))}
      </ol>

      {/*
        Each project row is 80vh with its text centred, and the panel is 50vh stuck at 25vh (the screen's centre).
        Padding the column by the difference, (80vh - 50vh) / 2 = 15vh, at both ends makes the panel start centred
        on the first project and finish centred on the last, instead of starting at the top and drifting down.
      */}
      <div className="hidden py-[15vh] lg:block">
        <StickyPanel projects={projects} active={active} />
      </div>
    </div>
  );
}
