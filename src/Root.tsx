import React from "react";
import { Composition } from "remotion";
import { Episode } from "./Episode";
import { Cover } from "./Cover";
import reg from "./registry.json";
const R = reg as any;
const first = Object.keys(R)[0];
export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Episode"
      component={Episode}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={R[first].timeline.total_frames}
      defaultProps={{ epId: first }}
      calculateMetadata={({ props }: any) => {
        const ep = R[props.epId] || R[first];
        return { durationInFrames: ep.timeline.total_frames, fps: 30, width: 1920, height: 1080 };
      }}
    />
    <Composition
      id="Cover"
      component={Cover}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={1}
      defaultProps={{ epId: first, ...R[first].script.episode, bits: R[first].script.episode.bits }}
    />
  </>
);
