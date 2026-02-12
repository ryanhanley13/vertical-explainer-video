import { CalculateMetadataFunction } from "remotion";
import type { VideoConfig, SceneConfig } from "../types/schema";

export function computeSceneDurationFrames(
  scene: SceneConfig,
  fps: number
): number {
  return Math.max(1, Math.ceil((scene.endSec - scene.startSec) * fps));
}

export function computeSceneAbsoluteStartFrame(
  scenes: SceneConfig[],
  index: number,
  fps: number
): number {
  let frame = 0;
  for (let i = 0; i < index; i++) {
    frame += computeSceneDurationFrames(scenes[i], fps);
    // Subtract transition overlap for each transition between scenes
    if (i < scenes.length - 1) {
      frame -= scenes[i + 1].transitionDurationFrames;
    }
  }
  return Math.max(0, frame);
}

export const calculateVideoMetadata: CalculateMetadataFunction<
  VideoConfig
> = async ({ props }) => {
  const fps = props.fps;

  // Compute scene-based duration
  let sceneTotalFrames = 0;
  for (const scene of props.scenes) {
    sceneTotalFrames += computeSceneDurationFrames(scene, fps);
  }

  // Subtract transition overlaps
  const transitionOverlap = props.scenes
    .slice(1)
    .reduce((sum, s) => sum + s.transitionDurationFrames, 0);
  sceneTotalFrames -= transitionOverlap;

  const durationInFrames = Math.max(sceneTotalFrames, 1);

  return { durationInFrames, fps, props };
};
