import React from "react";
import { AbsoluteFill } from "remotion";

type SceneProps = {
  children: React.ReactNode;
  backgroundColor?: string;
};

export const Scene: React.FC<SceneProps> = ({
  children,
  backgroundColor = "#0a0a0a",
}) => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: 60,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
