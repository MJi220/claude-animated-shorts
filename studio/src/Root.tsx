import React from "react";
import { Composition } from "remotion";
import { BoredShort, BORED_FRAMES } from "./videos/bored/Short";

export const Root: React.FC = () => <Composition id="BoredShort" component={BoredShort} durationInFrames={BORED_FRAMES} fps={30} width={1080} height={1920} />;
