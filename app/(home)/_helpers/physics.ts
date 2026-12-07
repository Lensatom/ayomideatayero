export const GRAVITY = 1800;
export const SUBSTEPS = 4;
export const WALL_BOUNCE = 0.7;
export const FLOOR_BOUNCE = 0.55;
export const BALL_BOUNCE = 0.8;
export const RIM_BOUNCE = 0.5;
export const ROLL_DRAG = 1.6;
export const SPIN_DRAG = 1.5;
export const CONTACT_SPIN_DRAG = 0.96;
export const IMPACT_SPIN_MIN = 40;
export const REST_SPEED = 4;
export const MAX_SPEED = 2600;
export const CURSOR_R = 10;
export const RIM_R = 4;
export const SAMPLE_MS = 80;
export const SPAWN_GAP_MS = 70;

export type Body = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  live: boolean;
  scoredAt: number;
};

export type Pointer = { x: number; y: number; t: number };

export type Geometry = {
  boardX: number;
  boardTop: number;
  boardBottom: number;
  hoopY: number;
  rimX1: number;
  rimX2: number;
  netH: number;
};

export function radiusFor(width: number) {
  if (width < 480) return 20;
  if (width < 768) return 24;
  return 28;
}

export function geometryFor(w: number, h: number, r: number): Geometry {
  const boardX = w - 22;
  const hoopY = Math.max(r * 5, h * (w < 768 ? 0.55 : 0.38));
  const rimW = r * 3.6;
  return {
    boardX,
    boardTop: hoopY - r * 3.8,
    boardBottom: hoopY + r * 0.9,
    hoopY,
    rimX1: boardX - rimW,
    rimX2: boardX - 2,
    netH: r * 2.2,
  };
}

export function clampSpeed(b: Body) {
  const s = Math.hypot(b.vx, b.vy);
  if (s > MAX_SPEED) {
    b.vx *= MAX_SPEED / s;
    b.vy *= MAX_SPEED / s;
  }
}

export function hitPoint(b: Body, r: number, px: number, py: number, pr: number, bounce: number) {
  const dx = b.x - px;
  const dy = b.y - py;
  const min = r + pr;
  const d2 = dx * dx + dy * dy;
  if (d2 >= min * min) return;
  const d = Math.sqrt(d2) || 0.01;
  const nx = dx / d;
  const ny = dy / d;
  b.x = px + nx * min;
  b.y = py + ny * min;
  const vn = b.vx * nx + b.vy * ny;
  if (vn < 0) {
    b.vx -= (1 + bounce) * vn * nx;
    b.vy -= (1 + bounce) * vn * ny;
  }
}

export function velocityOf(samples: Pointer[]) {
  if (samples.length < 2) return { vx: 0, vy: 0 };
  const a = samples[0];
  const b = samples[samples.length - 1];
  const dt = Math.max(1, b.t - a.t) / 1000;
  return { vx: (b.x - a.x) / dt, vy: (b.y - a.y) / dt };
}

export type World = { w: number; h: number; r: number };
export type PointerState = { active: boolean; samples: Pointer[] };

export const createBody = (): Body => ({
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  angle: 0,
  spin: 0,
  live: false,
  scoredAt: 0,
});

export function rescaleBodies(list: Body[], from: World, to: { w: number; h: number }) {
  if (!from.w || !from.h) return;
  for (const b of list) {
    b.x *= to.w / from.w;
    b.y *= to.h / from.h;
  }
}

/** Drops a ball in at a random spot left of the hoop, its top edge at `top` (court pixels). */
export function launchBody(b: Body, { w, h, r }: World, top = 0) {
  const g = geometryFor(w, h, r);
  b.x = r + Math.random() * Math.max(1, g.rimX1 - r * 3);
  b.y = Math.min(h - r, Math.max(r, top + r));
  b.vx = (Math.random() - 0.5) * 500;
  b.vy = Math.random() * 200;
  b.spin = (Math.random() - 0.5) * 8;
  b.live = true;
}

function followPointer(b: Body, target: Pointer, dt: number, { w, h, r }: World) {
  const nx = b.x + (target.x - b.x) * 0.5;
  const ny = b.y + (target.y - b.y) * 0.5;
  b.vx = (nx - b.x) / dt;
  b.vy = (ny - b.y) / dt;
  b.x = Math.min(w - r, Math.max(r, nx));
  b.y = Math.min(h - r, Math.max(r, ny));
}

function integrate(b: Body, dt: number, { w, h, r }: World) {
  b.vy += GRAVITY * dt;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  b.spin *= Math.max(0, 1 - SPIN_DRAG * dt);
  if (Math.abs(b.spin) < 0.02) b.spin = 0;
  b.angle += b.spin * dt;

  if (b.x < r) {
    b.x = r;
    if (b.vx < 0) b.vx = -b.vx * WALL_BOUNCE;
  } else if (b.x > w - r) {
    b.x = w - r;
    if (b.vx > 0) b.vx = -b.vx * WALL_BOUNCE;
  }
  if (b.y < r) {
    b.y = r;
    if (b.vy < 0) b.vy = -b.vy * WALL_BOUNCE;
  }
  if (b.y >= h - r) {
    b.y = h - r;
    if (b.vy > 0) b.vy = b.vy < 60 ? 0 : -b.vy * FLOOR_BOUNCE;
    b.vx *= Math.max(0, 1 - ROLL_DRAG * dt);
    if (Math.abs(b.vx) < REST_SPEED) b.vx = 0;
    b.spin = b.vx / r;
  }
}

