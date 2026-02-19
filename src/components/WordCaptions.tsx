import React, { useMemo } from "react";
import { loadFont } from "@remotion/google-fonts/Inter";
import {
  useCurrentFrame,
  useVideoConfig,
  AbsoluteFill,
  spring,
  interpolate,
} from "remotion";
import type { WordTiming, Theme } from "../types/schema";

const { fontFamily } = loadFont("normal", {
  weights: ["400", "700", "900"],
  subsets: ["latin"],
});

type Props = {
  wordTimings: WordTiming[];
  sceneStartSec: number;
  theme: Theme;
};

/**
 * Floating word captions — no background box.
 * Active word highlights in accent color (yellow).
 * Positioned at the bottom-third mark of 1920px frame.
 *
 * Timing uses sceneStartSec + localFrame/fps to derive the current
 * voiceover audio position. This matches the undelayed <Audio> element
 * perfectly because both use the same audio-timeline seconds.
 */
export const WordCaptions: React.FC<Props> = ({
  wordTimings,
  sceneStartSec,
  theme,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Current audio time — matches voiceover <Audio> which plays from frame 0
  const audioTimeSec = sceneStartSec + frame / fps;

  // Group words into chunks of 3-5 for display
  const captionGroups = useMemo(() => {
    const groups: { words: WordTiming[]; startSec: number; endSec: number }[] =
      [];
    const MAX_WORDS = 5;

    let i = 0;
    while (i < wordTimings.length) {
      const chunk: WordTiming[] = [];
      const chunkStart = wordTimings[i].startSec;

      while (chunk.length < MAX_WORDS && i < wordTimings.length) {
        chunk.push(wordTimings[i]);
        i++;
        // Break on natural pause (gap > 0.3s) after at least 3 words
        if (i < wordTimings.length && chunk.length >= 3) {
          const gap = wordTimings[i].startSec - wordTimings[i - 1].endSec;
          if (gap > 0.3) break;
        }
      }

      if (chunk.length > 0) {
        groups.push({
          words: chunk,
          startSec: chunkStart,
          endSec: chunk[chunk.length - 1].endSec,
        });
      }
    }

    return groups;
  }, [wordTimings]);

  // Find which group is currently active
  let activeGroupIdx = -1;
  for (let gi = captionGroups.length - 1; gi >= 0; gi--) {
    const g = captionGroups[gi];
    if (audioTimeSec >= g.startSec - 0.08) {
      activeGroupIdx = gi;
      break;
    }
  }

  if (activeGroupIdx < 0) return null;

  const group = captionGroups[activeGroupIdx];

  // Don't show past the last word
  const lastWord = wordTimings[wordTimings.length - 1];
  if (audioTimeSec > lastWord.endSec + 0.5) return null;

  // Don't show in gaps between groups
  if (
    audioTimeSec > group.endSec + 0.25 &&
    activeGroupIdx < captionGroups.length - 1
  ) {
    const nextGroup = captionGroups[activeGroupIdx + 1];
    if (audioTimeSec < nextGroup.startSec - 0.08) return null;
  }

  // --- Smooth entrance (gentle fade + rise) ---
  const groupLocalFrame = Math.max(
    0,
    Math.round((group.startSec - sceneStartSec - 0.06) * fps)
  );
  const entranceProgress = spring({
    frame,
    fps,
    delay: groupLocalFrame,
    config: { damping: 18, stiffness: 140, mass: 0.6 },
  });

  // --- Smooth exit ---
  const groupEndFrame = Math.round(
    (group.endSec - sceneStartSec + 0.15) * fps
  );
  const exitProgress =
    frame > groupEndFrame
      ? interpolate(frame, [groupEndFrame, groupEndFrame + 8], [1, 0], {
          extrapolateRight: "clamp",
        })
      : 1;

  const containerOpacity = Math.min(entranceProgress, exitProgress);
  const containerY = interpolate(entranceProgress, [0, 1], [12, 0]);

  if (containerOpacity < 0.01) return null;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none" as const,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          // Bottom-third mark: ~1380px from top in 1920px frame
          top: 1380,
          display: "flex",
          justifyContent: "center",
        }}
      >
        {/* Floating words — no background box */}
        <div
          style={{
            display: "inline-flex",
            flexWrap: "wrap",
            justifyContent: "center",
            alignItems: "baseline",
            gap: "4px 12px",
            maxWidth: "88%",
            opacity: containerOpacity,
            transform: `translateY(${containerY}px)`,
            fontFamily,
          }}
        >
          {group.words.map((wt, wi) => {
            const isSpoken =
              audioTimeSec >= wt.startSec - 0.04 &&
              audioTimeSec <= wt.endSec + 0.1;
            const hasBeenSpoken = audioTimeSec > wt.endSec + 0.1;

            // ALL words fully visible — only color changes
            const color = isSpoken
              ? theme.accentColor
              : hasBeenSpoken
                ? "#FFFFFF"
                : "rgba(255, 255, 255, 0.85)";

            return (
              <span
                key={`w-${wi}`}
                style={{
                  fontSize: 52,
                  fontWeight: isSpoken ? 900 : 700,
                  color,
                  display: "inline-block",
                  lineHeight: 1.3,
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                  textShadow:
                    "0 2px 8px rgba(0,0,0,0.8), 0 0px 20px rgba(0,0,0,0.5)",
                }}
              >
                {wt.word}
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
