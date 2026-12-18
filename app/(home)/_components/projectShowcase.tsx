"use client";

import Image from "next/image";
import { useRef } from "react";
import { TagList } from "@/app/_components/ui/tagList";
import type { CollageLayout, Project } from "../_helpers/content";
import { useActiveIndex, useCollageSpread, useMediaQuery } from "../_hooks";
import RepoLinks from "./repoLinks";

const pad = (n: number) => String(n).padStart(2, "0");

/** Placeholder tones, cycled per project, for projects without screenshots. */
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
      // min-h-11: a 44px-tall tap target, though the text itself stays small.
      className="inline-flex min-h-11 items-center font-mono text-sm font-bold underline decoration-2 underline-offset-4 hover:text-blue"
    >
      {children} ↗
    </a>
  );
}

/**
 * One screenshot's place in an arrangement, measured from the panel's centre: `x`/`w` in % of the panel's width
 * (cqw), `y` in % of its height (cqh), `rotate` in degrees, `z` for stacking. `spread` is the direction the card
 * drifts while the project is being scrolled through (x/y in % of the card, extra tilt in degrees), scaled by the
 * `--spread` value useCollageSpread sets on the panel layer.
 */
type Slot = {
  x: number;
  y: number;
  w: number;
  rotate: number;
  z: number;
  spread: { x: number; y: number; rotate: number };
};

/**
 * Arrangements. A project picks one with `layout`; otherwise they're cycled per project so neighbours never look
 * alike. Slot order matches the screenshots' order (the first screenshot is the main one); with fewer screenshots,
 * the first slots are used.
 */
const ARRANGEMENTS: Record<CollageLayout, Slot[]> = {
  // Main shot top-left, one overlapping bottom-right, a small one tucked top-right.
  cascade: [
    { x: -11, y: -12, w: 68, rotate: 0, z: 0, spread: { x: -14, y: -10, rotate: -3 } },
    { x: 16, y: 18, w: 56, rotate: 2, z: 1, spread: { x: 12, y: 14, rotate: 4 } },
    { x: 26, y: -22, w: 34, rotate: -3, z: 2, spread: { x: 22, y: -26, rotate: -6 } },
  ],
  // Three cards held like a hand of cards, main one in front.
  fan: [
    { x: 0, y: -4, w: 56, rotate: 0, z: 2, spread: { x: 0, y: -12, rotate: 0 } },
    { x: -18, y: 4, w: 52, rotate: -8, z: 0, spread: { x: -16, y: 4, rotate: -5 } },
    { x: 18, y: 6, w: 52, rotate: 7, z: 1, spread: { x: 16, y: 6, rotate: 5 } },
  ],
  // Main shot in the middle, small one top-left, medium one bottom-right.
  diagonal: [
    { x: -8, y: 6, w: 66, rotate: -2, z: 0, spread: { x: -6, y: 6, rotate: -2 } },
    { x: -28, y: -26, w: 36, rotate: -4, z: 1, spread: { x: -20, y: -24, rotate: -5 } },
    { x: 24, y: 22, w: 44, rotate: 3, z: 2, spread: { x: 20, y: 22, rotate: 5 } },
  ],
  // Three same-size cards offset like a pile of prints, main one on top.
  stack: [
    { x: 8, y: 12, w: 62, rotate: 1, z: 2, spread: { x: 8, y: 10, rotate: 2 } },
    { x: -4, y: -2, w: 62, rotate: -2, z: 1, spread: { x: -4, y: -4, rotate: -2 } },
    { x: -16, y: -16, w: 62, rotate: -5, z: 0, spread: { x: -14, y: -16, rotate: -5 } },
  ],
  // Main shot on the left, two smaller ones stacked on the right.
  split: [
    { x: -16, y: 0, w: 56, rotate: -2, z: 0, spread: { x: -12, y: 0, rotate: -3 } },
    { x: 22, y: -18, w: 40, rotate: 3, z: 1, spread: { x: 18, y: -18, rotate: 5 } },
    { x: 24, y: 20, w: 40, rotate: -2, z: 2, spread: { x: 18, y: 18, rotate: -4 } },
  ],
};

const LAYOUT_CYCLE = Object.keys(ARRANGEMENTS) as CollageLayout[];

/**
 * Contract: cards are pulled into a small pile at the centre and vanish (staggered, last card first).
 * Kept short, with the throw starting almost at once, so the screenshots keep up with the text even when the
 * page is scrolled quickly.
 */
