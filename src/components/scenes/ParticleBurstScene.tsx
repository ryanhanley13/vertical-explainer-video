import React from "react";
import { loadFont } from "@remotion/google-fonts/Inter";
import {
  spring,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { AbsoluteFill } from "remotion";
import type { SceneContent, Theme } from "../../types/schema";
import { TextReveal } from "../TextReveal";
import { seededRandom } from "../../utils/motion";

const { fontFamily } = loadFont("normal", {
  weights: ["400", "700"],
  subsets: ["latin"],
});

type Props = { content: SceneContent; theme: Theme };

/**
 * Geometric Network Burst — nodes snap into a precise constellation
 * connected by lines, with concentric hexagonal wireframes expanding outward.
 * Scientific, precise, intentional movement.
 */
export const ParticleBurstScene: React.FC<Props> = ({ content, theme }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const count = content.particleCount ?? 60;
  const seed = content.seed ?? 42;
  const rng = seededRandom(seed);

  const cx = width / 2;
  const cy = height / 2;

  // ── Generate node positions on geometric grid (hex lattice) ──
  const nodes = Array.from({ length: count }, (_, i) => {
    // Place nodes on concentric hexagonal shells
    const shell = Math.floor(Math.sqrt(i)) + 1;
    const angleSlot = i % 6;
    const ringOffset = rng() * 0.4 - 0.2; // slight randomness
    const baseAngle =
      (angleSlot / 6) * Math.PI * 2 +
      (shell % 2 === 0 ? Math.PI / 6 : 0) +
      ringOffset;

    const dist = 60 + shell * 55 + rng() * 30;
    const x = cx + Math.cos(baseAngle) * dist;
    const y = cy + Math.sin(baseAngle) * dist;
    const size = 2.5 + rng() * 2.5;
    const delay = Math.floor(shell * 2 + rng() * 4);

    return { id: i, x, y, size, delay, dist, angle: baseAngle };
  });

  // ── Build connections between nearby nodes ──
  const connections: { a: number; b: number; dist: number }[] = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const dx = nodes[i].x - nodes[j].x;
      const dy = nodes[i].y - nodes[j].y;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < 160) {
        connections.push({ a: i, b: j, dist: d });
      }
    }
  }

  // Entrance spring
  const entranceProgress = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 90, mass: 1 },
  });

  // ── Hexagonal wireframe rings ──
  const hexRings = [120, 220, 340, 480];
  const hexPath = (r: number, rotation: number): string => {
    const pts = Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * Math.PI * 2 + rotation;
      return `${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r}`;
    });
    return `M ${pts.join(" L ")} Z`;
  };

  // ── Grid crosshairs — precision measurement lines ──
  const gridLineOpacity = interpolate(entranceProgress, [0, 0.4, 1], [0, 0.12, 0.06]);

  return (
    <AbsoluteFill style={{ backgroundColor: theme.backgroundColor }}>
      {/* SVG layer — all geometric elements */}
      <AbsoluteFill>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <defs>
            <filter id="nodeGlow">
              <feGaussianBlur stdDeviation="3" />
            </filter>
          </defs>

          {/* Grid crosshairs */}
          <line
            x1={cx}
            y1={0}
            x2={cx}
            y2={height}
            stroke={theme.accentColor}
            strokeWidth={0.5}
            opacity={gridLineOpacity}
            strokeDasharray="4 8"
          />
          <line
            x1={0}
            y1={cy}
            x2={width}
            y2={cy}
            stroke={theme.accentColor}
            strokeWidth={0.5}
            opacity={gridLineOpacity}
            strokeDasharray="4 8"
          />
          {/* Diagonal crosshairs */}
          <line
            x1={cx - 600}
            y1={cy - 600}
            x2={cx + 600}
            y2={cy + 600}
            stroke={theme.accentColor}
            strokeWidth={0.3}
            opacity={gridLineOpacity * 0.6}
            strokeDasharray="2 12"
          />
          <line
            x1={cx + 600}
            y1={cy - 600}
            x2={cx - 600}
            y2={cy + 600}
            stroke={theme.accentColor}
            strokeWidth={0.3}
            opacity={gridLineOpacity * 0.6}
            strokeDasharray="2 12"
          />

          {/* Concentric hexagonal wireframes */}
          {hexRings.map((r, i) => {
            const hexProgress = spring({
              frame,
              fps,
              delay: i * 4,
              config: { damping: 18, stiffness: 80 },
            });
            const scale = interpolate(hexProgress, [0, 1], [0.3, 1]);
            const opacity = interpolate(hexProgress, [0, 0.3, 1], [0, 0.35, 0.12]);
            // Slow counter-rotation for each ring
            const rot = frame * (0.003 + i * 0.001) * (i % 2 === 0 ? 1 : -1);

            return (
              <path
                key={`hex-${i}`}
                d={hexPath(r * scale, rot)}
                fill="none"
                stroke={theme.accentColor}
                strokeWidth={i === 0 ? 1.5 : 0.8}
                opacity={opacity}
              />
            );
          })}

          {/* Connection lines between nodes */}
          {connections.map((conn, i) => {
            const na = nodes[conn.a];
            const nb = nodes[conn.b];
            const maxDelay = Math.max(na.delay, nb.delay);
            const lineProgress = spring({
              frame,
              fps,
              delay: maxDelay + 2,
              config: { damping: 20, stiffness: 100 },
            });
            const opacity = interpolate(
              lineProgress,
              [0, 0.5, 1],
              [0, 0.25, 0.12]
            );

            // Animated endpoint — line draws from a to b
            const drawProgress = interpolate(lineProgress, [0, 1], [0, 1]);

            // Node positions with burst
            const burstA = spring({
              frame,
              fps,
              delay: na.delay,
              config: { damping: 16, stiffness: 90, mass: 1 },
            });
            const burstB = spring({
              frame,
              fps,
              delay: nb.delay,
              config: { damping: 16, stiffness: 90, mass: 1 },
            });

            const ax = cx + (na.x - cx) * burstA;
            const ay = cy + (na.y - cy) * burstA;
            const bx = cx + (nb.x - cx) * burstB;
            const by = cy + (nb.y - cy) * burstB;

            const endX = ax + (bx - ax) * drawProgress;
            const endY = ay + (by - ay) * drawProgress;

            return (
              <line
                key={`conn-${i}`}
                x1={ax}
                y1={ay}
                x2={endX}
                y2={endY}
                stroke={theme.accentColor}
                strokeWidth={0.6}
                opacity={opacity}
              />
            );
          })}

          {/* Nodes — burst out from center to grid positions */}
          {nodes.map((node) => {
            const burstProgress = spring({
              frame,
              fps,
              delay: node.delay,
              config: { damping: 16, stiffness: 90, mass: 1 },
            });

            const nx = cx + (node.x - cx) * burstProgress;
            const ny = cy + (node.y - cy) * burstProgress;
            const scale = interpolate(
              burstProgress,
              [0, 0.4, 0.8, 1],
              [0, 1.4, 1.05, 1]
            );
            const opacity = interpolate(
              burstProgress,
              [0, 0.15, 0.6, 1],
              [0, 0.9, 0.7, 0.55]
            );

            return (
              <React.Fragment key={node.id}>
                {/* Glow halo for larger nodes */}
                {node.size > 3.5 && (
                  <circle
                    cx={nx}
                    cy={ny}
                    r={node.size * 3.5 * scale}
                    fill={theme.accentColor}
                    opacity={opacity * 0.08}
                    filter="url(#nodeGlow)"
                  />
                )}
                {/* Node — small precise diamond or circle */}
                {node.id % 3 === 0 ? (
                  // Diamond nodes for variety
                  <rect
                    x={nx - node.size * scale * 0.7}
                    y={ny - node.size * scale * 0.7}
                    width={node.size * scale * 1.4}
                    height={node.size * scale * 1.4}
                    fill={theme.accentColor}
                    opacity={opacity}
                    transform={`rotate(45 ${nx} ${ny})`}
                  />
                ) : (
                  <circle
                    cx={nx}
                    cy={ny}
                    r={node.size * scale}
                    fill={theme.accentColor}
                    opacity={opacity}
                  />
                )}
              </React.Fragment>
            );
          })}

          {/* Center crosshair marker */}
          <circle
            cx={cx}
            cy={cy}
            r={4 * entranceProgress}
            fill={theme.accentColor}
            opacity={0.9}
          />
          <circle
            cx={cx}
            cy={cy}
            r={12 * entranceProgress}
            fill="none"
            stroke={theme.accentColor}
            strokeWidth={1}
            opacity={0.4}
          />
        </svg>
      </AbsoluteFill>

      {/* Text layer */}
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: 60,
          fontFamily,
        }}
      >
        {content.title && (
          <TextReveal
            text={content.title}
            fontSize={56}
            fontWeight={700}
            color={theme.textColor}
            delay={8}
          />
        )}
        {content.subtitle && (
          <TextReveal
            text={content.subtitle}
            fontSize={36}
            fontWeight={400}
            color={theme.mutedColor}
            delay={18}
          />
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
