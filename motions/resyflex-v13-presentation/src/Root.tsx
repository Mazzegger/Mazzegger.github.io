import React from 'react';
import {Composition} from 'remotion';
import {Film} from './Film';
import {FPS, DUR} from './kit';

export const Root: React.FC = () => (
  <>
    <Composition id="Presentation" component={Film} durationInFrames={Math.round(DUR * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{audio: true}} />
    <Composition id="Presentation45" component={Film} durationInFrames={Math.round(DUR * FPS)} fps={FPS} width={1080} height={1350} defaultProps={{audio: true}} />
  </>
);
