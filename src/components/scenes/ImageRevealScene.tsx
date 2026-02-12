import React from "react";
import { loadFont } from "@remotion/google-fonts/Inter";
import {
  spring,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
  AbsoluteFill,
  Img,
} from "remotion";
import { staticFile } from "remotion";
import type { SceneContent, Theme } from "../../types/schema";
import { TextReveal } from "../TextReveal";

const { fontFamily } = loadFont("normal", {
  weights: ["400", "700"],
  subsets: ["latin"],
});

type Props = { content: SceneContent; theme: Theme };

export const ImageRevealScene: React.FC<Props> = ({ content, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const imageSrc = content.imageSrc ?? "";
  const direction = content.revealDirection ?? "left";

  const revealProgress = spring({
    frame,
    fps,
    config: { damping: 200 },
    delay: 5,
    durationInFrames: 30,
  });

  // Compute clip path based on direction
  let clipPath: string;
  switch (direction) {
    case "left":
      clipPath = `inset(0 ${interpolate(revealProgress, [0, 1], [100, 0])}% 0 0)`;
      break;
    case "right":
      clipPath = `inset(0 0 0 ${interpolate(revealProgress, [0, 1], [100, 0])}%)`;
      break;
    case "up":
      clipPath = `inset(0 0 ${interpolate(revealProgress, [0, 1], [100, 0])}% 0)`;
      break;
    case "down":
      clipPath = `inset(${interpolate(revealProgress, [0, 1], [100, 0])}% 0 0 0)`;
      break;
    case "scale": {
      const scale = interpolate(revealProgress, [0, 1], [0, 1]);
      clipPath = `circle(${scale * 70}% at 50% 50%)`;
      break;
    }
    default:
      clipPath = `inset(0 ${interpolate(revealProgress, [0, 1], [100, 0])}% 0 0)`;
  }

  // Determine if source is remote URL or local file
  const src = imageSrc.startsWith("http") ? imageSrc : staticFile(imageSrc);

  return (
    <AbsoluteFill style={{ backgroundColor: theme.backgroundColor }}>
      {/* Image with reveal */}
      {imageSrc && (
        <AbsoluteFill
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 80,
          }}
        >
          <div
            style={{
              clipPath,
              borderRadius: 16,
              overflow: "hidden",
              maxWidth: "80%",
              maxHeight: "60%",
            }}
          >
            <Img
              src={src}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          </div>
        </AbsoluteFill>
      )}

      {/* Text overlay at bottom */}
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-end",
          padding: 80,
          fontFamily,
        }}
      >
        {content.title && (
          <TextReveal
            text={content.title}
            fontSize={44}
            fontWeight={700}
            color={theme.textColor}
            delay={20}
          />
        )}
        {content.subtitle && (
          <TextReveal
            text={content.subtitle}
            fontSize={28}
            fontWeight={400}
            color={theme.mutedColor}
            delay={30}
          />
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
