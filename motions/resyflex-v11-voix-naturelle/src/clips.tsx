// Présentateur v10 : clips vidéo de l'avatar animé par l'IA (image de départ + voix → il parle et gesticule pour de vrai),
// détourés (fond vert ou bleu → WebM transparent), placés sur sa tête et recadrés comme un montage à plusieurs caméras.
import React from 'react';
import {OffthreadVideo, Img, Sequence, staticFile} from 'remotion';
import {prog, eOut} from './kit';
import CLIPS from './clips.json';

export type Clip = {n: number; a: number; b: number; file: string; first?: string; last?: string; w: number; h: number; fps: number; frames: number;
  head_top: number; head_w: number; head_x: number; keyed: boolean};
// cadrage : haut de la tête en (x, y), largeur de tête visée hw, bas d'image à couvrir ; fill : largeur d'image que le clip doit couvrir
// entièrement (9:16 : les bras ne sont jamais coupés au milieu de l'image) ; zoom : gros plan
export type Frame = {x: number; y: number; hw: number; bottom: number; fill?: number; zoom?: number};
export const ALL = CLIPS as Clip[];
const KEYED = ALL.filter((c) => c.keyed);

const place = (c: Clip, F: Frame) => {
  const s = Math.max(F.hw / c.head_w, (F.bottom + 12 - F.y) / (c.h - c.head_top), F.fill ? F.fill / c.w : 0) * (F.zoom ?? 1);
  let left = F.x - c.head_x * s;
  if (F.fill) left = Math.min(0, Math.max(F.fill - c.w * s, left));
  return {s, left, top: F.y - c.head_top * s};
};

const Layer: React.FC<{c: Clip; F: Frame; cut: number; t: number; children: React.ReactNode}> = ({c, F, cut, t, children}) => {
  const {s, left, top} = place(c, F);
  const settle = 1 + 0.04 * (1 - eOut(prog(t, cut, cut + 0.4)));               // petit zoom qui se pose à chaque coupe
  return <div style={{position: 'absolute', left, top, width: c.w * s, height: c.h * s, transform: `scale(${settle})`,
    transformOrigin: `${c.head_x * s}px ${(c.head_top + c.head_w * 1.2) * s}px`,
    filter: 'drop-shadow(0px 26px 34px rgba(110,50,0,0.24))'}}>{children}</div>;   // ombre douce : l'avatar se détache du décor
};
const fill: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%'};

// frameAt : cadrage à l'instant t ; cuts : instants des changements de cadrage (en plus des débuts de clips)
export const ClipPresenter: React.FC<{t: number; fps: number; frameAt: (t: number) => Frame; cuts: number[]; hide: [number, number][];
  preroll: number; end: number; nudge?: Record<number, number>}> = ({t, fps, frameAt, cuts, hide, preroll, end, nudge = {}}) => {
  if (hide.some(([a, b]) => t >= a && t < b) || !KEYED.length) return null;
  const all = [...cuts, ...KEYED.map((c) => c.a)];
  const cut = Math.max(-1, ...all.filter((x) => x <= t + 1e-6));
  const first = KEYED[0], last = KEYED[KEYED.length - 1];
  const fr = (c: Clip, tt: number) => { const F = frameAt(tt); return {...F, y: F.y + (nudge[c.n] ?? 0)}; };   // réglage vertical par plan
  if (t < first.a) return t >= preroll && first.first ? <Layer c={first} F={fr(first, first.a)} cut={-1} t={t}><Img src={staticFile(first.first)} style={fill} /></Layer> : null;
  if (t >= last.b) return t < end && last.last ? <Layer c={last} F={fr(last, t)} cut={cut} t={t}><Img src={staticFile(last.last)} style={fill} /></Layer> : null;
  const c = KEYED.find((x) => t >= x.a && t < x.b);
  if (!c) {                                     // court trou entre deux clips : on tient la dernière image du précédent
    const prev = [...KEYED].reverse().find((x) => x.b <= t + 1e-6);
    return prev && prev.last ? <Layer c={prev} F={fr(prev, t)} cut={cut} t={t}><Img src={staticFile(prev.last)} style={fill} /></Layer> : null;
  }
  return <Sequence from={Math.round(c.a * fps)} durationInFrames={Math.max(1, Math.round((c.b - c.a) * fps) + 1)} layout="none">
    <Layer c={c} F={fr(c, t)} cut={cut} t={t}><OffthreadVideo src={staticFile(c.file)} transparent muted style={fill} /></Layer>
  </Sequence>;
};

// clip plein cadre (sans détourage), ex. la visite de la résidence
export const PlainClip: React.FC<{n: number; fps: number; style?: React.CSSProperties}> = ({n, fps, style}) => {
  const c = ALL.find((x) => x.n === n); if (!c) return null;
  return <Sequence from={Math.round(c.a * fps)} durationInFrames={Math.max(1, Math.round((c.b - c.a) * fps) + 8)} layout="none">
    <OffthreadVideo src={staticFile(c.file)} muted style={{...fill, objectFit: 'cover', ...style}} />
  </Sequence>;
};
export const clipInfo = (n: number) => ALL.find((x) => x.n === n);
