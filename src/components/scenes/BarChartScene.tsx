import React from "react";
import { loadFont } from "@remotion/google-fonts/Inter";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { SceneContent, Theme } from "../../types/schema";
import { Scene } from "../Scene";
import { TextReveal } from "../TextReveal";

const { fontFamily } = loadFont("normal", {
  weights: ["400", "700"],
  subsets: ["latin"],
});

type Props = { content: SceneContent; theme: Theme };

const STAGGER_DELAY = 6;
const BAR_MAX_HEIGHT = 600;
const BAR_WIDTH = 64;
const BAR_GAP = 24;

export const BarChartScene: React.FC<Props> = ({ content, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const bars = content.bars ?? [];
  const maxValue = Math.max(...bars.map((b) => b.value), 1);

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
        {content.chartTitle && (
          <TextReveal
            text={content.chartTitle}
            fontSize={36}
            fontWeight={700}
            color={theme.textColor}
            delay={5}
          />
        )}

        {/* Chart area */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            gap: BAR_GAP,
            height: BAR_MAX_HEIGHT,
          }}
        >
          {bars.map((bar, i) => {
            const heightProgress = spring({
              frame,
              fps,
              delay: 15 + i * STAGGER_DELAY,
              config: { damping: 200 },
            });
            const barHeight =
              heightProgress * (bar.value / maxValue) * (BAR_MAX_HEIGHT - 80);
            const barColor = bar.color ?? theme.accentColor;

            return (
              <div
                key={bar.label}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                {/* Value label */}
                <span
                  style={{
                    fontSize: 20,
                    fontWeight: 700,
                    color: theme.textColor,
                    opacity: heightProgress,
                    fontFamily,
                  }}
                >
                  {bar.value}
                </span>

                {/* Bar */}
                <div
                  style={{
                    width: BAR_WIDTH,
                    height: barHeight,
                    backgroundColor: barColor,
                    borderRadius: 8,
                  }}
                />

                {/* Label */}
                <span
                  style={{
                    fontSize: 18,
                    color: theme.mutedColor,
                    opacity: heightProgress,
                    fontFamily,
                    textAlign: "center",
                    maxWidth: BAR_WIDTH + 20,
                  }}
                >
                  {bar.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </Scene>
  );
};
