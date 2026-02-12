import React from "react";
import { loadFont } from "@remotion/google-fonts/Inter";
import {
  spring,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
  AbsoluteFill,
} from "remotion";
import type { SceneContent, Theme } from "../../types/schema";
import { TextReveal } from "../TextReveal";
import { seededRandom, regularPolygon, pointsToSvg } from "../../utils/motion";

const { fontFamily } = loadFont("normal", {
  weights: ["400", "700"],
  subsets: ["latin"],
});

type Props = { content: SceneContent; theme: Theme };

export const GeometricFlowScene: React.FC<Props> = ({ content, theme }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const seed = content.seed ?? 42;
  const rng = seededRandom(seed);

  const cx = width / 2;
  const cy = height / 2;

  // Generate layers of shapes with different parallax speeds
  const layers = Array.from({ length: 3 }, (_, layerIdx) => {
    const speed = 0.3 + layerIdx * 0.4; // Slower bg, faster fg
    const shapeCount = 4 + layerIdx * 2;
    const baseOpacity = 0.08 + layerIdx * 0.06;

    const shapes = Array.from({ length: shapeCount }, (_, i) => {
      const sides = 3 + Math.floor(rng() * 4); // 3-6 sides
      const radius = 30 + rng() * 80;
      const startX = rng() * width;
      const startY = rng() * height;
      const rotSpeed = (rng() - 0.5) * 0.04;
      const driftX = (rng() - 0.5) * 100;
      const driftY = (rng() - 0.5) * 80;

      return { id: `${layerIdx}-${i}`, sides, radius, startX, startY, rotSpeed, driftX, driftY };
    });

    return { layerIdx, speed, shapes, baseOpacity };
  });

  // Pulsing concentric rings
  const ringCount = 5;
  const rings = Array.from({ length: ringCount }, (_, i) => {
    const pulseProgress = spring({
      frame,
      fps,
      delay: i * 8,
      config: { damping: 200 },
      durationInFrames: 30,
    });
    const radius = interpolate(pulseProgress, [0, 1], [0, 80 + i * 60]);
    const opacity = interpolate(pulseProgress, [0, 0.5, 1], [0, 0.15, 0.05]);
    return { radius, opacity };
  });

  // Flowing lines
  const lineCount = 6;
  const lines = Array.from({ length: lineCount }, (_, i) => {
    const lineRng = seededRandom(seed + 100 + i);
    const y1 = lineRng() * height;
    const y2 = y1 + (lineRng() - 0.5) * 200;
    const lineProgress = spring({
      frame,
      fps,
      delay: 5 + i * 5,
      config: { damping: 200 },
      durationInFrames: 40,
    });
    const x2 = interpolate(lineProgress, [0, 1], [0, width]);
    return { y1, y2, x2, opacity: 0.08 + lineRng() * 0.08 };
  });

  return (
    <AbsoluteFill style={{ backgroundColor: theme.backgroundColor }}>
      {/* Geometric layers */}
      <AbsoluteFill>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          {/* Concentric rings */}
          {rings.map((ring, i) => (
            <circle
              key={`ring-${i}`}
              cx={cx}
              cy={cy}
              r={ring.radius}
              fill="none"
              stroke={theme.accentColor}
              strokeWidth={1}
              opacity={ring.opacity}
            />
          ))}

          {/* Flowing lines */}
          {lines.map((line, i) => (
            <line
              key={`line-${i}`}
              x1={0}
              y1={line.y1}
              x2={line.x2}
              y2={line.y2}
              stroke={theme.accentColor}
              strokeWidth={1}
              opacity={line.opacity}
              strokeLinecap="round"
            />
          ))}

          {/* Parallax shape layers */}
          {layers.map((layer) =>
            layer.shapes.map((shape) => {
              const t = frame * layer.speed;
              const x = shape.startX + Math.sin(t * 0.01) * shape.driftX;
              const y = shape.startY + Math.cos(t * 0.012) * shape.driftY;
              const rotation = t * shape.rotSpeed;

              const entranceProgress = spring({
                frame,
                fps,
                delay: Math.floor(rng() * 20),
                config: { damping: 200 },
              });
              const scale = interpolate(entranceProgress, [0, 1], [0, 1]);

              const points = regularPolygon(0, 0, shape.radius * scale, shape.sides, rotation);

              return (
                <polygon
                  key={shape.id}
                  points={pointsToSvg(points)}
                  fill="none"
                  stroke={theme.accentColor}
                  strokeWidth={1.5}
                  opacity={layer.baseOpacity * entranceProgress}
                  transform={`translate(${x}, ${y})`}
                />
              );
            })
          )}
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
        {content.heading && (
          <TextReveal
            text={content.heading}
            fontSize={32}
            fontWeight={400}
            color={theme.accentColor}
            delay={10}
          />
        )}
        {content.title && (
          <TextReveal
            text={content.title}
            fontSize={56}
            fontWeight={700}
            color={theme.textColor}
            delay={18}
          />
        )}
        {content.subtitle && (
          <TextReveal
            text={content.subtitle}
            fontSize={36}
            fontWeight={400}
            color={theme.mutedColor}
            delay={30}
          />
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