const CONTRACT = { duration: 180, ease: "cubic-bezier(0.55, 0, 1, 0.45)", stagger: 20 };
/** Throw: the next project's cards burst out from that pile with a little overshoot. */
const THROW = { delay: 90, duration: 420, ease: "cubic-bezier(0.34, 1.56, 0.64, 1)", stagger: 40 };
const PILE_SCALE = 0.3;

/**
 * Up to three screenshots in the project's arrangement. `deployed` cards sit in their slots; others wait in the
 * centre pile, invisible. Flipping `deployed` plays the throw (false → true) or the contract (true → false).
 * Positions use container units, so the panel is a size container.
 */
function ScreenshotCollage({
  project,
  index,
  deployed,
  sizes,
}: {
  project: Project;
  index: number;
  deployed: boolean;
  sizes: string;
}) {
  const shots = (project.screenshots ?? []).slice(0, 3);
  const slots = ARRANGEMENTS[project.layout ?? LAYOUT_CYCLE[index % LAYOUT_CYCLE.length]];

  return (
    <div className="relative size-full" style={{ containerType: "size" }}>
      {shots.map((shot, i) => {
        const { src, phone = false } = typeof shot === "string" ? { src: shot } : shot;
        const slot = slots[i];
        const transition = deployed
          ? `transform ${THROW.duration}ms ${THROW.ease} ${THROW.delay + i * THROW.stagger}ms, ` +
          `opacity 120ms linear ${THROW.delay + i * THROW.stagger}ms`
          : `transform ${CONTRACT.duration}ms ${CONTRACT.ease} ${(shots.length - 1 - i) * CONTRACT.stagger}ms, ` +
          `opacity 100ms linear ${(shots.length - 1 - i) * CONTRACT.stagger}ms`;

        return (
          // Outer: the throw / contract (timed transition).
          <div
            key={src}
            className={`absolute left-1/2 top-1/2 ${phone ? "aspect-[9/19]" : "aspect-[16/10]"}`}
            style={{
              // A phone card is narrow and tall: about the height of a landscape card 1.5x the slot's width.
              width: `${phone ? slot.w * 0.45 : slot.w}cqw`,
              zIndex: slot.z,
              opacity: deployed ? 1 : 0,
              transform: deployed
                ? `translate(-50%, -50%) translate(${slot.x}cqw, ${slot.y}cqh) rotate(${slot.rotate}deg) scale(1)`
                : `translate(-50%, -50%) translate(0cqw, 0cqh) rotate(0deg) scale(${PILE_SCALE})`,
              transition,
            }}
          >
            {/* Inner: the scroll-driven drift (follows the scroll directly, no transition). */}
            <div
              // A thin border gives light screenshots an edge against the pale section; phone shots draw their own frame.
              className={`relative size-full overflow-hidden rounded-md will-change-transform ${phone ? "" : "border border-ink/15"}`}
              style={{
                transform:
                  `translate(calc(var(--spread, 0) * ${slot.spread.x}%), calc(var(--spread, 0) * ${slot.spread.y}%)) ` +
                  `rotate(calc(var(--spread, 0) * ${slot.spread.rotate}deg))`,
              }}
            >
              <Image
                src={src}
                alt={`${project.title} screenshot ${i + 1}`}
                fill
                sizes={sizes}
                className={phone ? "object-contain" : "object-cover object-top"}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** The project's screenshot collage, or a numbered placeholder card when it has no screenshots. */
function ProjectVisual({
  project,
  index,
  deployed,
  sizes,
}: {
  project: Project;
  index: number;
  deployed: boolean;
  sizes: string;
}) {
  if (project.screenshots?.length) {
    return <ScreenshotCollage project={project} index={index} deployed={deployed} sizes={sizes} />;
  }
  return (
    <div
      className={`relative grid size-full place-items-center overflow-hidden rounded-2xl border-2 border-ink shadow-brutal transition-[opacity,transform] duration-500 ${PLACEHOLDER_TONES[index % PLACEHOLDER_TONES.length]} ${deployed ? "scale-100 opacity-100" : "scale-75 opacity-0"}`}
    >
      <div className="bg-dots absolute inset-0 opacity-15" aria-hidden />
      <span className="relative font-mono text-[7rem] font-bold leading-none tracking-tighter sm:text-[9rem]">
        {pad(index + 1)}
      </span>
    </div>
  );
}

/**
 * Sticky panel holding every project's collage as a stacked layer. When the active project changes, the old
 * collage contracts and the new one is thrown out (see ScreenshotCollage); useCollageSpread adds a slight drift
 * as each project is scrolled through.
 */
function StickyPanel({
  projects,
  active,
  layerRefs,
}: {
  projects: Project[];
  active: number;
  layerRefs: React.RefObject<(HTMLElement | null)[]>;
}) {
  return (
    <div className="h-full lg:sticky lg:top-[25vh] lg:h-[50vh]">
      <div className="relative size-full">
        {projects.map((project, i) => (
          <div
            key={i}
            ref={(el) => {
              layerRefs.current[i] = el;
            }}
            aria-hidden={i !== active}
            className={`absolute inset-0 ${i === active ? "" : "pointer-events-none"}`}
            style={{ zIndex: i === active ? projects.length : i }}
          >
            <ProjectVisual
              project={project}
              index={i}
              deployed={i === active}
              sizes="(min-width: 1024px) 40vw, 90vw"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Phones: where a project becomes active, as a fraction of the screen's height. The collage takes the top 42svh
 * (h-[42svh] below), so this is midway down the text area beneath it. */
const MOBILE_FOCUS = (0.42 + 1) / 2;

export default function ProjectShowcase({ projects }: { projects: Project[] }) {
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const layerRefs = useRef<(HTMLElement | null)[]>([]);
  // Null until hydrated; the collage waits for it (the section is below the fold, so nothing visible waits on it).
  const desktop = useMediaQuery("(min-width: 1024px)");
  // The line a project must cross to become active. Desktop: the screen's middle, level with the panel. Phones:
  // the middle of the area below the collage, where the text is read.
  const focus = desktop === false ? MOBILE_FOCUS : 0.5;
  const active = useActiveIndex(itemRefs, focus);
  useCollageSpread(itemRefs, layerRefs, focus);

  return (
    <>
      {/* Desktop: text on the left, collage panel stuck at the screen's middle on the right. Phones: the same
          collage stuck to the top of the screen, with the projects scrolling up underneath it. */}
      <div className="mt-10 flex flex-col lg:mt-14 lg:grid lg:grid-cols-2 lg:gap-16">
        <ol className="flex flex-col">
          {projects.map((project, i) => (
            <li
              key={i}
              ref={(el) => {
                itemRefs.current[i] = el;
              }}
              className={`flex min-h-[55svh] flex-col justify-center md:min-h-[42svh] transition-opacity duration-500 lg:min-h-[60vh] ${i === active ? "opacity-100" : "opacity-25"
                }`}
            >
              <span className="text-lg text-gray-500 font-bold">{pad(i + 1)} / {pad(projects.length)}</span>
              <h3 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">{project.title}</h3>
              <p className="mt-4 max-w-xl text-base leading-relaxed sm:mt-5 sm:text-lg text-ink/80">{project.summary}</p>
              {project.stack.length > 0 && (
                <div className="mt-5">
                  <TagList tags={project.stack} />
                </div>
              )}
              {(project.href || (project.repos?.length ?? 0) > 0) && (
                <div className="mt-5 flex gap-5">
                  {project.href && <ProjectLink href={project.href}>Live</ProjectLink>}
                  {project.repos && <RepoLinks title={project.title} repos={project.repos} />}
                </div>
              )}
            </li>
          ))}
        </ol>

        {/*
          Each project row is 60vh with its text centred, and the panel is 50vh stuck at 25vh (the screen's centre).
          Padding the column by the difference, (60vh - 50vh) / 2 = 5vh, at both ends makes the panel start centred
          on the first project and finish centred on the last, instead of starting at the top and drifting down.
        */}
        {/* On phones it sticks just below the header, moving up with it when the header slides away on scroll down
            (SiteHeader sets data-header on <html>). The bottom edge fades out, so text scrolling up slips under the
            collage instead of being cut. */}
        <div className="sticky top-14 z-10 transition-[top] duration-300 ease-out [html[data-header=hidden]_&]:top-0 order-first h-[42svh] bg-wash py-3 after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-10 after:bg-gradient-to-b after:from-wash after:to-transparent lg:static lg:order-none lg:h-auto lg:bg-transparent lg:py-[5vh] lg:after:hidden">
          {desktop !== null && <StickyPanel projects={projects} active={active} layerRefs={layerRefs} />}
        </div>
      </div>
    </>
  );
}
