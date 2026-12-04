import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import POSES from './poses.json';
const PD = POSES as Record<string, any>;
const KEYS = Object.keys(PD).filter((k) => PD[k].mouth);
// chaque image : 4 poses, bouche fermée (haut) / ouverte (bas)
export const PoseTest: React.FC = () => {
  const f = useCurrentFrame(); const ks = KEYS.slice(f * 4, f * 4 + 4);
  return <AbsoluteFill style={{background: '#9ec3dc'}}>
    {ks.map((k, i) => [0, 1].map((o) => {
      const p = PD[k]; const m = p.mouth; const s = 420 / p.hw; const cx = 240 + i * 480, cy = 270 + o * 540;
      const src = staticFile(`img/poses/${k}.webp`); const drop = o * 0.052 * p.hw; const rx = Math.max(m[2] * 0.95, p.hw * 0.33), ry = p.hw * 0.24;
      const mask = `radial-gradient(ellipse ${rx}px ${ry}px at ${m[0]}px ${m[1] + ry * 0.5}px, #000 58%, transparent 100%), linear-gradient(to bottom, transparent ${m[1] - 1}px, #000 ${m[1] + 2}px)`;
      return <div key={k + o} style={{position: 'absolute', left: i * 480, top: o * 540, width: 480, height: 540, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 240 - m[0] * s, top: 300 - m[1] * s, width: p.w, height: p.h, transform: `scale(${s})`, transformOrigin: '0 0'}}>
          <Img src={src} style={{position: 'absolute', width: p.w, height: p.h}} />
          {o ? <><div style={{position: 'absolute', left: m[0] - m[2] * 0.4, top: m[1] - 1.5, width: m[2] * 0.8, height: drop + 3.5, borderRadius: '40% 40% 50% 50% / 35% 35% 65% 65%', background: 'radial-gradient(ellipse at 50% 30%, #3a0f0b 0%, #250705 70%)'}}>
            <div style={{position: 'absolute', left: '18%', right: '18%', top: 0, height: Math.min(drop * 0.35, 3.2), background: '#efe9e2', borderRadius: '0 0 40% 40%'}} /></div>
            <div style={{position: 'absolute', left: 0, top: drop, width: p.w, height: p.h, WebkitMaskImage: mask, maskImage: mask, WebkitMaskComposite: 'source-in', maskComposite: 'intersect'} as any}><Img src={src} style={{position: 'absolute', width: p.w, height: p.h}} /></div></> : null}
        </div>
        <div style={{position: 'absolute', left: 8, top: 6, font: '700 26px sans-serif'}}>{k}</div>
      </div>; }))}
  </AbsoluteFill>;
};
