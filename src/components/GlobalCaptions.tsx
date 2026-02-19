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
  allWordTimings: WordTiming[];
  theme: Theme;
};

/**
 * Global caption overlay — renders outside TransitionSeries so it
 * uses the true global frame. Since <Audio> also plays from global
 * frame 0, audioTimeSec = globalFrame / fps aligns perfectly with
 * the voiceover at every point in the video.
 *
 * This eliminates the caption-gap problem where scene-scoped captions
 * couldn't show words spoken before the scene's visual start.
 */
export const GlobalCaptions: React.FC<Props> = ({
  allWordTimings,
  theme,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Global frame → audio time. Matches <Audio> exactly.
  const audioTimeSec = frame / fps;

  // Group words into chunks of 3-5 for display
  const captionGroups = useMemo(() => {
    const groups: { words: WordTiming[]; startSec: number; endSec: number }[] =
      [];
    const MAX_WORDS = 5;

    let i = 0;
    while (i < allWordTimings.length) {
      const chunk: WordTiming[] = [];
      const chunkStart = allWordTimings[i].startSec;

      while (chunk.length < MAX_WORDS && i < allWordTimings.length) {
        chunk.push(allWordTimings[i]);
        i++;
        // Break on natural pause (gap > 0.3s) after at least 3 words
        if (i < allWordTimings.length && chunk.length >= 3) {
          const gap =
            allWordTimings[i].startSec - allWordTimings[i - 1].endSec;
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
  }, [allWordTimings]);

  if (allWordTimings.length === 0) return null;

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
  const lastWord = allWordTimings[allWordTimings.length - 1];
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
  // Convert group start time to global frame for spring delay
  const groupStartFrame = Math.max(
    0,
    Math.round((group.startSec - 0.06) * fps)
  );
  const entranceProgress = spring({
    frame,
    fps,
    delay: groupStartFrame,
    config: { damping: 18, stiffness: 140, mass: 0.6 },
  });

  // --- Smooth exit ---
  const groupEndFrame = Math.round((group.endSec + 0.15) * fps);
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
