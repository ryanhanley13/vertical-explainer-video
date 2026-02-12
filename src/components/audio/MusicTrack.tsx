import React from "react";
import { Audio } from "@remotion/media";
import { staticFile, interpolate } from "remotion";
import type { SceneConfig } from "../../types/schema";

type Props = {
  file: string;
  volume: number;
  duckTo: number;
  loop: boolean;
  scenes: SceneConfig[];
  fps: number;
};

export const MusicTrack: React.FC<Props> = ({
  file,
  volume,
  duckTo,
  loop,
  scenes,
  fps,
}) => {
  // Precompute voiceover windows (in frames) for volume ducking
  // Only duck for scenes that actually have voiceover text
  const voWindows = scenes
    .filter((scene) => !!scene.voiceoverText?.trim())
    .map((scene) => ({
      start: Math.round(scene.startSec * fps),
      end: Math.round(scene.endSec * fps),
    }));

  const rampFrames = 5; // Smooth 5-frame volume ramp

  const volumeCallback = (f: number): number => {
    // Check if current frame falls within any VO window
    let minDistToVo = Infinity;
    let insideVo = false;

    for (const w of voWindows) {
      if (f >= w.start && f <= w.end) {
        insideVo = true;
        // Distance to nearest edge for ramping
        const distToEdge = Math.min(f - w.start, w.end - f);
        minDistToVo = Math.min(minDistToVo, distToEdge);
        break;
      }
      // Distance to nearest VO window for ramp-in/out
      if (f < w.start) {
        minDistToVo = Math.min(minDistToVo, w.start - f);
      } else if (f > w.end) {
        minDistToVo = Math.min(minDistToVo, f - w.end);
      }
    }

    if (insideVo) {
      // Inside VO: duck with smooth ramp at edges
      const rampProgress = Math.min(1, minDistToVo / rampFrames);
      return interpolate(rampProgress, [0, 1], [volume, duckTo]);
    }

    // Outside VO: ramp back to full volume near VO boundaries
    if (minDistToVo < rampFrames) {
      const rampProgress = minDistToVo / rampFrames;
      return interpolate(rampProgress, [0, 1], [duckTo, volume]);
    }

    return volume;
  };

  return (
    <Audio
      src={staticFile(file)}
      volume={volumeCallback}
      loop={loop}
    />
  );
};
