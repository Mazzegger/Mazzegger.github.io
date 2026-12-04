import React from 'react';
import {Composition} from 'remotion';
import {FilmPortrait, FilmLandscape, DUR, FPS} from './Film';
import {PoseTest} from './Test';
export const RemotionRoot: React.FC = () => (<>
  <Composition id="Presentation" component={FilmPortrait} durationInFrames={Math.round(DUR * FPS)} fps={FPS} width={1080} height={1920} />
  <Composition id="PresentationYT" component={FilmLandscape} durationInFrames={Math.round(DUR * FPS)} fps={FPS} width={1920} height={1080} />
  <Composition id="PoseTest" component={PoseTest} durationInFrames={6} fps={30} width={1920} height={1080} />
</>);
