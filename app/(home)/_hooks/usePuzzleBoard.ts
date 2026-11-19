import { useRef, useState } from "react";
import { isSolved, neighbours, solvedBoard } from "../_helpers";

/** Owns the tile layout and the path the gap has travelled since it was last solved. */
export function usePuzzleBoard(size: number) {
  const emptyTile = size * size - 1;
  const [board, setBoard] = useState(() => solvedBoard(size));
  const boardRef = useRef(board);
  const pathRef = useRef<number[]>([emptyTile]);

  const getBoard = () => boardRef.current;

  /** Slides the tile at `position` into the gap. Returns false if it isn't adjacent. */
  function slide(position: number) {
    const current = boardRef.current;
    const gap = current.indexOf(emptyTile);
    if (!neighbours(gap, size).includes(position)) return false;

    const next = [...current];
    [next[gap], next[position]] = [next[position], next[gap]];
    boardRef.current = next;
    setBoard(next);

    const path = pathRef.current;
    if (path.length >= 2 && path[path.length - 2] === position) path.pop();
    else path.push(position);
    if (isSolved(next)) pathRef.current = [position];
    return true;
  }

  /** Moves that undo every slide since the board was last solved. */
  function retracePath() {
    return pathRef.current.slice(0, -1).reverse();
  }

  return { board, emptyTile, getBoard, slide, retracePath };
}
