import React from "react";
import { useCurrentFrame, interpolate } from "remotion";

type GlowProps = {
  color?: string;
  intensity?: number;
  pulse?: boolean;
  pulseSpeed?: number;
  size?: number;
  children: React.ReactNode;
};

/**
 * Wraps children in a glow/bloom effect using stacked box-shadows.
 * Optionally pulses the glow intensity over time.
 */
export const Glow: React.FC<GlowProps> = ({
  color = "rgba(255,255,255,1)",
  intensity = 1,
  pulse = false,
  pulseSpeed = 0.08,
  size = 1,
  children,
}) => {
  const frame = useCurrentFrame();

  const pulseMultiplier = pulse
    ? interpolate(Math.sin(frame * pulseSpeed), [-1, 1], [0.6, 1.4])
    : 1;

  const i = intensity * pulseMultiplier;
  const s = size;

  return (
    <div
      style={{
        filter: `drop-shadow(0 0 ${4 * s * i}px ${color}) drop-shadow(0 0 ${12 * s * i}px ${color}) drop-shadow(0 0 ${30 * s * i}px ${color})`,
      }}
    >
      {children}
    </div>
  );
};

/**
 * A glowing orb/dot — pure CSS with stacked box-shadows for bloom.
 */
export const GlowOrb: React.FC<{
  x: number;
  y: number;
  radius: number;
  color?: string;
  intensity?: number;
  pulse?: boolean;
  pulseSpeed?: number;
}> = ({
  x,
  y,
  radius,
  color = "#ffffff",
  intensity = 1,
  pulse = false,
  pulseSpeed = 0.08,
}) => {
  const frame = useCurrentFrame();

  const i = pulse
    ? intensity * interpolate(Math.sin(frame * pulseSpeed), [-1, 1], [0.6, 1.4])
    : intensity;

  return (
    <div
      style={{
        position: "absolute",
        left: x - radius,
        top: y - radius,
        width: radius * 2,
        height: radius * 2,
        borderRadius: "50%",
        backgroundColor: color,
        boxShadow: `
          0 0 ${6 * i}px ${2 * i}px ${color},
          0 0 ${20 * i}px ${8 * i}px ${color}88,
          0 0 ${50 * i}px ${20 * i}px ${color}44,
          0 0 ${100 * i}px ${40 * i}px ${color}22
        `,
      }}
    />
  );
};
