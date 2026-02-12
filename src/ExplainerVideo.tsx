import React from "react";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import type { VideoConfig } from "./types/schema";
import { SceneRenderer } from "./components/scenes/SceneRenderer";
import { AudioLayer } from "./components/audio/AudioLayer";
import { LogoWatermark } from "./components/LogoWatermark";
import { getTransitionPresentation } from "./utils/transitions";
import { computeSceneDurationFrames } from "./utils/timing";

export const ExplainerVideo: React.FC<VideoConfig> = (props) => {
  const { scenes, theme, audio, fps } = props;

  return (
    <>
      <TransitionSeries>
        {scenes.map((scene, i) => (
          <React.Fragment key={scene.id}>
            {i > 0 && (
              <TransitionSeries.Transition
                presentation={getTransitionPresentation(scene.transition)}
                timing={linearTiming({
                  durationInFrames: scene.transitionDurationFrames,
                })}
              />
            )}
            <TransitionSeries.Sequence
              durationInFrames={computeSceneDurationFrames(scene, fps)}
            >
              <SceneRenderer scene={scene} theme={theme} />
            </TransitionSeries.Sequence>
          </React.Fragment>
        ))}
      </TransitionSeries>

      <AudioLayer audio={audio} scenes={scenes} fps={fps} />

      {/* Persistent logo watermark — always visible at bottom */}
      <LogoWatermark opacity={0.45} />
    </>
  );
};