function collideHoop(b: Body, g: Geometry, r: number) {
  hitPoint(b, r, g.rimX1, g.hoopY, RIM_R, RIM_BOUNCE);
  hitPoint(b, r, g.rimX2, g.hoopY, RIM_R, RIM_BOUNCE);
  const by = Math.min(g.boardBottom, Math.max(g.boardTop, b.y));
  hitPoint(b, r, g.boardX, by, 3, RIM_BOUNCE);
}

function droppedThroughHoop(b: Body, prevY: number, g: Geometry, now: number) {
  return (
    prevY < g.hoopY &&
    b.y >= g.hoopY &&
    b.vy > 0 &&
    b.x > g.rimX1 + RIM_R &&
    b.x < g.rimX2 - RIM_R &&
    now - b.scoredAt > 800
  );
}

function collidePair(a: Body, b: Body, r: number, aFixed: boolean, bFixed: boolean) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const min = r * 2;
  const d2 = dx * dx + dy * dy;
  if (d2 >= min * min) return;
  const d = Math.sqrt(d2) || 0.01;
  const nx = dx / d;
  const ny = dy / d;
  const overlap = min - d;
  const aShare = aFixed ? 0 : bFixed ? 1 : 0.5;
  const bShare = bFixed ? 0 : aFixed ? 1 : 0.5;
  a.x -= nx * overlap * aShare;
  a.y -= ny * overlap * aShare;
  b.x += nx * overlap * bShare;
  b.y += ny * overlap * bShare;
  a.spin *= CONTACT_SPIN_DRAG;
  b.spin *= CONTACT_SPIN_DRAG;
  const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  if (rel >= 0) return;
  const impulse = -(1 + BALL_BOUNCE) * rel;
  a.vx -= impulse * nx * aShare;
  a.vy -= impulse * ny * aShare;
  b.vx += impulse * nx * bShare;
  b.vy += impulse * ny * bShare;
  if (-rel > IMPACT_SPIN_MIN) {
    const tangent = (b.vx - a.vx) * -ny + (b.vy - a.vy) * nx;
    a.spin += (tangent / r) * 0.1 * aShare;
    b.spin -= (tangent / r) * 0.1 * bShare;
  }
}

function pushFromCursor(b: Body, c: Pointer, v: { vx: number; vy: number }, r: number) {
  const dx = b.x - c.x;
  const dy = b.y - c.y;
  const min = r + CURSOR_R;
  const d2 = dx * dx + dy * dy;
  if (d2 >= min * min) return;
  const d = Math.sqrt(d2) || 0.01;
  const nx = dx / d;
  const ny = dy / d;
  b.x = c.x + nx * min;
  b.y = c.y + ny * min;
  const rel = (v.vx - b.vx) * nx + (v.vy - b.vy) * ny;
  if (rel > 0) {
    b.vx += nx * rel * 1.15;
    b.vy += ny * rel * 1.15;
  }
  b.spin += ((v.vx * -ny + v.vy * nx) / r) * 0.05;
  clampSpeed(b);
}

/** Advances every ball by one physics substep. Calls `onScore(i)` when ball `i` drops through the hoop. */
export function stepWorld(
  list: Body[],
  world: World,
  grabIndex: number | null,
  pointer: PointerState,
  dt: number,
  now: number,
  onScore: (index: number) => void,
) {
  const g = geometryFor(world.w, world.h, world.r);

  for (let i = 0; i < list.length; i++) {
    const b = list[i];
    if (!b.live) continue;
    if (grabIndex === i) {
      const target = pointer.samples[pointer.samples.length - 1];
      if (target) followPointer(b, target, dt, world);
      continue;
    }
    const prevY = b.y;
    integrate(b, dt, world);
    collideHoop(b, g, world.r);
    if (droppedThroughHoop(b, prevY, g, now)) {
      b.scoredAt = now;
      onScore(i);
    }
  }

  for (let i = 0; i < list.length; i++) {
    if (!list[i].live) continue;
    for (let j = i + 1; j < list.length; j++) {
      if (!list[j].live) continue;
      collidePair(list[i], list[j], world.r, grabIndex === i, grabIndex === j);
    }
  }

  if (pointer.active && grabIndex === null && pointer.samples.length) {
    const c = pointer.samples[pointer.samples.length - 1];
    const v = velocityOf(pointer.samples);
    for (const b of list) if (b.live) pushFromCursor(b, c, v, world.r);
  }

  for (const b of list) clampSpeed(b);
}

/** Sets a ball's velocity so it arcs into the hoop. */
export function aimAtHoop(b: Body, g: Geometry, r: number) {
  const tx = (g.rimX1 + g.rimX2) / 2;
  const ty = g.hoopY - r * 0.5;
  const rise = Math.max(0, b.y - ty) + r * 4;
  const t = Math.max(0.8, Math.sqrt((2 * rise) / GRAVITY) * 1.3);
  b.vx = (tx - b.x) / t;
  b.vy = (ty - b.y) / t - 0.5 * GRAVITY * t;
  b.spin = -6;
}

/** Releases a held ball with the pointer's velocity. */
export function throwBody(b: Body, v: { vx: number; vy: number }, r: number) {
  b.vx = v.vx;
  b.vy = v.vy;
  b.spin = v.vx / r / 2;
  clampSpeed(b);
}
