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
import { FadeIn } from "../FadeIn";

const { fontFamily } = loadFont("normal", {
  weights: ["400", "700"],
  subsets: ["latin"],
});

type Props = { content: SceneContent; theme: Theme };

/**
 * FloatingCardScene — A 3D-perspective card floating in space with
 * narrative-specific content: title, checklist items, body text.
 * CSS perspective transforms create depth. Slow floating bob animation.
 */
export const FloatingCardScene: React.FC<Props> = ({ content, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Card entrance: scale + rotateX spring
  const entranceProgress = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 80, mass: 1 },
    delay: 3,
  });

  const cardScale = interpolate(entranceProgress, [0, 1], [0.5, 1]);
  const cardRotateX = interpolate(entranceProgress, [0, 1], [-15, -5]);
  const cardOpacity = interpolate(entranceProgress, [0, 0.3, 1], [0, 1, 1]);

  // Slow floating bob
  const bobY = Math.sin(frame * 0.05) * 6;

  // Items
  const items = content.cardItems ?? [];

  return (
    <AbsoluteFill style={{ backgroundColor: theme.backgroundColor }}>
      {/* 3D perspective container */}
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          perspective: "1200px",
          fontFamily,
          padding: 40,
        }}
      >
        {/* Floating card */}
        <div
          style={{
            opacity: cardOpacity,
            transform: `
              translateY(${bobY}px)
              scale(${cardScale})
              rotateX(${cardRotateX}deg)
            `,
            transformStyle: "preserve-3d",
            backgroundColor: "rgba(255, 255, 255, 0.06)",
            border: "1px solid rgba(255, 255, 255, 0.10)",
            borderRadius: 24,
            padding: "48px 56px",
            width: "85%",
            maxWidth: 780,
            boxShadow: `
              0 20px 60px rgba(0, 0, 0, 0.4),
              0 4px 20px rgba(0, 0, 0, 0.2),
              inset 0 1px 0 rgba(255, 255, 255, 0.05)
            `,
          }}
        >
          {/* Card title */}
          {content.cardTitle && (
            <FadeIn delay={8}>
              <div
                style={{
                  fontSize: 32,
                  fontWeight: 700,
                  color: theme.accentColor,
                  marginBottom: items.length > 0 || content.cardBody ? 28 : 0,
                  fontFamily,
                }}
              >
                {content.cardTitle}
              </div>
            </FadeIn>
          )}

          {/* Checklist items */}
          {items.map((item, i) => {
            const itemDelay = 14 + i * 8;
            const itemProgress = spring({
              frame,
              fps,
              config: { damping: 200 },
              delay: itemDelay,
            });
            const itemOpacity = interpolate(itemProgress, [0, 1], [0, 1]);
            const itemSlide = interpolate(itemProgress, [0, 1], [20, 0]);

            return (
              <div
                key={i}
                style={{
                  opacity: itemOpacity,
                  transform: `translateX(${itemSlide}px)`,
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  marginBottom: 18,
                  fontFamily,
                }}
              >
                {/* Check / circle indicator */}
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 14,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    backgroundColor: item.checked
                      ? "rgba(74, 222, 128, 0.15)"
                      : "rgba(255, 255, 255, 0.06)",
                    border: `2px solid ${
                      item.checked
                        ? "rgba(74, 222, 128, 0.5)"
                        : "rgba(255, 255, 255, 0.15)"
                    }`,
                  }}
                >
                  {item.checked && (
                    <svg width={16} height={16} viewBox="0 0 16 16">
                      <polyline
                        points="3,8.5 6.5,12 13,4"
                        fill="none"
                        stroke="#4ade80"
                        strokeWidth={2.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </div>
                {/* Item text */}
                <span
                  style={{
                    fontSize: 26,
                    fontWeight: 400,
                    color: item.checked ? theme.textColor : theme.mutedColor,
                    textDecoration: item.checked === false ? "line-through" : "none",
                    textDecorationColor: "rgba(255,255,255,0.2)",
                  }}
                >
                  {item.text}
                </span>
              </div>
            );
          })}

          {/* Card body text */}
          {content.cardBody && (
            <FadeIn delay={14 + items.length * 8}>
              <div
                style={{
                  fontSize: 24,
                  fontWeight: 400,
                  color: theme.mutedColor,
                  lineHeight: 1.5,
                  marginTop: items.length > 0 ? 12 : 0,
                  fontFamily,
                }}
              >
                {content.cardBody}
              </div>
            </FadeIn>
          )}
        </div>

        {/* Title below card (supports *keyword* highlighting) */}
        {content.title && (
          <div style={{ marginTop: 40 }}>
            <TextReveal
              text={content.title}
              fontSize={48}
              fontWeight={700}
              color={theme.textColor}
              delay={20 + items.length * 6}
              accentColor={theme.accentColor}
            />
          </div>
        )}

        {/* Subtitle */}
        {content.subtitle && (
          <TextReveal
            text={content.subtitle}
            fontSize={32}
            fontWeight={400}
            color={theme.mutedColor}
            delay={28 + items.length * 6}
          />
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
