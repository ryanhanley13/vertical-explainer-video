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

const { fontFamily } = loadFont("normal", {
  weights: ["400", "700"],
  subsets: ["latin"],
});

type Props = { content: SceneContent; theme: Theme };

/**
 * FlowDiagramScene — Labeled nodes connected by animated arrows
 * showing A → B → C relationships. SVG-based with staggered springs
 * and line-draw animation. Supports horizontal and vertical layouts.
 */
export const FlowDiagramScene: React.FC<Props> = ({ content, theme }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const nodes = content.flowNodes ?? [];
  const direction = content.flowDirection ?? "horizontal";
  const nodeCount = nodes.length;

  if (nodeCount === 0) {
    return <AbsoluteFill style={{ backgroundColor: theme.backgroundColor }} />;
  }

  // Layout calculations
  const isHorizontal = direction === "horizontal";

  // Node sizing — auto-scale based on count
  const pillPadX = 32;
  const pillPadY = 16;
  const fontSize = nodeCount <= 3 ? 28 : 22;
  const pillHeight = fontSize + pillPadY * 2;
  const pillWidth = nodeCount <= 3 ? 240 : 200;
  const arrowGap = nodeCount <= 3 ? 80 : 50;

  // Center the diagram in the frame
  const cx = width / 2;
  const cy = height / 2 - 40; // slight upward offset for title below

  // Calculate node positions
  const nodePositions = nodes.map((_, i) => {
    if (isHorizontal) {
      const totalWidth = nodeCount * pillWidth + (nodeCount - 1) * arrowGap;
      const startX = cx - totalWidth / 2;
      return {
        x: startX + i * (pillWidth + arrowGap) + pillWidth / 2,
        y: cy,
      };
    } else {
      const totalHeight = nodeCount * pillHeight + (nodeCount - 1) * arrowGap;
      const startY = cy - totalHeight / 2;
      return {
        x: cx,
        y: startY + i * (pillHeight + arrowGap) + pillHeight / 2,
      };
    }
  });

  // Arrow head size
  const arrowSize = 10;

  return (
    <AbsoluteFill style={{ backgroundColor: theme.backgroundColor }}>
      {/* SVG layer for nodes, arrows, and labels */}
      <AbsoluteFill>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <defs>
            {/* Arrowhead marker */}
            <marker
              id="flowArrow"
              markerWidth={arrowSize}
              markerHeight={arrowSize}
              refX={arrowSize - 1}
              refY={arrowSize / 2}
              orient="auto"
            >
              <polygon
                points={`0,0 ${arrowSize},${arrowSize / 2} 0,${arrowSize}`}
                fill={theme.accentColor}
              />
            </marker>
          </defs>

          {/* Arrows between nodes */}
          {nodePositions.slice(0, -1).map((fromPos, i) => {
            const toPos = nodePositions[i + 1];
            const arrowDelay = 10 + i * 15 + 10;

            const drawProgress = spring({
              frame,
              fps,
              delay: arrowDelay,
              config: { damping: 20, stiffness: 80 },
            });

            // Arrow endpoints
            let x1: number, y1: number, x2: number, y2: number;
            if (isHorizontal) {
              x1 = fromPos.x + pillWidth / 2 + 4;
              y1 = fromPos.y;
              x2 = toPos.x - pillWidth / 2 - 4;
              y2 = toPos.y;
            } else {
              x1 = fromPos.x;
              y1 = fromPos.y + pillHeight / 2 + 4;
              x2 = toPos.x;
              y2 = toPos.y - pillHeight / 2 - 4;
            }

            const lineLen = Math.sqrt(
              (x2 - x1) ** 2 + (y2 - y1) ** 2
            );
            const dashOffset = interpolate(
              drawProgress,
              [0, 1],
              [lineLen, 0]
            );
            const arrowOpacity = interpolate(
              drawProgress,
              [0, 0.3, 1],
              [0, 0.6, 0.8]
            );

            // Arrowhead fades in as line completes
            const headOpacity = interpolate(
              drawProgress,
              [0.7, 1],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            );

            return (
              <React.Fragment key={`arrow-${i}`}>
                {/* Line drawing animation */}
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={theme.accentColor}
                  strokeWidth={2}
                  opacity={arrowOpacity}
                  strokeDasharray={lineLen}
                  strokeDashoffset={dashOffset}
                />
                {/* Arrowhead */}
                <polygon
                  points={
                    isHorizontal
                      ? `${x2 - arrowSize},${y2 - arrowSize / 2} ${x2},${y2} ${x2 - arrowSize},${y2 + arrowSize / 2}`
                      : `${x2 - arrowSize / 2},${y2 - arrowSize} ${x2},${y2} ${x2 + arrowSize / 2},${y2 - arrowSize}`
                  }
                  fill={theme.accentColor}
                  opacity={headOpacity}
                />
              </React.Fragment>
            );
          })}

          {/* Nodes — rounded-rect pills */}
          {nodePositions.map((pos, i) => {
            const nodeDelay = 5 + i * 15;

            const nodeProgress = spring({
              frame,
              fps,
              delay: nodeDelay,
              config: { damping: 12, stiffness: 100, mass: 0.8 },
            });

            const nodeScale = interpolate(
              nodeProgress,
              [0, 1],
              [0.5, 1]
            );
            const nodeOpacity = interpolate(
              nodeProgress,
              [0, 0.3, 1],
              [0, 1, 1]
            );

            const rx = pillWidth / 2;
            const ry = pillHeight / 2;

            return (
              <g
                key={`node-${i}`}
                opacity={nodeOpacity}
                style={{
                  transformOrigin: `${pos.x}px ${pos.y}px`,
                  transform: `scale(${nodeScale})`,
                }}
              >
                {/* Pill background */}
                <rect
                  x={pos.x - rx}
                  y={pos.y - ry}
                  width={pillWidth}
                  height={pillHeight}
                  rx={pillHeight / 2}
                  ry={pillHeight / 2}
                  fill="rgba(255, 255, 255, 0.06)"
                  stroke={theme.accentColor}
                  strokeWidth={1.5}
                  opacity={0.7}
                />
                {/* Subtle glow */}
                <rect
                  x={pos.x - rx}
                  y={pos.y - ry}
                  width={pillWidth}
                  height={pillHeight}
                  rx={pillHeight / 2}
                  ry={pillHeight / 2}
                  fill="none"
                  stroke={theme.accentColor}
                  strokeWidth={4}
                  opacity={0.08}
                />
                {/* Label */}
                <text
                  x={pos.x}
                  y={pos.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={theme.textColor}
                  fontSize={fontSize}
                  fontWeight={700}
                  fontFamily={fontFamily}
                >
                  {nodes[i].label}
                </text>
              </g>
            );
          })}
        </svg>
      </AbsoluteFill>

      {/* Text layer below diagram */}
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-end",
          paddingBottom: isHorizontal ? 280 : 160,
          fontFamily,
        }}
      >
        {content.title && (
          <TextReveal
            text={content.title}
            fontSize={48}
            fontWeight={700}
            color={theme.textColor}
            delay={10 + nodeCount * 15}
            accentColor={theme.accentColor}
          />
        )}
        {content.subtitle && (
          <TextReveal
            text={content.subtitle}
            fontSize={32}
            fontWeight={400}
            color={theme.mutedColor}
            delay={18 + nodeCount * 15}
          />
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
