import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, staticFile, delayRender, continueRender} from 'remotion';
import {W, H, HALF, C, HEAD, SANS, SERIF, T, useT, clamp, prog, lerp, eOut, eIn, eInOut, eBack, pop, win, activity} from './kit';
import {Left, Right} from './sides';
import CAPS from './captions.json';
import SHAPES from './logo_mark_shapes.json';

// ------------------------------------------------------------------ polices
const faces: [string, string, string][] = [['Poppins', '600', 'poppins-latin-600-normal.woff2'], ['Poppins', '700', 'poppins-latin-700-normal.woff2'], ['Poppins', '800', 'poppins-latin-800-normal.woff2'], ['Poppins', '900', 'poppins-latin-900-normal.woff2'],
  ['Inter', '400', 'inter-latin-400-normal.woff2'], ['Inter', '500', 'inter-latin-500-normal.woff2'], ['Inter', '600', 'inter-latin-600-normal.woff2'], ['Inter', '700', 'inter-latin-700-normal.woff2']];
export const useFontsExport = () => useFonts();
const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([...faces.map(([f, w, file]) => new FontFace(f, `url(${staticFile('fonts/' + file)})`, {weight: w}).load().then((ff) => (document as any).fonts.add(ff))),
      new FontFace('Cormorant Garamond', `url(${staticFile('fonts/cormorant-garamond-latin-600-italic.woff2')})`, {weight: '600', style: 'italic'}).load().then((ff) => (document as any).fonts.add(ff))])
      .then(() => continueRender(h)).catch(() => continueRender(h));
  }, []);
};

