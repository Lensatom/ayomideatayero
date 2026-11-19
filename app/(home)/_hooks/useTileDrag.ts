import { type RefObject, useRef, useState } from "react";
import { DRAG_COMMIT, TAP_SLOP_PX, neighbours } from "../_helpers";

type DragState = {
  tile: number;
  position: number;
  ux: number;
  uy: number;
  startX: number;
  startY: number;
  tilePx: number;
  pointerId: number;
};

type Options = {
  size: number;
  enabled: boolean;
  gridRef: RefObject<HTMLElement | null>;
  getGap: () => number;
  /** Called with the tile's board position when a tap or a long enough drag commits a move. */
  onMove: (position: number) => void;
};

/** Pointer handling for dragging (or tapping) a tile towards the gap. */
export function useTileDrag({ size, enabled, gridRef, getGap, onMove }: Options) {
  const dragRef = useRef<DragState | null>(null);
  const [drag, setDrag] = useState<{ tile: number; offset: number } | null>(null);

  function distance(e: React.PointerEvent) {
    const d = dragRef.current!;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    const along = Math.min(d.tilePx, Math.max(0, dx * d.ux + dy * d.uy));
    return { along, travel: Math.hypot(dx, dy) };
  }

  function onPointerDown(e: React.PointerEvent<HTMLButtonElement>, tile: number, position: number) {
    if (!enabled || dragRef.current || (e.pointerType === "mouse" && e.button !== 0)) return;
    const gap = getGap();
    if (!neighbours(gap, size).includes(position)) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      tile,
      position,
      ux: (gap % size) - (position % size),
      uy: Math.floor(gap / size) - Math.floor(position / size),
      startX: e.clientX,
      startY: e.clientY,
      tilePx: (gridRef.current?.clientWidth ?? 0) / size,
      pointerId: e.pointerId,
    };
    setDrag({ tile, offset: 0 });
  }

  function onPointerMove(e: React.PointerEvent) {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.pointerId) return;
    setDrag({ tile: d.tile, offset: distance(e).along });
  }

  function onPointerUp(e: React.PointerEvent) {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.pointerId) return;
    const { along, travel } = distance(e);
    dragRef.current = null;
    setDrag(null);
    if (travel < TAP_SLOP_PX || along >= d.tilePx * DRAG_COMMIT) onMove(d.position);
  }

  function onPointerCancel(e: React.PointerEvent) {
    if (dragRef.current?.pointerId !== e.pointerId) return;
    dragRef.current = null;
    setDrag(null);
  }

  return { drag, handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel } };
}
