import React from "react";
import { Composition } from "remotion";
import { BoredShort, BORED_FRAMES } from "./videos/bored/Short";
import { PlateShort, PLATE_FRAMES } from "./videos/plate/Short";
import { StepsShort, STEPS_FRAMES } from "./videos/steps/Short";

export const Root: React.FC = () => (
  <>
    <Composition id="BoredShort" component={BoredShort} durationInFrames={BORED_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PlateShort" component={PlateShort} durationInFrames={PLATE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="StepsShort" component={StepsShort} durationInFrames={STEPS_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