// ------------------------------------------------------------------ étiquettes « Sans / Avec ResyFlex »
export type Lay = {W: number; H: number; half: number; labY: number; vsY: number; banY: number; capY: number; capW: number; capF: number; logoS: number; logoY: number; wmY: number; wmW: number; slF: number; urlGap: number; land: boolean};
export const PORTRAIT: Lay = {W: 1080, H: 1920, half: 540, labY: 58, vsY: 580, banY: 560, capY: 1590, capW: 960, capF: 44, logoS: 150, logoY: 700, wmY: 1000, wmW: 640, slF: 64, urlGap: 70, land: false};
export const LANDSCAPE: Lay = {W: 1920, H: 1080, half: 960, labY: 26, vsY: 400, banY: 400, capY: 935, capW: 1500, capF: 38, logoS: 98, logoY: 300, wmY: 540, wmW: 520, slF: 54, urlGap: 34, land: true};
export const Labels: React.FC<{split: number; L?: Lay}> = ({split, L = PORTRAIT}) => {
  const t = useT(); const k = pop(t, T.labels, 0.45);
  const lab = (x: number, w: number, text: string, dot: string, op: number) => <div style={{position: 'absolute', left: x, top: L.labY, width: w, display: 'flex', justifyContent: 'center', opacity: op * clamp(k * 1.4), transform: `translateY(${(1 - k) * -40}px)`}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '12px 24px', borderRadius: 40, background: 'rgba(15,17,22,0.78)', color: '#fff', fontFamily: HEAD, fontWeight: 800, fontSize: 27, letterSpacing: 1.5, boxShadow: '0 8px 24px rgba(0,0,0,0.25)'}}>
      <span style={{width: 18, height: 18, borderRadius: 9, background: dot, boxShadow: `0 0 12px ${dot}`}} />{text}</div></div>;
  return <>{lab(0, split, 'SANS RESYFLEX', C.red, clamp(split / L.half) * (1 - prog(t, 96.6, 97.4)))}{lab(split, L.W - split, 'AVEC RESYFLEX', '#22c55e', 1 - prog(t, 97.0, 97.8))}</>;
};
// ------------------------------------------------------------------ séparation + badge VS
export const Divider: React.FC<{x: number; L?: Lay}> = ({x, L = PORTRAIT}) => {
  const t = useT(); const vs = win(t, T.vs, 7.4, 0.3, 0.4);
  return <>
    <div style={{position: 'absolute', left: x - 3, top: 0, width: 6, height: L.H, background: '#fff', boxShadow: '0 0 24px rgba(255,255,255,0.8)', opacity: x > 2 ? 1 : 0}} />
    {vs > 0 ? <div style={{position: 'absolute', left: x - 70, top: L.vsY, width: 140, height: 140, borderRadius: 70, background: 'linear-gradient(135deg,#ef4444 0%,#ef4444 49%,#16a34a 51%,#16a34a 100%)', border: '6px solid #fff', boxShadow: '0 12px 36px rgba(0,0,0,0.4)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontWeight: 900, fontSize: 56, color: '#fff', transform: `scale(${pop(t, T.vs, 0.4, 2.2) * (0.6 + 0.4 * vs)}) rotate(${(1 - eOut(prog(t, T.vs, T.vs + 0.4))) * -90}deg)`, opacity: vs}}>VS</div> : null}
  </>;
};
// ------------------------------------------------------------------ bandeau « Jour du séjour »
export const Banner: React.FC<{L?: Lay}> = ({L = PORTRAIT}) => {
  const t = useT(); const k = win(t, T.day - 0.05, 67.6, 0.35, 0.4); if (k <= 0) return null;
  return <div style={{position: 'absolute', left: 0, top: L.banY, width: L.W, display: 'flex', justifyContent: 'center', opacity: k}}>
    <div style={{transform: `scaleX(${eBack(prog(t, T.day - 0.05, T.day + 0.35), 1.4)})`, padding: '16px 46px', borderRadius: 50, background: '#fff', color: C.ink, fontFamily: HEAD, fontWeight: 900, fontSize: 46, letterSpacing: 3, boxShadow: '0 14px 40px rgba(0,0,0,0.35)'}}>JOUR DU SÉJOUR</div>
  </div>;
};
// ------------------------------------------------------------------ sous-titres (mot courant surligné)
export const Captions: React.FC<{L?: Lay}> = ({L = PORTRAIT}) => {
  const t = useT(); const cl = (CAPS as any[]).find((c, i) => t >= c.s - 0.1 && t < ((CAPS as any[])[i + 1]?.s ?? c.e + 0.6) - 0.1 && t < c.e + 0.9);
  if (!cl || t > T.brand - 0.2) return null;
  const k = eOut(prog(t, cl.s - 0.1, cl.s + 0.15));
  return <div style={{position: 'absolute', left: 40, width: L.W - 80, top: L.capY, display: 'flex', justifyContent: 'center', opacity: k, transform: `translateY(${(1 - k) * 14}px)`}}>
    <div style={{maxWidth: L.capW, padding: L.land ? '12px 28px' : '18px 30px', borderRadius: 26, background: 'rgba(12,13,17,0.82)', textAlign: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: L.capF, lineHeight: 1.28, color: '#fff', boxShadow: '0 10px 30px rgba(0,0,0,0.35)'}}>
      {cl.words.map((w: any, i: number) => { const on = t >= w.s - 0.04; const cur = t >= w.s - 0.04 && t < w.e + 0.08; return <span key={i} style={{color: cur ? '#ffc04d' : on ? '#fff' : 'rgba(255,255,255,0.45)'}}>{w.w}{i < cl.words.length - 1 ? ' ' : ''}</span>; })}
    </div>
  </div>;
};
// ------------------------------------------------------------------ final : le logo ResyFlex animé
const SH = SHAPES as any;
export const Finale: React.FC<{L?: Lay}> = ({L = PORTRAIT}) => {
  const t = useT(); const k = eInOut(prog(t, 97.0, 97.9)); if (k <= 0) return null;
  const S = L.logoS; const cx = L.W / 2, cy = L.logoY;
  const pieces = SH.pieces as [number, number][][];
  const words = [['Liberté,', 98.52], ['Confort', 99.40], ['et Sérénité', 99.70]];
  return <AbsoluteFill style={{opacity: k}}>
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 38%, #ffffff 0%, #fff4e6 40%, #ffd9b0 100%)'}} />
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 37%, rgba(255,170,70,${0.45 * eOut(prog(t, 97.4, 98.2))}) 0%, rgba(255,170,70,0) 45%)`}} />
    <svg width={L.W} height={L.H} style={{position: 'absolute', inset: 0}}>
      <defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffb24a" /><stop offset="1" stopColor="#ea7a0c" /></linearGradient>
        <filter id="sh"><feDropShadow dx="0" dy="14" stdDeviation="16" floodColor="#b45309" floodOpacity="0.35" /></filter></defs>
      {pieces.map((pc, i) => { const a = 97.45 + i * 0.12; const e = eBack(prog(t, a, a + 0.6), 1.5); const off = [[-1, -1], [1, -1], [-1, 1], [1, 1]][i % 4];
        const d = pc.map(([x, y], j) => `${j ? 'L' : 'M'}${(x * S).toFixed(1)},${(-y * S).toFixed(1)}`).join(' ') + 'Z';
        return <g key={i} transform={`translate(${cx + off[0] * 420 * (1 - e)},${cy + off[1] * (L.land ? 260 : 420) * (1 - e)}) rotate(${(1 - e) * 120 * off[0]}) scale(${0.4 + 0.6 * e})`} opacity={clamp(e * 2)}><path d={d} fill="url(#lg)" filter="url(#sh)" /></g>; })}
      {/* éclat lumineux à l'assemblage */}
      <circle cx={cx} cy={cy} r={60 + (L.land ? 700 : 500) * eOut(prog(t, 98.1, 98.9))} fill="none" stroke="#ffb24a" strokeWidth={10 * (1 - prog(t, 98.1, 98.9))} opacity={1 - prog(t, 98.1, 98.9)} />
    </svg>
    <div style={{position: 'absolute', top: L.wmY, width: L.W, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <Img src={staticFile('img/wordmark.png')} style={{width: L.wmW, opacity: eOut(prog(t, 97.8, 98.3)), transform: `translateY(${(1 - eOut(prog(t, 97.8, 98.4))) * 30}px)`, clipPath: 'inset(0 0 31% 0)'}} />
      <div style={{display: 'flex', gap: 16, marginTop: -26, fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: L.slF, color: C.ink}}>
        {words.map(([w, a]) => { const e = eOut(prog(t, a as number, (a as number) + 0.4)); return <span key={w as string} style={{opacity: e, transform: `translateY(${(1 - e) * 20}px)`, display: 'inline-block', filter: `blur(${(1 - e) * 6}px)`}}>{w}</span>; })}
      </div>
      <div style={{marginTop: L.urlGap, fontFamily: HEAD, fontWeight: 800, fontSize: L.land ? 48 : 58, color: C.or, opacity: eOut(prog(t, T.url, T.url + 0.4)), transform: `translateY(${(1 - eOut(prog(t, T.url, T.url + 0.4))) * 20}px)`}}>resy-flex.com</div>
      <div style={{marginTop: 10, fontFamily: SANS, fontWeight: 600, fontSize: 38, color: C.ink, opacity: eOut(prog(t, T.url + 0.4, T.url + 0.8))}}>+225 01 01 01 46 04</div>
    </div>
  </AbsoluteFill>;
};

export const Film: React.FC = () => {
  useFonts(); const t = useT();
  const split = lerp(HALF, 0, eInOut(prog(t, 96.9, 98.0)));   // la moitié gauche s'efface, la droite prend tout l'écran
  const act = activity(t);
  const dimL = (1 - act.l) * (t > 30.5 && t < 44.8 || t > 65 && t < 87.6 ? 0.34 : 0.55);
  const dimR = (1 - act.r) * 0.5;
  return <AbsoluteFill style={{background: '#000'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: split, height: H, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: split - HALF, top: 0, width: HALF, height: H}}><Left t={t} /><div style={{position: 'absolute', inset: 0, background: '#000', opacity: dimL}} /></div>
    </div>
    <div style={{position: 'absolute', left: split, top: 0, width: W - split, height: H, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: (W - split - HALF) / 2, top: 0, width: HALF, height: H}}><Right t={t} /><div style={{position: 'absolute', inset: 0, background: '#000', opacity: dimR}} /></div>
    </div>
    <Divider x={split} />
    <Labels split={split} />
    <Banner />
    <Finale />
    <Captions />
    <AbsoluteFill style={{background: '#fff7ee', opacity: eIn(prog(t, 103.6, 104.5))}} />
    <Audio src={staticFile('audio/mix.wav')} />
  </AbsoluteFill>;
};
