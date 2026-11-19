import { useRef, useState } from "react";

const NET_SWISH: Keyframe[] = [
  { transform: "scaleY(1)" },
  { transform: "scaleY(1.25) scaleX(0.9)" },
  { transform: "scaleY(0.95)" },
  { transform: "scaleY(1)" },
];

/** Score, the "Swish!" label, and the net animation for each bucket. */
export function useBuckets() {
  const netRef = useRef<SVGGElement>(null);
  const [score, setScore] = useState(0);
  const [flash, setFlash] = useState<{ name: string; key: number } | null>(null);

  function recordBucket(name: string, at: number) {
    setScore((s) => s + 1);
    setFlash({ name, key: at });
    netRef.current?.animate(NET_SWISH, { duration: 450, easing: "ease-out" });
  }

  return { netRef, score, flash, recordBucket };
}
