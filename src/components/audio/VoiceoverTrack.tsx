import React from "react";
import { Audio } from "@remotion/media";
import { staticFile } from "remotion";

type Props = {
  file: string;
  volume: number;
};

export const VoiceoverTrack: React.FC<Props> = ({ file, volume }) => {
  return <Audio src={staticFile(file)} volume={volume} />;
};
