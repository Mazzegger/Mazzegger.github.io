import React from 'react';
import {Composition} from 'remotion';
import {OnePlan} from './OnePlan';
import TL from './timeline.json';
export const RemotionRoot: React.FC = () => (
  <Composition id="OnePlan" component={OnePlan} durationInFrames={Math.round(TL.duration * TL.fps)} fps={TL.fps} width={TL.width} height={TL.height} />
);
