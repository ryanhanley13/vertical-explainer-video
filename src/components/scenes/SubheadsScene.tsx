import React from "react";
import { loadFont } from "@remotion/google-fonts/Inter";
import type { SceneContent, Theme } from "../../types/schema";
import { Scene } from "../Scene";
import { TextReveal } from "../TextReveal";
import { FadeIn } from "../FadeIn";

const { fontFamily } = loadFont("normal", {
  weights: ["400", "700"],
  subsets: ["latin"],
});

type Props = { content: SceneContent; theme: Theme };

export const SubheadsScene: React.FC<Props> = ({ content, theme }) => {
  const items = content.subheads ?? [];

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
        {content.heading && (
          <TextReveal
            text={content.heading}
            fontSize={32}
            fontWeight={400}
            color={theme.accentColor}
            delay={5}
          />
        )}
        {content.title && (
          <TextReveal
            text={content.title}
            fontSize={48}
            fontWeight={700}
            color={theme.textColor}
            delay={12}
          />
        )}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 28,
            marginTop: 16,
            maxWidth: "85%",
          }}
        >
          {items.map((item, i) => (
            <FadeIn key={item.heading} delay={25 + i * 18}>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                }}
              >
                <span
                  style={{
                    fontSize: 32,
                    fontWeight: 700,
                    color: theme.textColor,
                    fontFamily,
                  }}
                >
                  {item.heading}
                </span>
                <span
                  style={{
                    fontSize: 24,
                    fontWeight: 400,
                    color: theme.mutedColor,
                    fontFamily,
                  }}
                >
                  {item.description}
                </span>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </Scene>
  );
};
