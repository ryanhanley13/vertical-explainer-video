import React from "react";
import { Img, staticFile } from "remotion";

interface LogoWatermarkProps {
  opacity?: number;
}

/**
 * Persistent logo watermark at the bottom-center of every frame.
 * Place your logo in public/ as logo.svg or logo.png, then update the filename below.
 */
export const LogoWatermark: React.FC<LogoWatermarkProps> = ({
  opacity = 0.35,
}) => {
  return (
    <div
      style={{
        position: "absolute",
        bottom: 50,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 100,
        pointerEvents: "none",
      }}
    >
      <Img
        src={staticFile("logo.svg")}
        style={{
          width: 260,
          height: "auto",
          opacity,
        }}
      />
    </div>
  );
};
