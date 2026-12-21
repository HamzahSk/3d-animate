import React from "react";
import { Composition, registerRoot } from "remotion";
import { QuantumSpeedVideo } from "./scenes/Quantum";

const QuantumRoot: React.FC = () => (
  <Composition
    id="QuantumSpeedVideo"
    component={QuantumSpeedVideo}
    durationInFrames={2700}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(QuantumRoot);
