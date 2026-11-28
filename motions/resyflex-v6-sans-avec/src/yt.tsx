// Version 16:9 (YouTube) : dans chaque moitié, personnage à gauche et téléphone à droite, côte à côte.
import React from 'react';
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import {useT, prog, lerp, eIn, eInOut, activity} from './kit';
import {Left, Right, LEFT_BG, RIGHT_BG, TENSION_BG, tensionAt, darkAt} from './sides';
import {LANDSCAPE as L, Labels, Divider, Banner, Captions, Finale, useFontsExport} from './Film';

// découpe une région de la moitié portrait (540×1920) et la pose ailleurs
const Cut: React.FC<{sx: number; sy: number; w: number; h: number; x: number; y: number; s?: number; children: React.ReactNode}> = ({sx, sy, w, h, x, y, s = 1, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'hidden', transform: `scale(${s})`, transformOrigin: '0 0'}}>
    <div style={{position: 'absolute', left: -sx, top: -sy, width: 540, height: 1920}}>{children}</div>
  </div>
);
const Half: React.FC<{side: 'l' | 'r'; t: number; dim: number}> = ({side, t, dim}) => {
  const fin = side === 'r' ? eInOut(prog(t, 87.4, 88.0)) : 0;
  const body = (k: number) => side === 'l' ? <Left key={k} t={t} bare /> : <Right key={k} t={t} bare />;
  return <div style={{position: 'absolute', inset: 0, background: side === 'l' ? LEFT_BG : RIGHT_BG}}>
    {side === 'l' ? <div style={{position: 'absolute', inset: 0, background: TENSION_BG, opacity: tensionAt(t)}} /> : null}
    <Cut sx={0} sy={701} w={540} h={870} x={lerp(430, 456, fin)} y={81} s={lerp(0.98, 0.95, fin)}>{body(1)}</Cut>
    <Cut sx={0} sy={140} w={lerp(540, 500, fin)} h={553} x={24} y={175} s={0.88}>{body(0)}</Cut>
    {side === 'l' ? <div style={{position: 'absolute', inset: 0, background: '#07080b', opacity: darkAt(t) * 0.82}} /> : null}
    <div style={{position: 'absolute', inset: 0, background: '#000', opacity: dim}} />
  </div>;
};
export const FilmYT: React.FC = () => {
  useFontsExport(); const t = useT();
  const split = lerp(L.half, 0, eInOut(prog(t, 96.9, 98.0)));
  const act = activity(t);
  const dimL = (1 - act.l) * (t > 30.5 && t < 44.8 || t > 65 && t < 87.6 ? 0.34 : 0.55), dimR = (1 - act.r) * 0.5;
  return <AbsoluteFill style={{background: '#000'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: split, height: L.H, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: split - L.half, top: 0, width: L.half, height: L.H}}><Half side="l" t={t} dim={dimL} /></div>
    </div>
    <div style={{position: 'absolute', left: split, top: 0, width: L.W - split, height: L.H, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: (L.W - split - L.half) / 2, top: 0, width: L.half, height: L.H}}><Half side="r" t={t} dim={dimR} /></div>
    </div>
    <Divider x={split} L={L} /><Labels split={split} L={L} /><Banner L={L} /><Finale L={L} /><Captions L={L} />
    <AbsoluteFill style={{background: '#fff7ee', opacity: eIn(prog(t, 103.6, 104.5))}} />
    <Audio src={staticFile('audio/mix.wav')} />
  </AbsoluteFill>;
};
