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

const { fontFamily } = loadFont("normal", {
  weights: ["400", "700"],
  subsets: ["latin"],
});

type Props = { content: SceneContent; theme: Theme };

export const StatScene: React.FC<Props> = ({ content, theme }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const cx = width / 2;
  const cy = height / 2;

  const value = content.statValue ?? 0;
  const suffix = content.statSuffix ?? "";

  // Count-up animation — smooth ease
  const countProgress = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 80, mass: 0.7 },
    delay: 5,
  });
  const displayValue = Math.round(interpolate(countProgress, [0, 1], [0, value]));

  // Scale entrance — gentle rise from 0.7 to 1 (not 0.4 → 1 which is too punchy)
  const scaleProgress = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 100, mass: 0.6 },
    delay: 5,
  });
  const scale = interpolate(scaleProgress, [0, 1], [0.7, 1]);

  // Pulsing glow behind the stat number
  const glowPulse = interpolate(
    Math.sin(frame * 0.08),
    [-1, 1],
    [0.6, 1.3]
  );

  // Background ring that expands when the count completes
  const ringProgress = spring({
    frame,
    fps,
    delay: 25,
    config: { damping: 16, stiffness: 60, mass: 0.8 },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: theme.backgroundColor }}>
      {/* Background expanding ring */}
      <AbsoluteFill>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <circle
            cx={cx}
            cy={cy}
            r={interpolate(ringProgress, [0, 1], [0, 300])}
            fill="none"
            stroke={theme.accentColor}
            strokeWidth={2}
            opacity={interpolate(ringProgress, [0, 0.3, 1], [0, 0.3, 0.05])}
          />
          <circle
            cx={cx}
            cy={cy}
            r={interpolate(ringProgress, [0, 1], [0, 200])}
            fill="none"
            stroke={theme.accentColor}
            strokeWidth={1.5}
            opacity={interpolate(ringProgress, [0, 0.3, 1], [0, 0.25, 0.08])}
          />
        </svg>
      </AbsoluteFill>

      {/* Content */}
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 20,
          fontFamily,
        }}
      >
        {content.heading && (
          <TextReveal
            text={content.heading}
            fontSize={32}
            fontWeight={400}
            color={theme.accentColor}
            delay={3}
          />
        )}
        <div
          style={{
            fontSize: 120,
            fontWeight: 700,
            color: theme.textColor,
            transform: `scale(${scale})`,
            fontFamily,
            textShadow: `
              0 0 ${10 * glowPulse}px ${theme.accentColor}88,
              0 0 ${30 * glowPulse}px ${theme.accentColor}44,
              0 0 ${60 * glowPulse}px ${theme.accentColor}22
            `,
          }}
        >
          {displayValue}
          {suffix}
        </div>
        {content.statLabel && (
          <TextReveal
            text={content.statLabel}
            fontSize={36}
            fontWeight={400}
            color={theme.mutedColor}
            delay={20}
          />
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
