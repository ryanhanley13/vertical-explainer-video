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

export const QuoteScene: React.FC<Props> = ({ content, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Animated quotation mark
  const quoteProgress = spring({
    frame,
    fps,
    config: { damping: 200 },
    delay: 0,
  });
  const quoteScale = interpolate(quoteProgress, [0, 1], [0.5, 1]);
  const quoteOpacity = interpolate(quoteProgress, [0, 1], [0, 0.3]);

  return (
    <Scene backgroundColor={theme.backgroundColor}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 32,
          fontFamily,
          position: "relative",
        }}
      >
        {/* Large decorative quote mark */}
        <div
          style={{
            fontSize: 200,
            fontWeight: 700,
            color: theme.accentColor,
            opacity: quoteOpacity,
            transform: `scale(${quoteScale})`,
            lineHeight: 1,
            position: "absolute",
            top: -80,
            left: "10%",
          }}
        >
          &ldquo;
        </div>

        {content.quoteText && (
          <TextReveal
            text={content.quoteText}
            fontSize={44}
            fontWeight={400}
            color={theme.textColor}
            delay={10}
          />
        )}

        {/* Accent divider line */}
        <FadeIn delay={30}>
          <div
            style={{
              width: 60,
              height: 3,
              backgroundColor: theme.accentColor,
              borderRadius: 2,
            }}
          />
        </FadeIn>

        {content.quoteAttribution && (
          <TextReveal
            text={content.quoteAttribution}
            fontSize={28}
            fontWeight={700}
            color={theme.mutedColor}
            delay={35}
          />
        )}
      </div>
    </Scene>
  );
};
