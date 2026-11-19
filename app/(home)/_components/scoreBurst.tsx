"use client";

const CONFETTI_COLORS = ["var(--blue)", "var(--orange)", "var(--orange-deep)", "var(--ink)", "var(--blue-soft)"];
const PIECES = 24;

type Props = {
  name: string;
  /** Where the confetti bursts from (the middle of the rim), in court pixels. */
  origin: { x: number; y: number };
  /** Where the text sits, in court pixels from the court's right / top edges. */
  label: { right: number; top: number };
};

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Launches one confetti piece upward in a cone, then lets it fall and fade. */
function fling(el: HTMLSpanElement | null) {
  if (!el || prefersReducedMotion()) return;
  const angle = (-90 + (Math.random() - 0.5) * 140) * (Math.PI / 180);
  const speed = 90 + Math.random() * 150;
  const dx = Math.cos(angle) * speed;
  const dy = Math.sin(angle) * speed;
  const spin = (Math.random() - 0.5) * 900;
  el.animate(
    [
      { transform: "translate(0, 0) rotate(0deg)", opacity: 1 },
      { transform: `translate(${dx * 0.75}px, ${dy * 0.75}px) rotate(${spin * 0.5}deg)`, opacity: 1, offset: 0.35 },
      { transform: `translate(${dx}px, ${dy + 150}px) rotate(${spin}deg)`, opacity: 0 },
    ],
    { duration: 1000 + Math.random() * 400, easing: "cubic-bezier(0.2, 0.7, 0.4, 1)", fill: "forwards" },
  );
}

function popText(el: HTMLDivElement | null) {
  el?.animate(
    [
      { opacity: 0, transform: "translateY(10px) rotate(-4deg) scale(0.7)" },
      { opacity: 1, transform: "translateY(0) rotate(-4deg) scale(1.08)", offset: 0.15 },
      { opacity: 1, transform: "translateY(-6px) rotate(-4deg) scale(1)", offset: 0.7 },
      { opacity: 0, transform: "translateY(-18px) rotate(-4deg) scale(1)" },
    ],
    { duration: 1100, easing: "ease-out", fill: "forwards" },
  );
}

/** The "Swish!" celebration for one bucket. Remount it (new `key`) for each bucket. */
export default function ScoreBurst({ name, origin, label }: Props) {
  return (
    <>
      <div className="pointer-events-none absolute" style={{ left: origin.x, top: origin.y }} aria-hidden>
        {Array.from({ length: PIECES }, (_, i) => (
          <span
            key={i}
            ref={fling}
            className={`absolute -left-1 -top-1 block ${i % 3 === 0 ? "size-2 rounded-full" : "h-2.5 w-1.5 rounded-[1px]"}`}
            style={{ backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length], opacity: 0 }}
          />
        ))}
      </div>

      <div
        ref={popText}
        className="pointer-events-none absolute flex flex-col items-end text-right"
        style={{ right: label.right, top: label.top, opacity: 0 }}
        aria-hidden
      >
        <span className="text-3xl font-bold leading-none tracking-tight text-ink">Swish!</span>
        <span className="mt-1 font-mono text-sm font-bold tracking-wide text-blue">{name}</span>
      </div>
    </>
  );
}
