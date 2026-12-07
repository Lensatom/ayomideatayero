"use client";

const CONFETTI_COLORS = ["var(--blue)", "var(--orange)", "var(--orange-deep)", "var(--ink)", "var(--blue-soft)", "#ffd23f"];
/** Pieces fired from each bottom corner of the board. */
const PIECES_PER_CANNON = 48;
const CONFETTI_DELAY_MS = 150;
/** The light sweep starts once the tile ripple has passed. */
const SHINE_DELAY_MS = 500;

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Fires one piece up and inward from a bottom corner (`side` -1 = left, 1 = right), then lets it drift down. */
function fire(el: HTMLSpanElement | null, side: -1 | 1) {
  if (!el || prefersReducedMotion()) return;
  // Mostly up, leaning towards the middle of the board.
  const angle = (-90 - side * (12 + Math.random() * 38)) * (Math.PI / 180);
  const speed = 320 + Math.random() * 380;
  const dx = Math.cos(angle) * speed;
  const dy = Math.sin(angle) * speed;
  const drift = (Math.random() - 0.5) * 80;
  const spin = (Math.random() - 0.5) * 1440;
  const flip = Math.random() < 0.5 ? "rotateX" : "rotateY";
  el.animate(
    [
      { transform: "translate(0, 0) rotate(0deg)", opacity: 1 },
      {
        transform: `translate(${dx * 0.85}px, ${dy * 0.85}px) rotate(${spin * 0.4}deg) ${flip}(360deg)`,
        opacity: 1,
        offset: 0.3,
      },
      {
        transform: `translate(${dx * 0.95 + drift * 0.7}px, ${dy + 240}px) rotate(${spin * 0.85}deg) ${flip}(900deg)`,
        opacity: 1,
        offset: 0.8,
      },
      { transform: `translate(${dx + drift}px, ${dy + 340}px) rotate(${spin}deg) ${flip}(1080deg)`, opacity: 0 },
    ],
    {
      duration: 1600 + Math.random() * 900,
      delay: CONFETTI_DELAY_MS + Math.random() * 120,
      easing: "cubic-bezier(0.15, 0.75, 0.35, 1)",
      fill: "both",
    },
  );
}

/** A glossy band of light sweeping once across the finished picture. */
function shine(el: HTMLDivElement | null) {
  if (!el || prefersReducedMotion()) return;
  el.animate(
    [
      { backgroundPosition: "160% 0", opacity: 1 },
      { backgroundPosition: "-60% 0", opacity: 1 },
    ],
    { duration: 900, delay: SHINE_DELAY_MS, easing: "ease-in-out", fill: "both" },
  );
}

// Module-level, so the ref callbacks keep the same identity and don't refire when the board re-renders.
const fireLeft = (el: HTMLSpanElement | null) => fire(el, -1);
const fireRight = (el: HTMLSpanElement | null) => fire(el, 1);

function Cannon({ side }: { side: -1 | 1 }) {
  return (
    <div className={`absolute bottom-3 ${side === -1 ? "left-3" : "right-3"}`}>
      {Array.from({ length: PIECES_PER_CANNON }, (_, i) => (
        <span
          key={i}
          ref={side === -1 ? fireLeft : fireRight}
          className={`absolute block ${
            i % 4 === 0 ? "size-2.5 rounded-full" : i % 4 === 1 ? "h-4 w-2 rounded-[2px]" : "h-2.5 w-3.5 rounded-[2px]"
          }`}
          style={{ backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length], opacity: 0 }}
        />
      ))}
    </div>
  );
}

/**
 * Plays once when it mounts: confetti from the board's bottom corners and a light sweep over the picture.
 * Render it over the board while the solved picture is showing.
 */
export default function SolveCelebration() {
  return (
    <>
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl" aria-hidden>
        <div
          ref={shine}
          className="absolute inset-0"
          style={{
            opacity: 0,
            backgroundImage:
              "linear-gradient(110deg, transparent 35%, rgba(255,255,255,0.15) 42%, rgba(255,255,255,0.6) 50%, rgba(255,255,255,0.15) 58%, transparent 65%)",
            backgroundSize: "250% 100%",
            backgroundRepeat: "no-repeat",
          }}
        />
      </div>

      <div className="pointer-events-none absolute inset-0 z-10" aria-hidden>
        <Cannon side={-1} />
        <Cannon side={1} />
      </div>
    </>
  );
}
