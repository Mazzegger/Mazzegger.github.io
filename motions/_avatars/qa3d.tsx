// Avatar 3D officiel du Responsable Qualité (image fournie, détourée, vrai logo ResyFlex) animé en « 2,5D » :
// arrivée à petits pas, respiration, léger balancement, clignement des yeux, ombre au sol.
import React from 'react';
import {Img, staticFile} from 'remotion';
import {clamp, prog, lerp, eInOut, eOut} from './kit';

export type QAOutfit = 'blanc' | 'orange' | 'noir';
const AR = 427 / 1265;
export const QA3D: React.FC<{t: number; x: number; feetY: number; h: number; outfit?: QAOutfit; mirror?: boolean; seed?: number; walk?: [number, number, number]; op?: number}> =
  ({t, x, feetY, h, outfit = 'blanc', mirror = false, seed = 0, walk, op = 1}) => {
    const w = h * AR;
    // marche : départ décalé de walk[2] pixels, arrivée à t = walk[1]
    let dx = 0, hop = 0, squash = 0;
    if (walk) { const [t0, t1, from] = walk; const k = eInOut(prog(t, t0, t1)); dx = from * (1 - k);
      if (t > t0 && t < t1) hop = Math.abs(Math.sin(Math.PI * (t - t0) / 0.28)) * h * 0.018;
      if (t >= t1) squash = Math.exp(-(t - t1) * 7) * Math.sin((t - t1) * 22) * 0.02; }
    const breath = 1 + 0.007 * Math.sin((2 * Math.PI * t) / 3.1 + seed) - squash;
    const sway = 0.55 * Math.sin(t * 0.8 + seed * 1.7);
    const per = 3.3 + (seed % 3) * 0.4, ph = (t + seed * 1.3) % per; const closed = ph > per - 0.13;
    const name = `qa_${outfit}${mirror ? '_miroir' : ''}${closed ? '_yeux_fermes' : ''}`;
    return <div style={{position: 'absolute', left: x + dx - w / 2, top: feetY - h - hop, width: w, height: h, opacity: op}}>
      <div style={{position: 'absolute', left: w * 0.08, right: w * 0.08, bottom: -h * 0.012 + hop, height: h * 0.04, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(90,45,10,0.35), rgba(90,45,10,0) 70%)', transform: `scale(${1 - hop / h * 4})`}} />
      <div style={{position: 'absolute', inset: 0, transform: `rotate(${sway}deg) scaleY(${breath}) scaleX(${1 + squash * 0.6})`, transformOrigin: '50% 100%'}}>
        <Img src={staticFile(`img/avatar/${name}.png`)} style={{width: '100%', height: '100%'}} />
      </div>
    </div>;
  };
