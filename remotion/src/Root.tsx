import React from "react";
import { Composition } from "remotion";
import { CatCicak } from "./scenes/CatCicak";
import { BlackHoleVideo } from "./scenes/BlackHole";
import { CatRun } from "./scenes/CatRun";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="CatCicak"
      component={CatCicak}
      durationInFrames={300}
      fps={30}
      width={720}
      height={1280}
    />
    <Composition
      id="CatRun"
      component={CatRun}
      durationInFrames={300}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="BlackHoleVideo"
      component={BlackHoleVideo}
      durationInFrames={2700}
      fps={30}
      width={1080}
      height={1920}
    />
  </>
);
