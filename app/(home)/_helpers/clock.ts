export const clock = () => performance.now();

/** A short time for tight spaces: "8.2s", or "1m 12s" from a minute up. */
export function formatTime(ms: number) {
  const tenths = Math.floor(ms / 100);
  if (tenths < 600) return `${(tenths / 10).toFixed(1)}s`;
  const seconds = Math.floor(ms / 1000);
  const rest = seconds % 60;
  return rest ? `${Math.floor(seconds / 60)}m ${rest}s` : `${seconds / 60}m`;
}

/** A time written out for sentences: "8.2 seconds", "1 minute 12 seconds". */
export function formatDuration(ms: number) {
  const tenths = Math.floor(ms / 100);
  if (tenths < 600) {
    // Whole seconds read as "3 seconds", not "3.0 seconds".
    const seconds = tenths % 10 ? (tenths / 10).toFixed(1) : String(tenths / 10);
    return `${seconds} ${seconds === "1" ? "second" : "seconds"}`;
  }
  const total = Math.floor(ms / 1000);
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"}`;
  return seconds ? `${plural(minutes, "minute")} ${plural(seconds, "second")}` : plural(minutes, "minute");
}
