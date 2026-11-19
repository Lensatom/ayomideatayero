import { useRef, useState } from "react";
import { FADE_MS, arrowKeyTarget, clock, isSolved, planShuffle, solveShortest } from "../_helpers";
import { useMovePlayback } from "./useMovePlayback";
import { usePuzzleBoard } from "./usePuzzleBoard";
import { useStopwatch } from "./useStopwatch";
import { useTileDrag } from "./useTileDrag";

/** Game rules: wires the board, timer, autoplay and input together. */
export function useSlidingPuzzle(size: number) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [scrambled, setScrambled] = useState(false);
  const [userSolved, setUserSolved] = useState(false);

  const puzzle = usePuzzleBoard(size);
  const stopwatch = useStopwatch();
  const playback = useMovePlayback(puzzle.slide);
  const canPlay = scrambled && !playback.busy;

  function playerMove(position: number) {
    if (!canPlay || !puzzle.slide(position)) return;
    const now = clock();
    if (!stopwatch.running) stopwatch.start(now);
    if (isSolved(puzzle.getBoard())) {
      stopwatch.stop(now);
      setUserSolved(true);
      setScrambled(false);
    }
  }

  const tileDrag = useTileDrag({
    size,
    enabled: canPlay,
    gridRef,
    getGap: () => puzzle.getBoard().indexOf(puzzle.emptyTile),
    onMove: playerMove,
  });

  function shuffle() {
    if (playback.busy) return;
    stopwatch.clear();
    setUserSolved(false);
    setScrambled(true);
    const moves = planShuffle(puzzle.getBoard(), size, size * size * 2 + 4);
    playback.play(moves, "shuffling", scrambled ? 0 : FADE_MS);
    gridRef.current?.focus();
  }

  function reset() {
    if (!canPlay) return;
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
    mode: playback.mode,
    busy: playback.busy,
    stepMs: playback.stepMs,
    elapsed: stopwatch.elapsed,
    running: stopwatch.running,
    scrambled,
    userSolved,
    drag: tileDrag.drag,
    tileHandlers: tileDrag.handlers,
    gridRef,
    shuffle,
    reset,
    onKeyDown,
  };
}
