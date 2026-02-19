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

// ── Custom Motion Graphics Utilities ──

import { spring, interpolate, Easing } from "remotion";
import type { Theme, CustomMotionAnimation } from "../types/schema";

/** Resolve color token to hex value. Use "accent", "text", "muted", "bg", "highlight", "none", or a hex string. */
export function resolveColor(token: string | undefined, theme: Theme): string {
  if (!token || token === "none") return "none";
  switch (token) {
    case "accent": return theme.accentColor;
    case "text": return theme.textColor;
    case "muted": return theme.mutedColor;
    case "bg": return theme.backgroundColor;
    case "highlight": return theme.highlightColor;
    default: return token; // pass hex through
  }
}

/** Interpolate between two hex colors. Simple RGB lerp. */
export function lerpColor(from: string, to: string, t: number): string {
  const parse = (hex: string) => {
    const h = hex.replace("#", "");
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  };
  const [r1, g1, b1] = parse(from);
  const [r2, g2, b2] = parse(to);
  const r = Math.round(lerp(r1, r2, t));
  const g = Math.round(lerp(g1, g2, t));
  const b = Math.round(lerp(b1, b2, t));
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

/** Build SVG arc path segment. */
export function arcPath(
  cx: number, cy: number, r: number,
  startAngleDeg: number, endAngleDeg: number
): string {
  const startRad = (startAngleDeg - 90) * (Math.PI / 180);
  const endRad = (endAngleDeg - 90) * (Math.PI / 180);
  const x1 = cx + Math.cos(startRad) * r;
  const y1 = cy + Math.sin(startRad) * r;
  const x2 = cx + Math.cos(endRad) * r;
  const y2 = cy + Math.sin(endRad) * r;
  const largeArc = endAngleDeg - startAngleDeg > 180 ? 1 : 0;
  return `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`;
}

/** Build SVG sector (filled arc wedge) path. */
export function sectorPath(
  cx: number, cy: number, r: number,
  startAngleDeg: number, endAngleDeg: number
): string {
  const startRad = (startAngleDeg - 90) * (Math.PI / 180);
  const endRad = (endAngleDeg - 90) * (Math.PI / 180);
  const x1 = cx + Math.cos(startRad) * r;
  const y1 = cy + Math.sin(startRad) * r;
  const x2 = cx + Math.cos(endRad) * r;
  const y2 = cy + Math.sin(endRad) * r;
  const largeArc = endAngleDeg - startAngleDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
}

/** Resolved animation state for a single element at a given frame. */
export interface ResolvedAnimState {
  opacity: number;
  scale: number;
  translateX: number;
  translateY: number;
  rotate: number;
  drawProgress: number;
  blurPx: number;
  glowIntensity: number;
  colorProgress: number;
  radiusProgress: number;
}

/** Easing helper: cubic overshoot (ease-out with bounce past target). */
function easeOutBack(t: number, overshoot = 1.70158): number {
  const s = overshoot;
  const t1 = t - 1;
  return t1 * t1 * ((s + 1) * t1 + s) + 1;
}

/** Resolve all animations for an element into computed transform values for the current frame. */
export function resolveAnimations(
  animations: CustomMotionAnimation[] | undefined,
  frame: number,
  fps: number,
  elementIndex: number,
): ResolvedAnimState {
  const state: ResolvedAnimState = {
    opacity: 1,
    scale: 1,
    translateX: 0,
    translateY: 0,
    rotate: 0,
    drawProgress: 1,
    blurPx: 0,
    glowIntensity: 0,
    colorProgress: 0,
    radiusProgress: 1,
  };

  if (!animations || animations.length === 0) return state;

  for (const anim of animations) {
    const delay = anim.delay ?? 0;
    switch (anim.type) {
      case "spring-in": {
        const progress = spring({
          frame,
          fps,
          delay,
          config: {
            damping: anim.damping ?? 12,
            stiffness: anim.stiffness ?? 120,
            mass: anim.mass ?? 0.8,
          },
        });
        state.opacity *= interpolate(progress, [0, 1], [0, 1]);
        // More dramatic entrance: scale from 0 → overshoot → settle
        state.scale *= interpolate(progress, [0, 0.5, 0.85, 1], [0, 1.15, 1.02, 1]);
        break;
      }

      case "cascade": {
        // Multi-step entrance: slide + scale + slight rotation
        const progress = spring({
          frame,
          fps,
          delay,
          config: {
            damping: anim.damping ?? 14,
            stiffness: anim.stiffness ?? 100,
            mass: anim.mass ?? 1,
          },
        });
        state.opacity *= interpolate(progress, [0, 0.3, 1], [0, 0.8, 1]);
        state.scale *= interpolate(progress, [0, 0.4, 0.8, 1], [0.3, 1.12, 1.03, 1]);
        state.translateY += interpolate(progress, [0, 1], [60, 0]);
        state.rotate += interpolate(progress, [0, 0.6, 1], [-8, 2, 0]);
        break;
      }

      case "slide-in": {
        const dir = anim.direction ?? "up";
        const overshootAmt = anim.overshoot ?? 1.15;
        const progress = spring({
          frame,
          fps,
          delay,
          config: {
            damping: anim.damping ?? 16,
            stiffness: anim.stiffness ?? 120,
            mass: anim.mass ?? 0.8,
          },
        });
        state.opacity *= interpolate(progress, [0, 0.3, 1], [0, 0.9, 1]);
        const dist = anim.amplitude ?? 200;
        // Overshoot: go past target then settle
        const pos = interpolate(progress, [0, 0.7, 0.9, 1], [dist, -dist * (overshootAmt - 1) * 0.5, dist * 0.02, 0]);
        switch (dir) {
          case "up": state.translateY += pos; break;
          case "down": state.translateY -= pos; break;
          case "left": state.translateX += pos; break;
          case "right": state.translateX -= pos; break;
        }
        break;
      }

      case "sweep-in": {
        // Angular reveal - element fades in based on angular sweep
        const progress = spring({
          frame,
          fps,
          delay,
          config: {
            damping: anim.damping ?? 20,
            stiffness: anim.stiffness ?? 60,
            mass: anim.mass ?? 1.2,
          },
        });
        state.drawProgress = progress;
        state.opacity *= interpolate(progress, [0, 0.2, 1], [0, 0.5, 1]);
        state.scale *= interpolate(progress, [0, 0.3, 1], [0.7, 1.05, 1]);
        break;
      }

      case "blur-in": {
        const progress = spring({
          frame,
          fps,
          delay,
          config: {
            damping: anim.damping ?? 18,
            stiffness: anim.stiffness ?? 100,
            mass: anim.mass ?? 1,
          },
        });
        state.opacity *= interpolate(progress, [0, 0.5, 1], [0, 0.7, 1]);
        state.blurPx = interpolate(progress, [0, 1], [anim.amplitude ?? 12, 0]);
        state.scale *= interpolate(progress, [0, 1], [1.1, 1]);
        break;
      }

      case "rotate": {
        const speed = anim.speed ?? 0.5;
        state.rotate += frame * speed;
        break;
      }

      case "drift": {
        const speed = anim.speed ?? 0.02;
        const amp = anim.amplitude ?? 15;
        const progress = spring({
          frame,
          fps,
          delay,
          config: { damping: anim.damping ?? 14, stiffness: anim.stiffness ?? 100 },
        });
        state.translateX += Math.sin(frame * speed + elementIndex * 0.5) * amp * progress;
        state.translateY += Math.cos(frame * speed * 0.7 + elementIndex * 0.3) * amp * 0.6 * progress;
        break;
      }

      case "pulse": {
        const speed = anim.speed ?? 0.08;
        const amp = anim.amplitude ?? 0.3;
        const t = Math.sin(frame * speed + elementIndex * 0.7);
        state.opacity *= interpolate(t, [-1, 1], [1 - amp, 1]);
        break;
      }

      case "glow-pulse": {
        const speed = anim.speed ?? 0.06;
        const amp = anim.amplitude ?? 1;
        const t = Math.sin(frame * speed + elementIndex * 0.5);
        state.glowIntensity = interpolate(t, [-1, 1], [0, amp]);
        break;
      }

      case "draw-line": {
        const progress = spring({
          frame,
          fps,
          delay,
          config: {
            damping: anim.damping ?? 18,
            stiffness: anim.stiffness ?? 80,
            mass: anim.mass ?? 1,
          },
        });
        state.drawProgress = progress;
        break;
      }

      case "orbit": {
        const speed = anim.speed ?? 0.3;
        const r = anim.amplitude ?? 50;
        const angle = frame * speed * (Math.PI / 180);
        state.translateX += Math.cos(angle) * r;
        state.translateY += Math.sin(angle) * r;
        break;
      }

      case "scale-pulse": {
        const speed = anim.speed ?? 0.06;
        const amp = anim.amplitude ?? 0.1;
        const t = Math.sin(frame * speed + elementIndex * 0.4);
        state.scale *= interpolate(t, [-1, 1], [1 - amp, 1 + amp]);
        break;
      }

      case "morph-radius": {
        const progress = spring({
          frame,
          fps,
          delay,
          config: {
            damping: anim.damping ?? 20,
            stiffness: anim.stiffness ?? 80,
            mass: anim.mass ?? 1,
          },
        });
        state.radiusProgress = progress;
        break;
      }

      case "color-shift": {
        const progress = spring({
          frame,
          fps,
          delay,
          config: {
            damping: anim.damping ?? 25,
            stiffness: anim.stiffness ?? 60,
            mass: anim.mass ?? 1,
          },
        });
        state.colorProgress = progress;
        break;
      }

      case "path-trace": {
        // Simplified: use draw progress as position along path (0-1)
        const progress = spring({
          frame,
          fps,
          delay,
          config: {
            damping: anim.damping ?? 20,
            stiffness: anim.stiffness ?? 60,
            mass: anim.mass ?? 1.5,
          },
        });
        state.drawProgress = progress;
        break;
      }

      case "typewriter": {
        // Progress represents how much text to reveal (0-1)
        const framesPerChar = anim.speed ? Math.round(1 / anim.speed) : 2;
        const delayedFrame = Math.max(0, frame - delay);
        state.drawProgress = delayedFrame / (framesPerChar * 20); // normalized to ~20 chars
        break;
      }
    }
  }

  return state;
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

/** Compute a quadratic bezier curve control point for smooth connections. */
export function curvedConnectionPath(
  x1: number, y1: number,
  x2: number, y2: number,
  intensity: number = 0.3
): string {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  // Perpendicular offset for curve
  const cpx = mx - dy * intensity;
  const cpy = my + dx * intensity;
  return `M ${x1} ${y1} Q ${cpx} ${cpy} ${x2} ${y2}`;
}
