import React from 'react';
import {Composition} from 'remotion';
import {FilmPortrait, FilmLandscape} from './Film';
import {DUR, FPS} from './kit';
import {AvatarSheet} from './AvatarSheet';
export const RemotionRoot: React.FC = () => (<>
  <Composition id="Verif" component={FilmPortrait} durationInFrames={Math.round(DUR * FPS)} fps={FPS} width={1080} height={1920} />
  <Composition id="VerifYT" component={FilmLandscape} durationInFrames={Math.round(DUR * FPS)} fps={FPS} width={1920} height={1080} />
  <Composition id="AvatarSheet" component={AvatarSheet} durationInFrames={1} fps={30} width={2200} height={560} />
</>);
