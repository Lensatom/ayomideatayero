"use client";

import { useEffect, useRef } from "react";
import { INK, RIM_R, TECH, contrastColor } from "../_helpers";
import { BucketsContext, useBallCourt } from "../_hooks";
import ScoreBurst from "./scoreBurst";

/**
 * `children` sit over the court (a heading, say). Mark the lowest piece of that text with `data-court-ceiling`:
 * balls appear just below it, so they never land on the words.
 */
export default function BallCourt({ children }: { children?: React.ReactNode }) {
  const contentRef = useRef<HTMLDivElement>(null);
  const ceilingRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    ceilingRef.current = contentRef.current?.querySelector<HTMLElement>("[data-court-ceiling]") ?? contentRef.current;
  }, []);
  const { courtRef, ballEls, netRef, size, score, flash, r, geo, onBallPointerDown, courtHandlers, sectionHandlers } =
    useBallCourt(TECH, ceilingRef);

  const netRows = 4;
  const netCols = 6;
  const netInset = (geo.rimX2 - geo.rimX1) * 0.2;
  const netLines: string[] = [];
  if (size.w) {
    const topAt = (k: number) => geo.rimX1 + ((geo.rimX2 - geo.rimX1) * k) / netCols;
    const botAt = (k: number) => geo.rimX1 + netInset + ((geo.rimX2 - geo.rimX1 - netInset * 2) * k) / netCols;
    for (let k = 0; k <= netCols; k++) {
      if (k < netCols) netLines.push(`M${topAt(k)},${geo.hoopY} L${botAt(k + 1)},${geo.hoopY + geo.netH}`);
      if (k > 0) netLines.push(`M${topAt(k)},${geo.hoopY} L${botAt(k - 1)},${geo.hoopY + geo.netH}`);
    }
    for (let row = 1; row <= netRows; row++) {
      const f = row / netRows;
      const y = geo.hoopY + geo.netH * f;
      netLines.push(`M${geo.rimX1 + netInset * f},${y} L${geo.rimX2 - netInset * f},${y}`);
    }
  }
  const netOriginX = (geo.rimX1 + geo.rimX2) / 2;
  const arcR = Math.min(size.w * 0.45, size.h * 0.62);
  const keyW = size.w * 0.16;
  const keyH = size.h * 0.3;
  const centerR = Math.min(size.w * 0.16, size.h * 0.24);

  return (
    <BucketsContext value={score}>
      <div {...sectionHandlers} className="flex w-full flex-1 cursor-pointer flex-col">
        <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-8 pt-14 sm:px-6 md:pt-16 lg:px-8">
          {/* No z-index here, so children can choose their own layer: z-10 sits above the balls, z-auto below. */}
          <div ref={contentRef} className="pointer-events-none relative">
            {children}
          </div>
          <p className="sr-only" aria-live="polite">
            Buckets: {score}
          </p>

          <div
            ref={courtRef}
            {...courtHandlers}
            className="absolute bottom-8 left-4 right-4 top-0 select-none sm:left-6 sm:right-6 lg:left-8 lg:right-8"
            style={{ touchAction: "pan-y" }}
            aria-hidden
          >
            {size.w > 0 && (
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full"
                fill="none"
                stroke="var(--blue-soft)"
                strokeWidth={3}
                aria-hidden
              >
                <path d={`M${geo.boardX - arcR},${size.h} A${arcR},${arcR} 0 0 1 ${geo.boardX},${size.h - arcR}`} />
                <rect
                  x={geo.boardX - keyW}
                  y={size.h - keyH}
                  width={keyW}
                  height={keyH}
                  fill="var(--blue-soft)"
                  fillOpacity={0.25}
                />
                <circle cx={geo.boardX - keyW} cy={size.h - keyH} r={keyW * 0.55} strokeDasharray="10 10" />
                <circle cx={size.w * 0.18} cy={size.h} r={centerR} />
                <circle cx={size.w * 0.18} cy={size.h} r={centerR * 0.35} fill="var(--blue-soft)" fillOpacity={0.5} />
              </svg>
            )}

            {size.w > 0 && (
              <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
                <rect x={geo.boardX} y={geo.boardBottom - 2} width={size.w - geo.boardX} height={10} fill={INK} />
                <rect x={size.w - 10} y={geo.boardBottom} width={10} height={size.h - geo.boardBottom} fill={INK} />
                <rect
                  x={geo.boardX}
                  y={geo.boardTop}
                  width={10}
                  height={geo.boardBottom - geo.boardTop}
                  rx={2}
                  fill="var(--paper)"
                  stroke={INK}
                  strokeWidth={2}
                />
              </svg>
            )}

            {TECH.map((tech, i) => {
              const fg = contrastColor(tech.bg);
              return (
                <div
                  key={tech.name}
                  ref={(el) => {
                    ballEls.current[i] = el;
                  }}
                  onPointerDown={(e) => onBallPointerDown(e, i)}
                  title={tech.name}
                  className="absolute left-0 top-0 flex cursor-grab items-center justify-center rounded-full border-2 border-ink"
                  style={{
                    width: r * 2,
                    height: r * 2,
                    backgroundColor: tech.bg,
                    opacity: 0,
                    touchAction: "none",
                    willChange: "transform",
                  }}
                >
                  {tech.logo ? (
                    <span
                      className="block h-[56%] w-[56%]"
                      style={{
                        backgroundColor: fg,
                        maskImage: `url(/logos/${tech.logo}.svg)`,
                        WebkitMaskImage: `url(/logos/${tech.logo}.svg)`,
                        maskSize: "contain",
                        WebkitMaskSize: "contain",
                        maskRepeat: "no-repeat",
                        WebkitMaskRepeat: "no-repeat",
                        maskPosition: "center",
                        WebkitMaskPosition: "center",
                      }}
                    />
                  ) : (
                    <span
                      className="font-mono font-bold leading-none"
                      style={{
                        color: fg,
                        fontSize: tech.label!.length > 4 ? r * 0.32 : r * 0.5,
                      }}
                    >
                      {tech.label}
                    </span>
                  )}
                </div>
              );
            })}

            {size.w > 0 && (
              <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
                <g
                  ref={netRef}
                  style={{
                    transformOrigin: `${netOriginX}px ${geo.hoopY}px`,
                    transformBox: "view-box",
                  }}
                >
                  <path d={netLines.join(" ")} stroke="var(--orange)" strokeWidth={1.75} fill="none" />
                </g>
                <line
                  x1={geo.rimX1}
                  y1={geo.hoopY}
                  x2={geo.rimX2}
                  y2={geo.hoopY}
                  stroke={INK}
                  strokeWidth={RIM_R * 2}
                  strokeLinecap="round"
                />
              </svg>
            )}

            {flash && (
              <ScoreBurst
                key={flash.key}
                name={flash.name}
                origin={{ x: netOriginX, y: geo.hoopY }}
                label={{ right: size.w - geo.rimX1 + 16, top: geo.hoopY - r * 3.2 }}
              />
            )}
          </div>

          <div className="min-h-[300px] flex-1 sm:min-h-[320px]" aria-hidden />

          <ul className="sr-only">
            {TECH.map((tech) => (
              <li key={tech.name}>{tech.name}</li>
            ))}
          </ul>
        </div>
      </div>
    </BucketsContext>
  );
}
