import React from 'react';
import {Composition} from 'remotion';
import {PromoPortrait, PromoLandscape, DUR, FPS} from './Promo';
export const RemotionRoot: React.FC = () => (<>
  <Composition id="Promo" component={PromoPortrait} durationInFrames={Math.round(DUR * FPS)} fps={FPS} width={1080} height={1920} />
  <Composition id="PromoYT" component={PromoLandscape} durationInFrames={Math.round(DUR * FPS)} fps={FPS} width={1920} height={1080} />
</>);
