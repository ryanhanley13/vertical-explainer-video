import React, { useMemo } from "react";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import type { VideoConfig } from "./types/schema";
import { SceneRenderer } from "./components/scenes/SceneRenderer";
import { GlobalCaptions } from "./components/GlobalCaptions";
import { AudioLayer } from "./components/audio/AudioLayer";
import { LogoWatermark } from "./components/LogoWatermark";
import { getTransitionPresentation } from "./utils/transitions";
import { computeSceneDurationFrames } from "./utils/timing";

export const ExplainerVideo: React.FC<VideoConfig> = (props) => {
  const { scenes, theme, audio, fps } = props;

  // Collect ALL word timings across every scene into one flat array.
  // They're already in absolute audio-time seconds, so no offset needed.
  // GlobalCaptions uses useCurrentFrame() at the global level where
  // audioTimeSec = globalFrame / fps, matching <Audio> exactly.
  const allWordTimings = useMemo(() => {
    return scenes.flatMap((s) => s.wordTimings ?? []);
  }, [scenes]);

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

      {/* Global caption overlay — sits above TransitionSeries so it uses
          the true global frame for perfect voiceover sync with zero gaps */}
      <GlobalCaptions allWordTimings={allWordTimings} theme={theme} />

      <LogoWatermark opacity={0.45} />
    </>
  );
};
