import React from "react";
import { loadFont } from "@remotion/google-fonts/Inter";
import {
  spring,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { SceneContent, Theme } from "../../types/schema";
import { Scene } from "../Scene";
import { TextReveal } from "../TextReveal";
import { FadeIn } from "../FadeIn";

const { fontFamily } = loadFont("normal", {
  weights: ["400", "700"],
  subsets: ["latin"],
});

type Props = { content: SceneContent; theme: Theme };

export const ComparisonScene: React.FC<Props> = ({ content, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const left = content.leftColumn;
  const right = content.rightColumn;
  const vsLabel = content.vsLabel ?? "vs";

  // VS badge animation
  const vsProgress = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 200 },
    delay: 20,
  });
  const vsScale = interpolate(vsProgress, [0, 1], [0, 1]);
  const vsOpacity = interpolate(vsProgress, [0, 1], [0, 1]);

  return (
    <Scene backgroundColor={theme.backgroundColor}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 32,
          fontFamily,
          width: "100%",
        }}
      >
        {content.heading && (
          <TextReveal
            text={content.heading}
            fontSize={32}
            fontWeight={400}
            color={theme.accentColor}
            delay={5}
          />
        )}
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: 32,
            width: "100%",
            justifyContent: "center",
          }}
        >
          {/* Left column */}
          {left && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 16,
                flex: 1,
              }}
            >
              <FadeIn delay={10}>
                <span
                  style={{
                    fontSize: 28,
                    fontWeight: 700,
                    color: left.color ?? "#ef4444",
                    fontFamily,
                  }}
                >
                  {left.label}
                </span>
              </FadeIn>
              {left.items.map((item, i) => (
                <FadeIn key={item} delay={25 + i * 10}>
                  <span
                    style={{
                      fontSize: 24,
                      color: theme.mutedColor,
                      fontFamily,
                      textAlign: "center",
                    }}
                  >
                    {item}
                  </span>
                </FadeIn>
              ))}
            </div>
          )}

          {/* VS badge */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginTop: 8,
              opacity: vsOpacity,
              transform: `scale(${vsScale})`,
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 24,
                backgroundColor: theme.accentColor,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 18,
                fontWeight: 700,
                color: "#fff",
                fontFamily,
              }}
            >
              {vsLabel}
            </div>
          </div>

          {/* Right column */}
          {right && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 16,
                flex: 1,
              }}
            >
              <FadeIn delay={15}>
                <span
                  style={{
                    fontSize: 28,
                    fontWeight: 700,
                    color: right.color ?? "#22c55e",
                    fontFamily,
                  }}
                >
                  {right.label}
                </span>
              </FadeIn>
              {right.items.map((item, i) => (
                <FadeIn key={item} delay={30 + i * 10}>
                  <span
                    style={{
                      fontSize: 24,
                      color: theme.mutedColor,
                      fontFamily,
                      textAlign: "center",
                    }}
                  >
                    {item}
                  </span>
                </FadeIn>
              ))}
            </div>
          )}
        </div>
      </div>
    </Scene>
  );
};
