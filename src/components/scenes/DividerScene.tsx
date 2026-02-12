import React from "react";
import {
  spring,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { SceneContent, Theme } from "../../types/schema";
import { Scene } from "../Scene";
import { AnimatedIcon } from "../AnimatedIcon";

type Props = { content: SceneContent; theme: Theme };

export const DividerScene: React.FC<Props> = ({ content, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const lineProgress = spring({
    frame,
    fps,
    config: { damping: 200 },
    delay: 5,
    durationInFrames: 30,
  });
  const lineWidth = interpolate(lineProgress, [0, 1], [0, 200]);

  return (
    <Scene backgroundColor={theme.backgroundColor}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
        }}
      >
        {content.icon ? (
          <AnimatedIcon
            icon={content.icon}
            size={48}
            color={theme.accentColor}
            delay={5}
          />
        ) : (
          <svg width={200} height={4} viewBox="0 0 200 4">
            <line
              x1={100 - lineWidth / 2}
              y1={2}
              x2={100 + lineWidth / 2}
              y2={2}
              stroke={theme.accentColor}
              strokeWidth={3}
              strokeLinecap="round"
            />
          </svg>
        )}
      </div>
    </Scene>
  );
};
