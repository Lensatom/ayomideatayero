"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/app/_components/ui/button";
import { CloseIcon } from "@/app/_components/ui/icons";
import { LEADERBOARD_SIZE, NAME_MAX_CHARS, cleanName, formatDuration, formatTime, type Score } from "../_helpers";

const NAME_STORAGE_KEY = "puzzle-player-name";

type PanelProps = {
  scores: Score[] | null;
  enabled: boolean | null;
  loadError: boolean;
  /** The entry just added, to highlight. */
  highlight: Score | null;
  onRetry: () => void;
  onClose: () => void;
};

/** The fastest solves, shown over the board. */
export function LeaderboardPanel({ scores, enabled, loadError, highlight, onRetry, onClose }: PanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => panelRef.current?.focus({ preventScroll: true }), []);

  const isHighlight = (s: Score) =>
    highlight !== null && s.name === highlight.name && s.timeMs === highlight.timeMs && s.moves === highlight.moves;

  let body: React.ReactNode;
  if (loadError) {
    body = (
      <p className="text-sm text-ink/70">
        Couldn&apos;t load the leaderboard.{" "}
        <button type="button" onClick={onRetry} className="cursor-pointer font-bold underline">
          Try again
        </button>
      </p>
    );
  } else if (scores === null) {
    body = <p className="font-mono text-sm text-ink/70">Loading…</p>;
  } else if (enabled === false) {
    body = <p className="text-sm text-ink/70">The leaderboard is taking a break. Check back soon!</p>;
  } else if (scores.length === 0) {
    body = <p className="text-sm text-ink/70">No times yet. Shuffle, solve it, and claim the top spot!</p>;
  } else {
    body = (
      <ol className="flex flex-col gap-1">
        {scores.map((s, i) => (
          <li
            key={`${i}-${s.name}-${s.timeMs}`}
            className={`flex items-center gap-3 rounded-md border-2 px-2 py-1 font-mono text-sm ${isHighlight(s) ? "border-ink bg-blue text-paper" : "border-transparent"
              }`}
          >
            {/* A fixed-size box with its content centred, so the trophy and the numbers line up in one column. */}
            <span
              className="flex size-6 shrink-0 items-center justify-center font-bold leading-none tabular-nums"
              aria-label={`Place ${i + 1}`}
            >
              {i === 0 ? <span className="text-base leading-none">🏆</span> : i + 1}
            </span>
            <span className="min-w-0 flex-1 truncate font-sans font-bold">{s.name}</span>
            <span className="shrink-0 opacity-70">{s.moves} moves</span>
            <span className="w-16 shrink-0 text-right font-bold">{formatTime(s.timeMs)}</span>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Leaderboard"
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          onClose();
        }
      }}
      className="absolute inset-0 z-20 flex flex-col overflow-hidden rounded-xl border-2 border-ink bg-paper outline-none"
    >
      <div className="flex items-center justify-between border-b-2 border-ink px-4 py-3">
        <div>
          <h3 className="text-lg font-bold leading-tight">Leaderboard</h3>
        </div>
        <Button variant="secondary" size="icon-sm" aria-label="Close leaderboard" onClick={onClose}>
          <CloseIcon className="size-4" />
        </Button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-3">{body}</div>
    </div>
  );
}

type PromptProps = {
  place: number;
  timeMs: number;
  onSubmit: (name: string) => Promise<string | null>;
  onDismiss: () => void;
};

/** Offered after a solve fast enough for the leaderboard. */
export function RecordPrompt({ place, timeMs, onSubmit, onDismiss }: PromptProps) {
  // Remembered from the last time this visitor added a score. Safe to read here: the prompt only appears after a
  // solve, so it is never server-rendered.
  const [name, setName] = useState(() => {
    try {
      return localStorage.getItem(NAME_STORAGE_KEY) ?? "";
    } catch {
      return "";
    }
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Only with a mouse or trackpad: on phones, focusing would throw up the keyboard over the celebration.
    if (matchMedia("(pointer: fine)").matches) inputRef.current?.focus({ preventScroll: true });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const clean = cleanName(name);
    if (!clean || saving) return;
    setSaving(true);
    setError(null);
    const failure = await onSubmit(clean);
    setSaving(false);
    if (failure) {
      setError(failure);
      return;
    }
    try {
      localStorage.setItem(NAME_STORAGE_KEY, clean);
    } catch { }
  }

  const record = place === 1;

  return (
    <form
      onSubmit={handleSubmit}
      onKeyDown={(e) => {
        if (e.key === "Escape" && !saving) onDismiss();
      }}
      className="puzzle-prompt-in absolute inset-x-3 bottom-3 z-20 rounded-xl border-2 border-ink bg-paper/95 p-3 backdrop-blur-sm"
      aria-label="Add your name to the leaderboard"
    >
      <div className="flex items-start gap-3">
        <span
          className="flex size-10 shrink-0 items-center justify-center rounded-lg border-2 border-ink bg-cream text-xl"
          aria-hidden
        >
          {record ? "🏆" : "🎉"}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-bold leading-tight">{record ? "New record!" : `You're #${place} on the leaderboard!`}</p>
          <p className="mt-0.5 text-sm leading-snug text-ink/70">
            {formatDuration(timeMs)}
            {record ? ", the fastest time yet" : ""}. Want your name up there?
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          disabled={saving}
          aria-label="Cancel"
          title="Cancel"
          className="-mr-1 -mt-1 flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-ink/50 transition-colors hover:bg-ink/5 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue disabled:opacity-50"
        >
          <CloseIcon className="size-4" />
        </button>
      </div>
      <div className="mt-3 flex gap-2">
        <input
          ref={inputRef}
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={NAME_MAX_CHARS}
          placeholder="Your name"
          aria-label="Your name"
          autoComplete="nickname"
          className="min-w-0 flex-1 rounded-lg border-2 border-ink bg-paper px-3 py-1.5 font-mono text-sm outline-none"
        />
        <Button type="submit" size="sm" disabled={saving || !cleanName(name)}>
          {saving ? "Saving…" : "Add me"}
        </Button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs font-bold text-orange-deep">
          {error}
        </p>
      )}
    </form>
  );
}
