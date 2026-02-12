import React from "react";
import { spring, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

type FadeInProps = {
  children: React.ReactNode;
  delay?: number;
  scale?: boolean;
};

export const FadeIn: React.FC<FadeInProps> = ({
  children,
  delay = 0,
  scale = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame,
    fps,
    config: { damping: 200 },
    delay,
  });

  const opacity = interpolate(progress, [0, 1], [0, 1]);
  const scaleValue = scale
    ? interpolate(progress, [0, 1], [0.8, 1])
    : 1;

  return (
    <div
      style={{
        opacity,
        transform: `scale(${scaleValue})`,
      }}
    >
      {children}
    </div>
  );
};
