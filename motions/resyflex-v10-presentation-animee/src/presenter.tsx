// Le Responsable Qualité qui présente : enchaînement de poses (gestes), bouche synchronisée sur la voix, respiration et balancement.
import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {clamp, prog, eOut, eBack} from './kit';
import POSES from './poses.json';
import ENV from './mouth_env.json';

export type PoseKey = keyof typeof POSES;
type PoseData = {w: number; h: number; hx: number; ht: number; hw: number; mouth: number[] | null};
const PD = POSES as Record<string, PoseData>;
export type Key = {t: number; p: PoseKey; cut?: boolean};
// cadrage : position du haut de la tête (x = centre de la tête), largeur de tête visée, bas de l'image à couvrir
export type Frame = {x: number; y: number; hw: number; bottom: number};

const env = (f: number) => { const i = Math.max(0, Math.min(ENV.length - 1, f)); return (ENV as number[])[i] ?? 0; };
export const mouthOpen = (frame: number) => clamp(Math.max(env(frame), 0.55 * env(frame - 1), 0.25 * env(frame - 2)));

const place = (p: PoseData, F: Frame) => {
  let s = F.hw / p.hw;
  const need = (F.bottom + 24 - F.y) / (p.h - p.ht);   // le corps doit toujours sortir par le bas du cadre
  if (s < need) s = need;
  return {s, left: F.x - p.hx * s, top: F.y - p.ht * s};
};

// une pose dessinée, avec la mâchoire qui s'ouvre
const PoseImg: React.FC<{k: PoseKey; open: number; op: number; F: Frame; extra?: string}> = ({k, open, op, F, extra = ''}) => {
  const p = PD[k]; const {s, left, top} = place(p, F); const src = staticFile(`img/poses/${k}.webp`);
  const m = p.mouth; const drop = m ? open * 0.044 * p.hw : 0;
  const rx = m ? Math.max(m[2] * 0.85, p.hw * 0.28) : 0, ry = p.hw * 0.2;
  const mask = m ? `radial-gradient(ellipse ${rx}px ${ry}px at ${m[0]}px ${m[1] + ry * 0.45}px, #000 55%, transparent 100%), linear-gradient(to bottom, transparent ${m[1] - 1}px, #000 ${m[1] + 2}px)` : '';
  return <div style={{position: 'absolute', left, top, width: p.w, height: p.h, transform: `scale(${s}) ${extra}`, transformOrigin: '0 0', opacity: op}}>
    <Img src={src} style={{position: 'absolute', left: 0, top: 0, width: p.w, height: p.h}} />
    {m && drop > 0.4 ? <>
      <div style={{position: 'absolute', left: m[0] - m[2] * 0.4, top: m[1] - 1.5, width: m[2] * 0.8, height: drop + 3.5, borderRadius: '40% 40% 50% 50% / 35% 35% 65% 65%',
        background: 'radial-gradient(ellipse at 50% 35%, #4a1a14 0%, #2a0b08 75%)'}}>
        {m[3] ? null : <div style={{position: 'absolute', left: '22%', right: '22%', top: 0, height: Math.min(drop * 0.3, 2.6), background: '#e9e1d8', borderRadius: '0 0 40% 40%', opacity: 0.6}} />}
      </div>
      <div style={{position: 'absolute', left: 0, top: drop, width: p.w, height: p.h, WebkitMaskImage: mask, maskImage: mask, WebkitMaskComposite: 'source-in', maskComposite: 'intersect'} as React.CSSProperties}>
        <Img src={src} style={{position: 'absolute', left: 0, top: 0, width: p.w, height: p.h}} />
      </div>
    </> : null}
  </div>;
};

// le présentateur complet : choisit la pose du moment, enchaîne les gestes
export type FrameOf = (k: Key) => Frame;
export const Presenter: React.FC<{t: number; keys: Key[]; frameOf: FrameOf; talk?: boolean; seed?: number; hide?: [number, number][]}> = ({t, keys, frameOf, talk = true, seed = 0, hide = []}) => {
  const frame = useCurrentFrame();
  if (hide.some(([a, b]) => t >= a && t < b)) return null;
  let i = -1; for (let j = 0; j < keys.length; j++) if (keys[j].t <= t) i = j;
  if (i < 0) return null;
  const cur = keys[i], prev = i > 0 ? keys[i - 1] : null;
  const Fc = frameOf(cur), Fp = prev ? frameOf(prev) : Fc;
  const cut = !!cur.cut || Fc.x !== Fp.x || Fc.y !== Fp.y || Fc.hw !== Fp.hw || hide.some(([a, b]) => prev && prev.t < b && cur.t >= b - 0.01);
  const D = 0.1; const k = prog(t, cur.t, cur.t + D);
  const open = talk ? mouthOpen(frame) : 0;
  const br = Math.sin((t + seed) * 2 * Math.PI / 3.6), sw = Math.sin((t + seed * 1.7) * 2 * Math.PI / 5.3);
  const bob = -open * 2.5;
  // geste qui arrive : léger dépassement puis amorti ; sur un changement de plan, petit zoom
  const settle = cut ? 1 + 0.035 * (1 - eOut(prog(t, cur.t, cur.t + 0.35))) : 1 + 0.025 * (1 - eBack(prog(t, cur.t, cur.t + 0.32), 3));
  const hop = cut ? 0 : (1 - eOut(prog(t, cur.t, cur.t + 0.22))) * -10;
  const body = (key: Key, F: Frame, op: number, sc: number, dy: number, o: number) => <div key={key.t + key.p} style={{position: 'absolute', inset: 0,
    transform: `translateY(${dy + bob}px) rotate(${sw * 0.55}deg) scale(${sc}, ${sc * (1 + br * 0.005)})`, transformOrigin: `${F.x}px ${F.bottom + 200}px`}}>
    <PoseImg k={key.p} open={o} op={op} F={F} />
  </div>;
  return <div style={{position: 'absolute', inset: 0}}>
    {prev && k < 1 && !cut ? body(prev, Fp, 1 - eOut(k), 1, 0, 0) : null}
    {body(cur, Fc, cut ? 1 : eOut(k), settle, hop, k > 0.6 || cut ? open : 0)}
  </div>;
};
// figure en pied (plans larges : marche, course), sans contrainte de cadre
export const Figure: React.FC<{k: PoseKey; x: number; y: number; hw: number; op?: number}> = ({k, x, y, hw, op = 1}) => {
  const p = PD[k]; const s = hw / p.hw; const feet = y + (p.h - p.ht) * s;
  return <>
    <div style={{position: 'absolute', left: x - p.w * s * 0.32, top: feet - 22, width: p.w * s * 0.64, height: 36, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(60,30,5,0.35), rgba(60,30,5,0) 70%)', opacity: op}} />
    <PoseImg k={k} open={0} op={op} F={{x, y, hw, bottom: -1e5}} />
  </>;
};
export const poseData = PD;
