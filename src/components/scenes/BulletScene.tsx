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

export const BulletScene: React.FC<Props> = ({ content, theme }) => {
  const items = content.bullets ?? [];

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
            fontSize={52}
            fontWeight={700}
            color={theme.textColor}
            delay={15}
          />
        )}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 20,
            marginTop: 20,
          }}
        >
          {items.map((item, i) => (
            <div
              key={item.text}
              style={{ display: "flex", alignItems: "center", gap: 16 }}
            >
              {item.icon && (
                <AnimatedIcon
                  icon={item.icon}
                  size={32}
                  color={theme.mutedColor}
                  delay={35 + i * 12}
                />
              )}
              <FadeIn delay={35 + i * 12}>
                <span
                  style={{
                    fontSize: 32,
                    color: theme.mutedColor,
                    fontFamily,
                  }}
                >
                  {item.text}
                </span>
              </FadeIn>
            </div>
          ))}
        </div>
      </div>
    </Scene>
  );
};
