import React, {useEffect, useState} from 'react';
import {AbsoluteFill, staticFile, delayRender, continueRender} from 'remotion';
import {Person, moodAt, poseAt, Mood, Pose, AvatarHead} from './people';
const V: [Mood, Pose, [number, number], any, any][] = [['smile', 'none', [0, 0], 'orange', 'polo'], ['happy', 'wave', [-0.6, 0], 'white', 'tee'], ['smile', 'hold', [0, 0.6], 'black', 'polo'], ['neutral', 'thumb', [0.4, 0], 'white', 'polo'], ['happy', 'none', [0, 0], 'orange', 'tee']];
export const AvatarSheet: React.FC = () => { const [h] = useState(() => delayRender('f')); useEffect(() => { new FontFace('Poppins', `url(${staticFile('fonts/poppins-latin-800-normal.woff2')})`, {weight: '800'}).load().then((f) => { (document as any).fonts.add(f); continueRender(h); }); }, []); return <AbsoluteFill style={{background: 'linear-gradient(180deg,#fffaf3,#ffe6cc)', display: 'flex', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', padding: 20}}>
  {V.map(([m, p, l, o, tp], i) => <Person key={i} who="qa" m={moodAt([[0, m]], 1)} pose={poseAt([[0, p]], 1)} look={l} size={400} outfit={o} top={tp} />)}
  <div style={{position: 'absolute', right: 30, top: 30}}><AvatarHead d={110} /></div>
</AbsoluteFill>; };
