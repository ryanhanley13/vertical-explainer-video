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
 * ProgressMeterScene — Animated horizontal progress bar that fills
 * to a target percentage with labeled milestone markers.
 * Large counting number above, glow pulse on leading edge.
 */
export const ProgressMeterScene: React.FC<Props> = ({ content, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const targetValue = content.meterValue ?? 0;
  const markers = content.meterMarkers ?? [];

  // Bar dimensions
  const trackWidth = 700;
  const trackHeight = 36;

  // Fill animation — smooth spring
  const fillProgress = spring({
    frame,
    fps,
    config: { damping: 200 },
    delay: 8,
    durationInFrames: 40,
  });

  const currentValue = interpolate(fillProgress, [0, 1], [0, targetValue]);
  const fillWidth = (currentValue / 100) * trackWidth;
  const displayNumber = Math.round(currentValue);

  // Number scale punch
  const scaleProgress = spring({
    frame,
    fps,
    config: { damping: 10, stiffness: 200, mass: 0.8 },
    delay: 8,
  });
  const numberScale = interpolate(scaleProgress, [0, 1], [0.4, 1]);

  // Pulsing glow on the fill bar leading edge
  const glowPulse = interpolate(
    Math.sin(frame * 0.1),
    [-1, 1],
    [0.4, 1]
  );

  // Entrance for track
  const trackEntrance = spring({
    frame,
    fps,
    config: { damping: 200 },
    delay: 3,
  });
  const trackOpacity = interpolate(trackEntrance, [0, 1], [0, 1]);
  const trackScale = interpolate(trackEntrance, [0, 1], [0.9, 1]);

  return (
    <AbsoluteFill style={{ backgroundColor: theme.backgroundColor }}>
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 24,
          fontFamily,
          padding: 60,
        }}
      >
        {/* Heading */}
        {content.heading && (
          <TextReveal
            text={content.heading}
            fontSize={32}
            fontWeight={400}
            color={theme.accentColor}
            delay={3}
          />
        )}

        {/* Large counting number */}
        <div
          style={{
            fontSize: 100,
            fontWeight: 700,
            color: theme.textColor,
            transform: `scale(${numberScale})`,
            fontFamily,
            textShadow: `
              0 0 ${10 * glowPulse}px ${theme.accentColor}66,
              0 0 ${30 * glowPulse}px ${theme.accentColor}33
            `,
            marginBottom: 8,
          }}
        >
          {displayNumber}
          {content.statSuffix ?? "%"}
        </div>

        {/* Track + fill bar */}
        <div
          style={{
            opacity: trackOpacity,
            transform: `scaleX(${trackScale})`,
            position: "relative",
            width: trackWidth,
            height: trackHeight,
          }}
        >
          {/* Background track */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: trackWidth,
              height: trackHeight,
              borderRadius: trackHeight / 2,
              backgroundColor: "rgba(255, 255, 255, 0.08)",
              border: "1px solid rgba(255, 255, 255, 0.06)",
            }}
          />

          {/* Fill bar */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: Math.max(fillWidth, trackHeight),
              height: trackHeight,
              borderRadius: trackHeight / 2,
              background: `linear-gradient(90deg, ${theme.accentColor}cc, ${theme.accentColor})`,
              boxShadow: `
                0 0 ${12 * glowPulse}px ${theme.accentColor}44,
                0 0 ${24 * glowPulse}px ${theme.accentColor}22
              `,
              transition: "none",
            }}
          />

          {/* Milestone markers */}
          {markers.map((marker, i) => {
            const markerX = (marker.value / 100) * trackWidth;
            const markerDelay = 20 + i * 6;
            const markerProgress = spring({
              frame,
              fps,
              config: { damping: 200 },
              delay: markerDelay,
            });
            const markerOpacity = interpolate(markerProgress, [0, 1], [0, 1]);
            const markerSlide = interpolate(markerProgress, [0, 1], [10, 0]);

            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: markerX,
                  top: -8,
                  opacity: markerOpacity,
                  transform: `translateX(-0.5px) translateY(${markerSlide}px)`,
                }}
              >
                {/* Tick line */}
                <div
                  style={{
                    width: 1,
                    height: trackHeight + 16,
                    backgroundColor: "rgba(255, 255, 255, 0.25)",
                  }}
                />
                {/* Label */}
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 400,
                    color: theme.mutedColor,
                    whiteSpace: "nowrap",
                    textAlign: "center",
                    transform: "translateX(-50%)",
                    marginTop: 8,
                    fontFamily,
                    marginLeft: 0.5,
                  }}
                >
                  {marker.label}
                </div>
              </div>
            );
          })}
        </div>

        {/* Meter label */}
        {content.meterLabel && (
          <div style={{ marginTop: markers.length > 0 ? 36 : 12 }}>
            <TextReveal
              text={content.meterLabel}
              fontSize={30}
              fontWeight={400}
              color={theme.mutedColor}
              delay={25}
            />
          </div>
        )}

        {/* Title below (supports keyword highlighting) */}
        {content.title && (
          <div style={{ marginTop: 16 }}>
            <TextReveal
              text={content.title}
              fontSize={44}
              fontWeight={700}
              color={theme.textColor}
              delay={30}
              accentColor={theme.accentColor}
            />
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
