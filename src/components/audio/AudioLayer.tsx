import React from "react";
import type { AudioConfig, SceneConfig } from "../../types/schema";
import { VoiceoverTrack } from "./VoiceoverTrack";
import { MusicTrack } from "./MusicTrack";
import { SoundEffects } from "./SoundEffects";

type Props = {
  audio: AudioConfig;
  scenes: SceneConfig[];
  fps: number;
};

export const AudioLayer: React.FC<Props> = ({ audio, scenes, fps }) => {
  return (
    <>
      {audio.voiceover.enabled && (
        <VoiceoverTrack
          file={audio.voiceover.file}
          volume={audio.voiceover.volume}
        />
      )}

      {audio.music.enabled && (
        <MusicTrack
          file={audio.music.file}
          volume={audio.music.volume}
          duckTo={audio.music.duckTo}
          loop={audio.music.loop}
          scenes={scenes}
          fps={fps}
        />
      )}

      {audio.enableSfx && <SoundEffects scenes={scenes} fps={fps} />}
    </>
  );
};
