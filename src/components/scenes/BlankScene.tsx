import React from "react";
import type { SceneContent, Theme } from "../../types/schema";
import { Scene } from "../Scene";

type Props = { content: SceneContent; theme: Theme };

export const BlankScene: React.FC<Props> = ({ content, theme }) => {
  return <Scene backgroundColor={theme.backgroundColor}>{null}</Scene>;
};
