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
 * Precision Scanner Reveal — rotating scan arm, concentric targeting rings
 * with degree tick marks, angular measurement grid, HUD-style reveal.
 * Scientific, diagnostic, intentional.
 */
export const RadialRevealScene: React.FC<Props> = ({ content, theme }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const cx = width / 2;
  const cy = height / 2;

  // ── Scan arm rotation — sweeps around revealing content ──
  const scanProgress = spring({
    frame,
    fps,
    delay: 0,
    config: { damping: 30, stiffness: 40, mass: 1.5 },
  });
  const scanAngle = interpolate(scanProgress, [0, 1], [0, Math.PI * 2.5]);

  // ── Concentric targeting rings with tick marks ──
  const ringRadii = [80, 160, 260, 380];
  const rings = ringRadii.map((r, i) => {
    const progress = spring({
      frame,
      fps,
      delay: i * 3 + 2,
      config: { damping: 22, stiffness: 100 },
    });
    return { r, progress };
  });

  // ── Degree tick marks on outer ring ──
  const tickCount = 72; // every 5 degrees
  const ticks = Array.from({ length: tickCount }, (_, i) => {
    const angle = (i / tickCount) * Math.PI * 2 - Math.PI / 2;
    const isMajor = i % 6 === 0; // every 30 degrees
    const innerR = 370;
    const outerR = isMajor ? 395 : 385;
    return { angle, innerR, outerR, isMajor };
  });

  // ── Angular sector fills — swept area behind scan arm ──
  const sectorOpacity = interpolate(scanProgress, [0, 0.3, 1], [0, 0.06, 0.03]);

  // Build swept sector arc path
  const buildArcPath = (startAngle: number, endAngle: number, r: number): string => {
    const x1 = cx + Math.cos(startAngle) * r;
    const y1 = cy + Math.sin(startAngle) * r;
    const x2 = cx + Math.cos(endAngle) * r;
    const y2 = cy + Math.sin(endAngle) * r;
    const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
    return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
  };

  // ── Data readout nodes — small markers that appear on rings ──
  const dataNodes = [
    { ring: 0, angle: Math.PI * 0.3, delay: 8 },
    { ring: 1, angle: Math.PI * 0.8, delay: 12 },
    { ring: 1, angle: Math.PI * 1.7, delay: 14 },
    { ring: 2, angle: Math.PI * 0.5, delay: 10 },
    { ring: 2, angle: Math.PI * 1.2, delay: 16 },
    { ring: 2, angle: Math.PI * 1.9, delay: 18 },
    { ring: 3, angle: Math.PI * 0.1, delay: 15 },
    { ring: 3, angle: Math.PI * 0.7, delay: 20 },
    { ring: 3, angle: Math.PI * 1.4, delay: 22 },
  ];

  // ── Horizontal scan lines (subtle) ──
  const scanLineCount = 8;
  const scanLines = Array.from({ length: scanLineCount }, (_, i) => {
    const yPos = cy - 350 + (i * 700) / (scanLineCount - 1);
    const lineProgress = spring({
      frame,
      fps,
      delay: 4 + i * 2,
      config: { damping: 25, stiffness: 80 },
    });
    return { yPos, progress: lineProgress };
  });

  // Content entrance
  const contentProgress = spring({
    frame,
    fps,
    delay: 8,
    config: { damping: 14, stiffness: 100 },
  });
  const contentScale = interpolate(contentProgress, [0, 1], [0.85, 1]);
  const contentOpacity = interpolate(contentProgress, [0, 1], [0, 1]);

  return (
    <AbsoluteFill style={{ backgroundColor: theme.backgroundColor }}>
      {/* SVG layer */}
      <AbsoluteFill>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <defs>
            <filter id="scanGlow">
              <feGaussianBlur stdDeviation="4" />
            </filter>
            <filter id="dataNodeGlow">
              <feGaussianBlur stdDeviation="2" />
            </filter>
          </defs>

          {/* Swept sector fill */}
          {scanAngle > 0.1 && (
            <path
              d={buildArcPath(-Math.PI / 2, scanAngle - Math.PI / 2, 380)}
              fill={theme.accentColor}
              opacity={sectorOpacity}
            />
          )}

          {/* Horizontal scan lines */}
          {scanLines.map((sl, i) => {
            const drawWidth = interpolate(sl.progress, [0, 1], [0, 400]);
            const opacity = interpolate(sl.progress, [0, 0.3, 1], [0, 0.1, 0.04]);
            return (
              <line
                key={`scanline-${i}`}
                x1={cx - drawWidth}
                y1={sl.yPos}
                x2={cx + drawWidth}
                y2={sl.yPos}
                stroke={theme.accentColor}
                strokeWidth={0.4}
                opacity={opacity}
                strokeDasharray="3 6"
              />
            );
          })}

          {/* Concentric targeting rings */}
          {rings.map((ring, i) => {
            const scale = interpolate(ring.progress, [0, 1], [0.5, 1]);
            const opacity = interpolate(
              ring.progress,
              [0, 0.3, 1],
              [0, 0.4, i === 0 ? 0.25 : 0.12]
            );
            return (
              <circle
                key={`ring-${i}`}
                cx={cx}
                cy={cy}
                r={ring.r * scale}
                fill="none"
                stroke={theme.accentColor}
                strokeWidth={i === 0 ? 1.2 : 0.6}
                opacity={opacity}
              />
            );
          })}

          {/* Degree tick marks */}
          {ticks.map((tick, i) => {
            const tickProgress = spring({
              frame,
              fps,
              delay: 6 + Math.floor(i / 6),
              config: { damping: 25, stiffness: 120 },
            });
            const opacity = interpolate(
              tickProgress,
              [0, 1],
              [0, tick.isMajor ? 0.35 : 0.15]
            );
            return (
              <line
                key={`tick-${i}`}
                x1={cx + Math.cos(tick.angle) * tick.innerR * tickProgress}
                y1={cy + Math.sin(tick.angle) * tick.innerR * tickProgress}
                x2={cx + Math.cos(tick.angle) * tick.outerR * tickProgress}
                y2={cy + Math.sin(tick.angle) * tick.outerR * tickProgress}
                stroke={theme.accentColor}
                strokeWidth={tick.isMajor ? 1.2 : 0.5}
                opacity={opacity}
              />
            );
          })}

          {/* Scan arm — the rotating line */}
          {(() => {
            const armLen = 420;
            const armOpacity = interpolate(
              scanProgress,
              [0, 0.05, 0.9, 1],
              [0, 0.7, 0.5, 0.2]
            );
            const armAngle = scanAngle - Math.PI / 2;
            return (
              <>
                {/* Glow line */}
                <line
                  x1={cx}
                  y1={cy}
                  x2={cx + Math.cos(armAngle) * armLen}
                  y2={cy + Math.sin(armAngle) * armLen}
                  stroke={theme.accentColor}
                  strokeWidth={4}
                  opacity={armOpacity * 0.15}
                  filter="url(#scanGlow)"
                />
                {/* Sharp line */}
                <line
                  x1={cx}
                  y1={cy}
                  x2={cx + Math.cos(armAngle) * armLen}
                  y2={cy + Math.sin(armAngle) * armLen}
                  stroke={theme.accentColor}
                  strokeWidth={1.2}
                  opacity={armOpacity}
                />
                {/* Tip dot */}
                <circle
                  cx={cx + Math.cos(armAngle) * armLen}
                  cy={cy + Math.sin(armAngle) * armLen}
                  r={3}
                  fill={theme.accentColor}
                  opacity={armOpacity}
                />
              </>
            );
          })()}

          {/* Data readout nodes on rings */}
          {dataNodes.map((dn, i) => {
            const nodeProgress = spring({
              frame,
              fps,
              delay: dn.delay,
              config: { damping: 16, stiffness: 100 },
            });
            const r = ringRadii[dn.ring];
            const x = cx + Math.cos(dn.angle) * r;
            const y = cy + Math.sin(dn.angle) * r;
            const scale = interpolate(
              nodeProgress,
              [0, 0.5, 1],
              [0, 1.3, 1]
            );
            const opacity = interpolate(
              nodeProgress,
              [0, 0.2, 1],
              [0, 0.8, 0.5]
            );

            return (
              <React.Fragment key={`dn-${i}`}>
                {/* Glow */}
                <circle
                  cx={x}
                  cy={y}
                  r={8 * scale}
                  fill={theme.accentColor}
                  opacity={opacity * 0.1}
                  filter="url(#dataNodeGlow)"
                />
                {/* Diamond marker */}
                <rect
                  x={x - 3 * scale}
                  y={y - 3 * scale}
                  width={6 * scale}
                  height={6 * scale}
                  fill={theme.accentColor}
                  opacity={opacity}
                  transform={`rotate(45 ${x} ${y})`}
                />
                {/* Short connecting line to ring */}
                <line
                  x1={x}
                  y1={y}
                  x2={x + Math.cos(dn.angle) * 15}
                  y2={y + Math.sin(dn.angle) * 15}
                  stroke={theme.accentColor}
                  strokeWidth={0.5}
                  opacity={opacity * 0.4}
                />
              </React.Fragment>
            );
          })}

          {/* Center targeting crosshair */}
          <circle
            cx={cx}
            cy={cy}
            r={4 * contentProgress}
            fill={theme.accentColor}
            opacity={0.9}
          />
          <circle
            cx={cx}
            cy={cy}
            r={14 * contentProgress}
            fill="none"
            stroke={theme.accentColor}
            strokeWidth={0.8}
            opacity={0.4}
          />
          {/* Cross */}
          <line
            x1={cx - 22 * contentProgress}
            y1={cy}
            x2={cx - 8 * contentProgress}
            y2={cy}
            stroke={theme.accentColor}
            strokeWidth={0.8}
            opacity={0.5 * contentProgress}
          />
          <line
            x1={cx + 8 * contentProgress}
            y1={cy}
            x2={cx + 22 * contentProgress}
            y2={cy}
            stroke={theme.accentColor}
            strokeWidth={0.8}
            opacity={0.5 * contentProgress}
          />
          <line
            x1={cx}
            y1={cy - 22 * contentProgress}
            x2={cx}
            y2={cy - 8 * contentProgress}
            stroke={theme.accentColor}
            strokeWidth={0.8}
            opacity={0.5 * contentProgress}
          />
          <line
            x1={cx}
            y1={cy + 8 * contentProgress}
            x2={cx}
            y2={cy + 22 * contentProgress}
            stroke={theme.accentColor}
            strokeWidth={0.8}
            opacity={0.5 * contentProgress}
          />
        </svg>
      </AbsoluteFill>

      {/* Text content */}
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: 60,
          fontFamily,
          opacity: contentOpacity,
          transform: `scale(${contentScale})`,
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
            delay={14}
          />
        )}
        {content.subtitle && (
          <TextReveal
            text={content.subtitle}
            fontSize={36}
            fontWeight={400}
            color={theme.mutedColor}
            delay={22}
          />
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
