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
import { regularPolygon, lerpPoints, pointsToPath } from "../../utils/motion";

const { fontFamily } = loadFont("normal", {
  weights: ["400", "700"],
  subsets: ["latin"],
});

type Props = { content: SceneContent; theme: Theme };

/**
 * Technical Blueprint Construction — wireframe shapes morph through
 * geometric stages with construction lines, measurement ticks,
 * vertex markers, and angular grid. Mechanical, precise rotation.
 */
export const MorphShapesScene: React.FC<Props> = ({ content, theme }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const cx = width / 2;
  const cy = height / 2;

  // Morph stages: triangle → square → pentagon → hexagon → circle-ish
  const morphStages = [3, 4, 5, 6, 12];
  const stageCount = morphStages.length;

  const targetPoints = 12;
  const normalizePolygon = (sides: number, r: number): [number, number][] => {
    const raw = regularPolygon(cx, cy, r, sides);
    const result: [number, number][] = [];
    for (let i = 0; i < targetPoints; i++) {
      const t = i / targetPoints;
      const idx = t * sides;
      const a = Math.floor(idx) % sides;
      const b = (a + 1) % sides;
      const frac = idx - Math.floor(idx);
      result.push([
        raw[a][0] + (raw[b][0] - raw[a][0]) * frac,
        raw[a][1] + (raw[b][1] - raw[a][1]) * frac,
      ]);
    }
    return result;
  };

  const shapeRadius = 180;
  const normalizedShapes = morphStages.map((sides) =>
    normalizePolygon(sides, shapeRadius)
  );

  // Cycle through morph stages
  const cycleDuration = 30;
  const totalCycle = cycleDuration * (stageCount - 1);
  const cycleFrame = frame % totalCycle;
  const stageIdx = Math.min(
    Math.floor(cycleFrame / cycleDuration),
    stageCount - 2
  );
  const morphT = (cycleFrame - stageIdx * cycleDuration) / cycleDuration;

  const morphProgress = interpolate(morphT, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const currentPoints = lerpPoints(
    normalizedShapes[stageIdx],
    normalizedShapes[stageIdx + 1],
    morphProgress
  );
  const pathD = pointsToPath(currentPoints);

  // Precise mechanical rotation
  const rotation = frame * 0.4;

  // Inner shape (counter-rotating, smaller)
  const innerPoints = lerpPoints(
    normalizedShapes[(stageIdx + 2) % stageCount],
    normalizedShapes[(stageIdx + 3) % stageCount],
    morphProgress
  );
  const innerPath = pointsToPath(
    innerPoints.map(([x, y]) => [
      cx + (x - cx) * 0.4,
      cy + (y - cy) * 0.4,
    ])
  );

  // Entrance
  const entranceProgress = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 100 },
    delay: 0,
  });
  const entranceScale = interpolate(entranceProgress, [0, 1], [0, 1]);
  const entranceOpacity = interpolate(entranceProgress, [0, 1], [0, 1]);

  // ── Construction lines from center to each vertex ──
  const constructionLineOpacity = interpolate(
    entranceProgress,
    [0, 0.5, 1],
    [0, 0.2, 0.1]
  );

  // ── Angular grid background — concentric measurement rings ──
  const gridRings = [80, 130, 180, 240, 310];

  // ── Vertex markers with measurement annotations ──
  const vertexMarkerSize = 5;

  // ── Outer measurement ticks (protractor style) ──
  const outerTickCount = 36; // every 10 degrees
  const outerTicks = Array.from({ length: outerTickCount }, (_, i) => {
    const angle = (i / outerTickCount) * Math.PI * 2;
    const isMajor = i % 3 === 0; // every 30 degrees
    return { angle, isMajor };
  });

  return (
    <AbsoluteFill style={{ backgroundColor: theme.backgroundColor }}>
      {/* SVG layer */}
      <AbsoluteFill
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: entranceOpacity,
        }}
      >
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <defs>
            <filter id="constructGlow">
              <feGaussianBlur stdDeviation="3" />
            </filter>
          </defs>

          {/* Background angular grid — concentric dotted rings */}
          {gridRings.map((r, i) => {
            const gridProgress = spring({
              frame,
              fps,
              delay: i * 2,
              config: { damping: 20, stiffness: 80 },
            });
            const opacity = interpolate(
              gridProgress,
              [0, 0.5, 1],
              [0, 0.12, 0.06]
            );
            return (
              <circle
                key={`grid-${i}`}
                cx={cx}
                cy={cy}
                r={r * entranceScale}
                fill="none"
                stroke={theme.accentColor}
                strokeWidth={0.4}
                opacity={opacity}
                strokeDasharray={i % 2 === 0 ? "2 6" : "1 4"}
              />
            );
          })}

          {/* Outer measurement ticks (protractor) */}
          {outerTicks.map((tick, i) => {
            const tickProgress = spring({
              frame,
              fps,
              delay: 4 + Math.floor(i / 3),
              config: { damping: 22, stiffness: 100 },
            });
            const innerR = 300;
            const outerR = tick.isMajor ? 325 : 312;
            const opacity = interpolate(
              tickProgress,
              [0, 1],
              [0, tick.isMajor ? 0.3 : 0.12]
            );
            return (
              <line
                key={`otick-${i}`}
                x1={cx + Math.cos(tick.angle) * innerR * entranceScale}
                y1={cy + Math.sin(tick.angle) * innerR * entranceScale}
                x2={cx + Math.cos(tick.angle) * outerR * entranceScale}
                y2={cy + Math.sin(tick.angle) * outerR * entranceScale}
                stroke={theme.accentColor}
                strokeWidth={tick.isMajor ? 1 : 0.4}
                opacity={opacity}
              />
            );
          })}

          {/* Construction lines — center to each active vertex */}
          {currentPoints.map(([px, py], i) => {
            // Transform with rotation
            const dx = px - cx;
            const dy = py - cy;
            const rad = (rotation * Math.PI) / 180;
            const rx = dx * Math.cos(rad) - dy * Math.sin(rad);
            const ry = dx * Math.sin(rad) + dy * Math.cos(rad);
            const vx = cx + rx * entranceScale;
            const vy = cy + ry * entranceScale;

            return (
              <line
                key={`const-${i}`}
                x1={cx}
                y1={cy}
                x2={vx}
                y2={vy}
                stroke={theme.accentColor}
                strokeWidth={0.3}
                opacity={constructionLineOpacity}
                strokeDasharray="3 5"
              />
            );
          })}

          {/* Outer morphing shape wireframe */}
          <g
            style={{
              transformOrigin: `${cx}px ${cy}px`,
              transform: `rotate(${rotation}deg) scale(${entranceScale})`,
            }}
          >
            {/* Shape outline */}
            <path
              d={pathD}
              fill="none"
              stroke={theme.accentColor}
              strokeWidth={2}
              opacity={0.5}
            />
            {/* Dashed inner trace (construction blueprint effect) */}
            <path
              d={pointsToPath(
                currentPoints.map(([x, y]) => [
                  cx + (x - cx) * 0.92,
                  cy + (y - cy) * 0.92,
                ])
              )}
              fill="none"
              stroke={theme.accentColor}
              strokeWidth={0.5}
              opacity={0.15}
              strokeDasharray="4 4"
            />
          </g>

          {/* Inner morphing shape (counter-rotate) */}
          <g
            style={{
              transformOrigin: `${cx}px ${cy}px`,
              transform: `rotate(${-rotation * 1.5}deg) scale(${entranceScale})`,
            }}
          >
            <path
              d={innerPath}
              fill="none"
              stroke={theme.accentColor}
              strokeWidth={1.2}
              opacity={0.3}
            />
          </g>

          {/* Vertex markers — diamond + circle at each vertex */}
          {currentPoints.map(([px, py], i) => {
            const dx = px - cx;
            const dy = py - cy;
            const rad = (rotation * Math.PI) / 180;
            const rx = dx * Math.cos(rad) - dy * Math.sin(rad);
            const ry = dx * Math.sin(rad) + dy * Math.cos(rad);
            const vx = cx + rx * entranceScale;
            const vy = cy + ry * entranceScale;

            const vertexProgress = spring({
              frame,
              fps,
              delay: 3 + i,
              config: { damping: 18, stiffness: 110 },
            });
            const vOpacity = interpolate(
              vertexProgress,
              [0, 0.3, 1],
              [0, 0.7, 0.45]
            );

            return (
              <React.Fragment key={`vertex-${i}`}>
                {/* Outer circle */}
                <circle
                  cx={vx}
                  cy={vy}
                  r={vertexMarkerSize * 1.8}
                  fill="none"
                  stroke={theme.accentColor}
                  strokeWidth={0.5}
                  opacity={vOpacity * 0.5}
                />
                {/* Diamond */}
                <rect
                  x={vx - vertexMarkerSize * 0.5}
                  y={vy - vertexMarkerSize * 0.5}
                  width={vertexMarkerSize}
                  height={vertexMarkerSize}
                  fill={theme.accentColor}
                  opacity={vOpacity}
                  transform={`rotate(45 ${vx} ${vy})`}
                />
              </React.Fragment>
            );
          })}

          {/* Center technical marker */}
          <circle
            cx={cx}
            cy={cy}
            r={3 * entranceScale}
            fill={theme.accentColor}
            opacity={0.9}
          />
          <circle
            cx={cx}
            cy={cy}
            r={10 * entranceScale}
            fill="none"
            stroke={theme.accentColor}
            strokeWidth={0.6}
            opacity={0.35}
          />
          {/* Center cross */}
          <line
            x1={cx - 18 * entranceScale}
            y1={cy}
            x2={cx - 6 * entranceScale}
            y2={cy}
            stroke={theme.accentColor}
            strokeWidth={0.6}
            opacity={0.4 * entranceOpacity}
          />
          <line
            x1={cx + 6 * entranceScale}
            y1={cy}
            x2={cx + 18 * entranceScale}
            y2={cy}
            stroke={theme.accentColor}
            strokeWidth={0.6}
            opacity={0.4 * entranceOpacity}
          />
          <line
            x1={cx}
            y1={cy - 18 * entranceScale}
            x2={cx}
            y2={cy - 6 * entranceScale}
            stroke={theme.accentColor}
            strokeWidth={0.6}
            opacity={0.4 * entranceOpacity}
          />
          <line
            x1={cx}
            y1={cy + 6 * entranceScale}
            x2={cx}
            y2={cy + 18 * entranceScale}
            stroke={theme.accentColor}
            strokeWidth={0.6}
            opacity={0.4 * entranceOpacity}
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
            fontSize={52}
            fontWeight={700}
            color={theme.textColor}
            delay={8}
          />
        )}
        {content.subtitle && (
          <TextReveal
            text={content.subtitle}
            fontSize={34}
            fontWeight={400}
            color={theme.mutedColor}
            delay={18}
          />
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
