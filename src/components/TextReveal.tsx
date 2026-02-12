import React from "react";
import {
  spring,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

type TextRevealProps = {
  text: string;
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  direction?: "up" | "down" | "left" | "right";
  delay?: number;
  accentColor?: string;
};

/**
 * Parse `*keyword*` patterns into segments for inline highlighting.
 * Text without asterisks returns a single unhighlighted segment.
 */
const parseHighlights = (
  text: string
): { text: string; highlight: boolean }[] => {
  const parts: { text: string; highlight: boolean }[] = [];
  const regex = /\*([^*]+)\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    // Text before the match
    if (match.index > lastIndex) {
      parts.push({ text: text.slice(lastIndex, match.index), highlight: false });
    }
    // The highlighted keyword
    parts.push({ text: match[1], highlight: true });
    lastIndex = regex.lastIndex;
  }
  // Remaining text after last match
  if (lastIndex < text.length) {
    parts.push({ text: text.slice(lastIndex), highlight: false });
  }
  // If no asterisks found, return original text as single segment
  if (parts.length === 0) {
    parts.push({ text, highlight: false });
  }
  return parts;
};

export const TextReveal: React.FC<TextRevealProps> = ({
  text,
  fontSize = 64,
  fontWeight = 700,
  color = "#ffffff",
  direction = "up",
  delay = 0,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 120, mass: 0.6 },
    delay,
  });

  const opacity = interpolate(progress, [0, 1], [0, 1]);

  const offset = interpolate(progress, [0, 1], [40, 0]);
  const transform = {
    up: `translateY(${offset}px)`,
    down: `translateY(${-offset}px)`,
    left: `translateX(${offset}px)`,
    right: `translateX(${-offset}px)`,
  }[direction];

  const segments = accentColor ? parseHighlights(text) : null;

  return (
    <div
      style={{
        opacity,
        transform,
        fontSize,
        fontWeight,
        color,
        lineHeight: 1.2,
        textAlign: "center" as const,
        maxWidth: "85%",
      }}
    >
      {segments
        ? segments.map((seg, i) =>
            seg.highlight ? (
              <span
                key={i}
                style={{
                  color: accentColor,
                  fontWeight: 700,
                }}
              >
                {seg.text}
              </span>
            ) : (
              <span key={i}>{seg.text}</span>
            )
          )
        : text}
    </div>
  );
};
