import React from "react";
import { Composition } from "remotion";
import { CatCicak } from "./scenes/CatCicak";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="CatCicak"
    component={CatCicak}
    durationInFrames={300}
    fps={30}
    width={720}
    height={1280}
  />
);
