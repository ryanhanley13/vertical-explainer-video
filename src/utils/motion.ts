/**
 * Shared utilities for motion graphics scenes.
 * All helpers are pure functions — no hooks, no side effects.
 */

/** Seeded PRNG (mulberry32). Deterministic random for particle positions. */
export function seededRandom(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Generate an array of particle positions with seeded randomness. */
export function generateParticles(
  count: number,
  seed: number,
  width: number,
  height: number
) {
  const rng = seededRandom(seed);
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: rng() * width,
    y: rng() * height,
    size: 2 + rng() * 6,
    delay: Math.floor(rng() * 20),
    speed: 0.5 + rng() * 1.5,
    angle: rng() * Math.PI * 2,
    opacity: 0.3 + rng() * 0.7,
  }));
}

/** Lerp between two numbers. */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

/** Interpolate between two SVG path point arrays (same length). */
export function lerpPoints(
  from: [number, number][],
  to: [number, number][],
  t: number
): [number, number][] {
  return from.map((p, i) => [lerp(p[0], to[i][0], t), lerp(p[1], to[i][1], t)]);
}

/** Convert point array to SVG polygon points string. */
export function pointsToSvg(points: [number, number][]): string {
  return points.map((p) => `${p[0]},${p[1]}`).join(" ");
}

/** Convert point array to SVG path d string. */
export function pointsToPath(points: [number, number][], closed = true): string {
  if (points.length === 0) return "";
  const [first, ...rest] = points;
  let d = `M ${first[0]} ${first[1]}`;
  for (const p of rest) {
    d += ` L ${p[0]} ${p[1]}`;
  }
  if (closed) d += " Z";
  return d;
}

/** Generate regular polygon points. */
export function regularPolygon(
  cx: number,
  cy: number,
  radius: number,
  sides: number,
  rotation = 0
): [number, number][] {
  return Array.from({ length: sides }, (_, i) => {
    const angle = (i / sides) * Math.PI * 2 + rotation;
    return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
  });
}
