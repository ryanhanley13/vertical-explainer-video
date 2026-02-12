import { Composition } from "remotion";
import { VideoConfigSchema } from "./types/schema";
import { defaultVideoConfig } from "./config/defaultVideo";
import { ExplainerVideo } from "./ExplainerVideo";
import { calculateVideoMetadata } from "./utils/timing";

export const RemotionRoot = () => {
  return (
    <Composition
      id="ExplainerVideo"
      component={ExplainerVideo}
      schema={VideoConfigSchema}
      defaultProps={defaultVideoConfig}
      calculateMetadata={calculateVideoMetadata}
      width={1080}
      height={1920}
    />
  );
};
