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

export const StepsScene: React.FC<Props> = ({ content, theme }) => {
  const steps = content.steps ?? [];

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
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 36,
            marginTop: 16,
          }}
        >
          {steps.map((step, i) => (
            <div
              key={step.num}
              style={{ display: "flex", alignItems: "center", gap: 24 }}
            >
              <FadeIn delay={20 + i * 20} scale>
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 12,
                    backgroundColor: theme.accentColor,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 22,
                    fontWeight: 700,
                    color: "#fff",
                    fontFamily,
                  }}
                >
                  {step.num}
                </div>
              </FadeIn>
              <TextReveal
                text={step.label}
                fontSize={40}
                fontWeight={700}
                color={theme.textColor}
                direction="left"
                delay={25 + i * 20}
              />
            </div>
          ))}
        </div>
        {content.icon && (
          <AnimatedIcon
            icon={content.icon}
            size={56}
            color={theme.accentColor}
            delay={20 + steps.length * 20 + 10}
          />
        )}
      </div>
    </Scene>
  );
};
