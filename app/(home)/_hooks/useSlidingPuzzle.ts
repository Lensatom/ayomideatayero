import { useRef, useState } from "react";
import { FADE_MS, arrowKeyTarget, clock, isSolved, planShuffle, solveShortest, type Game, type Solve } from "../_helpers";
import { useMovePlayback } from "./useMovePlayback";
import { usePuzzleBoard } from "./usePuzzleBoard";
import { useStopwatch } from "./useStopwatch";
import { useTileDrag } from "./useTileDrag";

type Options = {
  /** Fetches a scramble from the server; null means scramble locally, and the solve can't go on the leaderboard. */
  deal?: () => Promise<Game | null>;
};

/** Game rules: wires the board, timer, autoplay and input together. */
export function useSlidingPuzzle(size: number, { deal }: Options = {}) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [scrambled, setScrambled] = useState(false);
  const [userSolved, setUserSolved] = useState(false);
  /** Waiting on the server for a scramble. */
  const [dealing, setDealing] = useState(false);
  /** The player's last solve of a server-dealt game, ready to submit to the leaderboard. */
  const [solve, setSolve] = useState<Solve | null>(null);
  const ticketRef = useRef<string | null>(null);
  /** Positions the player has slid into the gap since the shuffle. */
  const movesRef = useRef<number[]>([]);

  const puzzle = usePuzzleBoard(size);
  const stopwatch = useStopwatch();
  const playback = useMovePlayback(puzzle.slide);
  const busy = playback.busy || dealing;
  const canPlay = scrambled && !busy;

  function playerMove(position: number) {
    if (!canPlay || !puzzle.slide(position)) return;
    movesRef.current.push(position);
    const now = clock();
    if (!stopwatch.running) stopwatch.start(now);
    if (isSolved(puzzle.getBoard())) {
      const timeMs = stopwatch.stop(now)!;
      setUserSolved(true);
      setScrambled(false);
      const ticket = ticketRef.current;
      if (ticket) setSolve({ ticket, moves: movesRef.current, timeMs: Math.round(timeMs) });
    }
  }

  const tileDrag = useTileDrag({
    size,
    enabled: canPlay,
    gridRef,
    getGap: () => puzzle.getBoard().indexOf(puzzle.emptyTile),
    onMove: playerMove,
  });

  async function shuffle() {
    if (busy) return;
    stopwatch.clear();
    setUserSolved(false);
    setSolve(null);
    ticketRef.current = null;
    movesRef.current = [];
    gridRef.current?.focus();

    setDealing(true);
    const game = deal ? await deal() : null;
    setDealing(false);
    // A dealt scramble starts from the solved board, which is how Shuffle always finds it.
    const fromServer = game !== null && isSolved(puzzle.getBoard());
    ticketRef.current = fromServer ? game.ticket : null;
    const moves = fromServer ? game.shuffle : planShuffle(puzzle.getBoard(), size, size * size * 2 + 4);
    setScrambled(true);
    playback.play(moves, "shuffling", FADE_MS);
  }

  function reset() {
    if (!canPlay) return;
    ticketRef.current = null;
    stopwatch.stop();
    const route = solveShortest(puzzle.getBoard(), size) ?? puzzle.retracePath();
    playback.play(route, "solving", 0, () => {
      if (isSolved(puzzle.getBoard())) setScrambled(false);
    });
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const target = arrowKeyTarget(e.key, puzzle.board.indexOf(puzzle.emptyTile), size);
    if (target === undefined) return;
    e.preventDefault();
    if (target !== null) playerMove(target);
  }

  return {
    board: puzzle.board,
    emptyTile: puzzle.emptyTile,
    mode: dealing ? ("shuffling" as const) : playback.mode,
    busy,
    stepMs: playback.stepMs,
    elapsed: stopwatch.elapsed,
    running: stopwatch.running,
    scrambled,
    userSolved,
    solve,
    drag: tileDrag.drag,
    tileHandlers: tileDrag.handlers,
    gridRef,
    shuffle,
    reset,
    onKeyDown,
  };
}
