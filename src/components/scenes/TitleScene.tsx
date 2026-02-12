import React from "react";
import { loadFont } from "@remotion/google-fonts/Inter";
import type { SceneContent, Theme } from "../../types/schema";
import { Scene } from "../Scene";
import { TextReveal } from "../TextReveal";
import { AnimatedIcon } from "../AnimatedIcon";

const { fontFamily } = loadFont("normal", {
  weights: ["400", "700"],
  subsets: ["latin"],
});

type Props = { content: SceneContent; theme: Theme };

export const TitleScene: React.FC<Props> = ({ content, theme }) => {
  return (
    <Scene backgroundColor={theme.backgroundColor}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
          fontFamily,
        }}
      >
        {content.icon && (
          <AnimatedIcon
            icon={content.icon}
            size={64}
            color={theme.accentColor}
            delay={2}
          />
        )}
        {content.heading && (
          <TextReveal
            text={content.heading}
            fontSize={32}
            fontWeight={400}
            color={theme.accentColor}
            delay={3}
          />
        )}
        {content.title && (
          <TextReveal
            text={content.title}
            fontSize={56}
            fontWeight={700}
            color={theme.textColor}
            delay={content.heading ? 8 : 5}
          />
        )}
        {content.subtitle && (
          <TextReveal
            text={content.subtitle}
            fontSize={36}
            fontWeight={400}
            color={theme.mutedColor}
            delay={12}
          />
        )}
      </div>
    </Scene>
  );
};
