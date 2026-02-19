import React from "react";
import {
  spring,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

type AnimatedIconProps = {
  icon: "circle" | "diamond" | "line" | "arrow-right" | "check" | "dots";
  size?: number;
  color?: string;
  delay?: number;
};

const CircleIcon: React.FC<{ size: number; color: string; progress: number }> = ({
  size,
  color,
  progress,
}) => {
  const circumference = Math.PI * (size - 4);
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={(size - 4) / 2}
        fill="none"
        stroke={color}
        strokeWidth={3}
        strokeDasharray={circumference}
        strokeDashoffset={strokeDashoffset}
        strokeLinecap="round"
      />
    </svg>
  );
};

const DiamondIcon: React.FC<{ size: number; color: string; progress: number }> = ({
  size,
  color,
  progress,
}) => {
  const h = size / 2;
  const scale = interpolate(progress, [0, 1], [0, 1]);

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <polygon
        points={`${h},2 ${size - 2},${h} ${h},${size - 2} 2,${h}`}
        fill="none"
        stroke={color}
        strokeWidth={3}
        strokeLinejoin="round"
        transform={`scale(${scale})`}
        style={{ transformOrigin: "center" }}
      />
    </svg>
  );
};

const LineIcon: React.FC<{ size: number; color: string; progress: number }> = ({
  size,
  color,
  progress,
}) => {
  const width = size * progress;

  return (
    <svg width={size} height={4} viewBox={`0 0 ${size} 4`}>
      <line
        x1={0}
        y1={2}
        x2={width}
        y2={2}
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
      />
    </svg>
  );
};

const ArrowRightIcon: React.FC<{ size: number; color: string; progress: number }> = ({
  size,
  color,
  progress,
}) => {
  const lineWidth = (size * 0.7) * progress;
  const arrowOpacity = interpolate(progress, [0.6, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <line
        x1={size * 0.15}
        y1={size / 2}
        x2={size * 0.15 + lineWidth}
        y2={size / 2}
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <polyline
        points={`${size * 0.6},${size * 0.3} ${size * 0.85},${size / 2} ${size * 0.6},${size * 0.7}`}
        fill="none"
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={arrowOpacity}
      />
    </svg>
  );
};

const CheckIcon: React.FC<{ size: number; color: string; progress: number }> = ({
  size,
  color,
  progress,
}) => {
  const pathLength = 40;
  const dashoffset = pathLength * (1 - progress);

  return (
    <svg width={size} height={size} viewBox="0 0 40 40">
      <polyline
        points="10,22 18,30 32,12"
        fill="none"
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={pathLength}
        strokeDashoffset={dashoffset}
      />
    </svg>
  );
};

const DotsIcon: React.FC<{ size: number; color: string; progress: number }> = ({
  size,
  color,
  progress,
}) => {
  const dots = [0.15, 0.5, 0.85];

  return (
    <svg width={size} height={size / 3} viewBox={`0 0 ${size} ${size / 3}`}>
      {dots.map((pos, i) => {
        const dotProgress = interpolate(
          progress,
          [i * 0.25, i * 0.25 + 0.4],
          [0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );
        return (
          <circle
            key={i}
            cx={size * pos}
            cy={size / 6}
            r={4 * dotProgress}
            fill={color}
          />
        );
      })}
    </svg>
  );
};

export const AnimatedIcon: React.FC<AnimatedIconProps> = ({
  icon,
  size = 48,
  color = "#ffffff",
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120, mass: 0.5 },
    delay,
  });

  const iconMap = {
    circle: <CircleIcon size={size} color={color} progress={progress} />,
    diamond: <DiamondIcon size={size} color={color} progress={progress} />,
    line: <LineIcon size={size} color={color} progress={progress} />,
    "arrow-right": <ArrowRightIcon size={size} color={color} progress={progress} />,
    check: <CheckIcon size={size} color={color} progress={progress} />,
    dots: <DotsIcon size={size} color={color} progress={progress} />,
  };

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
      {iconMap[icon]}
    </div>
  );
};
