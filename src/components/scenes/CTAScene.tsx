import React from "react";
import { loadFont } from "@remotion/google-fonts/Inter";
import type { SceneContent, Theme } from "../../types/schema";
import { Scene } from "../Scene";
import { TextReveal } from "../TextReveal";
import { FadeIn } from "../FadeIn";
import { AnimatedIcon } from "../AnimatedIcon";

const { fontFamily } = loadFont("normal", {
  weights: ["400", "700"],
  subsets: ["latin"],
});

type Props = { content: SceneContent; theme: Theme };

export const CTAScene: React.FC<Props> = ({ content, theme }) => {
  return (
    <Scene backgroundColor={theme.backgroundColor}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 32,
          fontFamily,
        }}
      >
        {content.icon && (
          <AnimatedIcon
            icon={content.icon}
            size={72}
            color={theme.accentColor}
            delay={5}
          />
        )}
        {content.title && (
          <TextReveal
            text={content.title}
            fontSize={56}
            fontWeight={700}
            color={theme.textColor}
            delay={10}
          />
        )}
        {content.buttonText && (
          <FadeIn delay={30}>
            <div
              style={{
                marginTop: 16,
                padding: "16px 48px",
                borderRadius: 100,
                border: `2px solid ${theme.accentColor}`,
                fontSize: 28,
                fontWeight: 700,
                color: theme.accentColor,
                fontFamily,
              }}
            >
              {content.buttonText}
            </div>
          </FadeIn>
        )}
      </div>
    </Scene>
  );
};
