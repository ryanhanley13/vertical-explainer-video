import React from "react";
import { Audio } from "@remotion/media";
import { Sequence, staticFile } from "remotion";
import type { SceneConfig } from "../../types/schema";
import { computeSceneAbsoluteStartFrame } from "../../utils/timing";

type Props = {
  scenes: SceneConfig[];
  fps: number;
};

export const SoundEffects: React.FC<Props> = ({ scenes, fps }) => {
  const sfxElements: React.ReactElement[] = [];

  scenes.forEach((scene, sceneIdx) => {
    if (!scene.soundEffects || scene.soundEffects.length === 0) return;

    const sceneStart = computeSceneAbsoluteStartFrame(scenes, sceneIdx, fps);

    scene.soundEffects.forEach((sfx, sfxIdx) => {
      const absoluteFrame = sceneStart + sfx.frameOffset;
      sfxElements.push(
        <Sequence
          key={`${scene.id}-sfx-${sfxIdx}`}
          from={absoluteFrame}
          layout="none"
        >
          <Audio
            src={staticFile(`sfx/${sfx.file}`)}
            volume={sfx.volume}
          />
        </Sequence>
      );
    });
  });

  return <>{sfxElements}</>;
};
