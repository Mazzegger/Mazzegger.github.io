// « Votre Responsable Qualité ResyFlex » : motion de présentation ultra dynamique, calée sur « House Fest » (124 BPM).
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, staticFile, delayRender, continueRender, useCurrentFrame} from 'remotion';
import {C, HEAD, SANS, SERIF, clamp, prog, lerp, eOut, eIn, eInOut, eBack, pop, win} from './kit';
import {Icon, Medal} from './ui';
import SHAPES from './logo_mark_shapes.json';

export const FPS = 30, DUR = 36.6;
export const BEAT = 60 / 124, BAR = 4 * BEAT, B0 = 0.163;
export const B = (k: number) => B0 + BAR * k;            // début de la mesure k
export const bt = (k: number) => B0 + BEAT * k;           // temps n° k
const useT = () => useCurrentFrame() / FPS;
const INK = '#14161c', OR = C.or, CREAM = '#fff4e6', GREEN = '#12a150';

type Lay = {land: boolean; W: number; H: number};
const P: Lay = {land: false, W: 1080, H: 1920}, Lnd: Lay = {land: true, W: 1920, H: 1080};

// ------------------------------------------------------------------ polices
const faces: [string, string, string][] = [['Poppins', '700', 'poppins-latin-700-normal.woff2'], ['Poppins', '800', 'poppins-latin-800-normal.woff2'], ['Poppins', '900', 'poppins-latin-900-normal.woff2'],
  ['Inter', '600', 'inter-latin-600-normal.woff2'], ['Inter', '700', 'inter-latin-700-normal.woff2']];
const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([...faces.map(([f, w, file]) => new FontFace(f, `url(${staticFile('fonts/' + file)})`, {weight: w}).load().then((ff) => (document as any).fonts.add(ff))),
      new FontFace('Cormorant Garamond', `url(${staticFile('fonts/cormorant-garamond-latin-600-italic.woff2')})`, {weight: '600', style: 'italic'}).load().then((ff) => (document as any).fonts.add(ff))])
      .then(() => continueRender(h)).catch(() => continueRender(h));
  }, []);
};

// ------------------------------------------------------------------ outils visuels
// coup de caméra sur les temps forts
const kick = (t: number, a: number, b: number, amp = 0.035) => { if (t < a || t > b) return 0; const ph = ((t - B0) % BEAT) / BEAT; return amp * Math.exp(-ph * 9); };
const shake = (t: number, t0: number, amp = 18) => (t < t0 ? [0, 0] : [Math.sin((t - t0) * 70) * amp * Math.exp(-(t - t0) * 8), Math.cos((t - t0) * 55) * amp * Math.exp(-(t - t0) * 8)]);
const Halftone: React.FC<{c: string; op?: number}> = ({c, op = 0.18}) => <AbsoluteFill style={{backgroundImage: `radial-gradient(${c} 2.2px, transparent 2.6px)`, backgroundSize: '22px 22px', opacity: op}} />;
const Rays: React.FC<{t: number; c: string; op?: number; cx: number; cy: number}> = ({t, c, op = 0.25, cx, cy}) => (
  <svg width="100%" height="100%" style={{position: 'absolute', inset: 0}}><g transform={`translate(${cx} ${cy}) rotate(${t * 14})`} opacity={op}>
    {Array.from({length: 18}).map((_, i) => <path key={i} d="M0,0 L-70,-2200 L70,-2200 Z" fill={c} transform={`rotate(${i * 20})`} />)}</g></svg>
);
// volet diagonal (transition entre mesures)
const Wipe: React.FC<{t: number; t0: number; colors: string[]; L: Lay}> = ({t, t0, colors, L}) => {
  const d = 0.42; if (t < t0 - d || t > t0 + d) return null;
  return <>{colors.map((c, i) => { const k = prog(t, t0 - d + i * 0.06, t0 + d - (colors.length - 1 - i) * 0.06); const x = lerp(-1.6, 1.6, eInOut(k)) * (L.W + L.H);
    return <div key={i} style={{position: 'absolute', left: x - L.H * 0.6, top: -L.H * 0.25, width: L.W * 0.9 + L.H * 0.6, height: L.H * 1.5, background: c, transform: 'skewX(-18deg)', boxShadow: '0 0 40px rgba(0,0,0,0.15)'}} />; })}</>;
};
// texte cinétique : lettres qui claquent, avec contour décalé
const Slam: React.FC<{t: number; t0: number; text: string; size: number; color: string; stroke?: string; x?: number; y: number; w: number; align?: 'center' | 'left'; stagger?: number; out?: number; skew?: number}> =
  ({t, t0, text, size, color, stroke, x = 0, y, w, align = 'center', stagger = 0.025, out = 1e9, skew = -6}) => {
    if (t < t0 - 0.05 || t > out + 0.3) return null; const o = prog(t, out, out + 0.25);
    const row = (col: string, st: boolean) => <div style={{position: st ? 'absolute' : 'relative', left: st ? 8 : 0, top: st ? 8 : 0, width: w, textAlign: align, fontFamily: HEAD, fontWeight: 900, fontSize: size, lineHeight: 0.95, letterSpacing: -1,
      color: st ? 'transparent' : col, WebkitTextStroke: st ? `3px ${stroke}` : undefined, transform: `skewX(${skew}deg)`}}>
      {text.split('').map((ch, i) => { const k = eBack(prog(t, t0 + i * stagger, t0 + i * stagger + 0.22), 2.2); return <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: clamp(k * 3), transform: `translateY(${(1 - k) * size * 0.6}px) scale(${0.4 + 0.6 * k})`}}>{ch}</span>; })}</div>;
    return <div style={{position: 'absolute', left: x, top: y, width: w, opacity: 1 - o, transform: `translateX(${o * -60}px)`}}>{stroke ? row(color, true) : null}{row(color, false)}</div>;
  };
const Pill: React.FC<{t: number; t0: number; x: number; y: number; w: number; children: React.ReactNode; bg?: string; color?: string; size?: number; out?: number}> = ({t, t0, x, y, w, children, bg = '#fff', color = INK, size = 34, out = 1e9}) => {
  if (t < t0 || t > out + 0.25) return null; const k = pop(t, t0, 0.35, 2), o = prog(t, out, out + 0.25);
  return <div style={{position: 'absolute', left: x, top: y, width: w, display: 'flex', justifyContent: 'center', opacity: (1 - o) * clamp(k * 2), transform: `scale(${k})`}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '14px 28px', borderRadius: 60, background: bg, color, fontFamily: HEAD, fontWeight: 800, fontSize: size, boxShadow: '0 12px 30px rgba(0,0,0,0.2)', whiteSpace: 'nowrap'}}>{children}</div></div>;
};
// confettis
const Confetti: React.FC<{t: number; t0: number; cx: number; cy: number; n?: number; spread?: number; colors?: string[]}> = ({t, t0, cx, cy, n = 40, spread = 700, colors = [OR, '#fff', GREEN, '#ffd166']}) => {
  const a = t - t0; if (a < 0 || a > 1.6) return null;
  return <>{Array.from({length: n}).map((_, i) => { const ang = (i * 137.5) % 360 * Math.PI / 180, sp = spread * (0.4 + ((i * 53) % 100) / 160); const d = 1 - Math.exp(-a * 4);
    const x = cx + Math.cos(ang) * sp * d, y = cy + Math.sin(ang) * sp * d * 0.8 + a * a * 300; const s = 10 + (i % 4) * 5;
    return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s * (i % 2 ? 0.5 : 1), background: colors[i % colors.length], transform: `rotate(${a * 400 + i * 30}deg)`, opacity: clamp(1.6 - a), borderRadius: i % 3 === 0 ? s : 2}} />; })}</>;
};

// ------------------------------------------------------------------ l'avatar en « sticker » (contour blanc), avec respiration, clignement, changement de tenue
type Outfit = 'blanc' | 'orange' | 'noir';
const AR = 427 / 1265;
const Sticker: React.FC<{t: number; x: number; feet: number; h: number; outfits: [number, Outfit][]; t0?: number; mirror?: boolean; seed?: number; enter?: 'slam' | 'rise' | 'none'; op?: number; tilt?: number}> =
  ({t, x, feet, h, outfits, t0 = 0, mirror = false, seed = 0, enter = 'slam', op = 1, tilt = 0}) => {
    if (t < t0) return null;
    let i = 0; while (i < outfits.length - 1 && t >= outfits[i + 1][0]) i++;
    // changement de tenue : « retournement » rapide (scaleX) autour de l'instant du changement
    let flip = 1; let shown = outfits[i][1];
    if (i + 1 < outfits.length && t > outfits[i + 1][0] - 0.12) { flip = Math.abs(Math.cos(Math.PI * prog(t, outfits[i + 1][0] - 0.12, outfits[i + 1][0] + 0.12))); }
    if (i > 0 && t < outfits[i][0] + 0.12) { flip = Math.abs(Math.cos(Math.PI * prog(t, outfits[i][0] - 0.12, outfits[i][0] + 0.12))); if (t < outfits[i][0]) shown = outfits[i - 1][1]; }
    const k = enter === 'slam' ? eBack(prog(t, t0, t0 + 0.4), 2.2) : enter === 'rise' ? eOut(prog(t, t0, t0 + 0.5)) : 1;
    const rot = enter === 'slam' ? (1 - eOut(prog(t, t0, t0 + 0.5))) * -12 : 0;
    const per = 2.9 + (seed % 3) * 0.5, ph = (t + seed) % per, closed = ph > per - 0.12;
    const breath = 1 + 0.008 * Math.sin(t * 2.1 + seed), bob = Math.sin(t * 2.6 + seed) * h * 0.006;
    const w = h * AR; const name = `qa_${shown}${mirror ? '_miroir' : ''}${closed ? '_yeux_fermes' : ''}`;
    const ow = Math.max(4, h * 0.006);
    return <div style={{position: 'absolute', left: x - w / 2, top: feet - h + bob + (enter === 'rise' ? (1 - k) * h * 0.5 : 0), width: w, height: h, opacity: op * (enter === 'rise' ? k : clamp(k * 3)),
      transform: `rotate(${rot + tilt + Math.sin(t * 0.9 + seed) * 0.6}deg) scale(${enter === 'slam' ? 0.35 + 0.65 * k : 1}) scaleX(${flip}) scaleY(${breath})`, transformOrigin: '50% 100%',
      filter: `drop-shadow(${ow}px 0 0 #fff) drop-shadow(-${ow}px 0 0 #fff) drop-shadow(0 ${ow}px 0 #fff) drop-shadow(0 -${ow}px 0 #fff) drop-shadow(0 ${h * 0.02}px ${h * 0.03}px rgba(0,0,0,0.35))`}}>
      <Img src={staticFile(`img/avatar/${name}.png`)} style={{width: '100%', height: '100%'}} />
    </div>;
  };

// ================================================================== scènes
// 1. accroche : un mot par temps, flashs de couleur, effet glitch
const HOOK: [string, string, string][] = [['RESYFLEX', INK, OR], ['VÉRIFIE', OR, INK], ['INSPECTE', CREAM, INK], ['CONTRÔLE', INK, '#fff'], ['CERTIFIE', GREEN, '#fff'], ['RASSURE', OR, '#fff'], ['VOS RÉSIDENCES', INK, OR]];
const S0Hook: React.FC<{L: Lay}> = ({L}) => {
  const t = useT(); if (t >= B(2)) return null;
  let i = 0; while (i < HOOK.length - 1 && t >= bt(i + 1)) i++;
  const [word, bg, fg] = HOOK[i]; const a = bt(i); const g = Math.max(0, 1 - (t - a) / 0.12);
  const size = L.land ? (word.length > 9 ? 190 : 250) : (word.length > 9 ? 128 : 170);
  const sc = 1.25 - 0.25 * eOut(prog(t, a, a + 0.25)) + (t - a) * 0.05;
  return <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>
    <Halftone c={fg} op={0.12} />
    {i === 0 ? <div style={{position: 'absolute', left: 0, right: 0, top: L.H / 2 - (L.land ? 260 : 330), display: 'flex', justifyContent: 'center', transform: `scale(${pop(t, a, 0.3, 2.4)})`}}><Img src={staticFile('img/logo-mark.png')} style={{width: L.land ? 230 : 260}} /></div> : null}
    {[[-1, '#ff2d55'], [1, '#00e5ff'], [0, fg]].map(([dx, col], j) => <div key={j} style={{position: 'absolute', left: 0, right: 0, top: L.H / 2 - size * (word.length > 9 && !L.land ? 1.0 : 0.5) + (i === 0 ? (L.land ? 70 : 60) : 0), textAlign: 'center',
      fontFamily: HEAD, fontWeight: 900, fontSize: size, lineHeight: 1, letterSpacing: -2, color: col as string, transform: `translateX(${(dx as number) * g * 26}px) scale(${sc}) skewX(-6deg)`, mixBlendMode: j < 2 ? 'multiply' : 'normal', opacity: j < 2 ? g : 1}}>
      {word.length > 9 && !L.land ? <>VOS<br />RÉSIDENCES</> : word}</div>)}
    <div style={{position: 'absolute', left: 0, right: 0, bottom: L.land ? 60 : 120, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: L.land ? 28 : 32, letterSpacing: 10, color: fg, opacity: 0.8}}>RESY-FLEX.COM</div>
  </AbsoluteFill>;
};
// 2. révélation de l'avatar
const S1Reveal: React.FC<{L: Lay}> = ({L}) => {
  const t = useT(); if (t < B(2) - 0.05 || t > B(4) + 0.5) return null; const a = B(2); const [sx, sy] = shake(t, a + 0.15);
  const ax = L.land ? 600 : L.W / 2, feet = L.land ? L.H + 60 : L.H + 80, h = L.land ? 1080 : 1260;
  const tx = L.land ? 980 : 60, tw = L.land ? 880 : 960;
  return <AbsoluteFill style={{background: OR, overflow: 'hidden', transform: `translate(${sx}px,${sy}px) scale(1.05)`}}>
    <Rays t={t} c="#ffd9a8" op={0.35} cx={ax} cy={L.land ? 420 : 1100} />
    <Halftone c="#fff" op={0.15} />
    <Sticker t={t} x={ax} feet={feet} h={h} outfits={[[0, 'blanc']]} t0={a + 0.08} seed={1} />
    <Confetti t={t} t0={a + 0.15} cx={ax} cy={L.land ? 420 : 1000} n={46} spread={L.land ? 760 : 620} />
    <Slam t={t} t0={a + 0.35} text="VOTRE" size={L.land ? 70 : 70} color="#fff" x={tx} y={L.land ? 200 : 170} w={tw} align={L.land ? 'left' : 'center'} />
    <Slam t={t} t0={a + 0.55} text="RESPONSABLE" size={L.land ? 112 : 124} color={INK} stroke="#fff" x={tx} y={L.land ? 290 : 260} w={tw} align={L.land ? 'left' : 'center'} stagger={0.02} />
    <Slam t={t} t0={a + 0.85} text="QUALITÉ" size={L.land ? 176 : 186} color="#fff" stroke={INK} x={tx} y={L.land ? 410 : 390} w={tw} align={L.land ? 'left' : 'center'} stagger={0.03} />
    <Pill t={t} t0={B(3)} x={tx} y={L.land ? 680 : 600} w={L.land ? 520 : tw} size={L.land ? 34 : 36}><Img src={staticFile('img/logo-mark.png')} style={{width: 54}} /><span><span style={{color: INK}}>Resy</span><span style={{color: OR}}>Flex</span></span></Pill>
  </AbsoluteFill>;
};
// 3. sa mission : une mesure par action, changement de tenue à chaque mesure
const MISSION: [string, string, string, string, string, Outfit][] = [
  ['IL SE DÉPLACE', 'Visite sur place', 'pin', CREAM, INK, 'blanc'],
  ['IL INSPECTE', 'Chaque pièce, chaque détail', 'search', INK, '#fff', 'orange'],
  ['IL VÉRIFIE', 'Photos conformes à la réalité', 'compare', OR, '#fff', 'noir'],
  ['IL CERTIFIE', 'Le badge « Vérifiée »', 'shield', GREEN, '#fff', 'blanc'],
];
const S2Mission: React.FC<{L: Lay}> = ({L}) => {
  const t = useT(); if (t < B(4) - 0.45 || t > B(8) + 0.02) return null;
  let i = clamp(Math.floor((t - B(4)) / BAR), 0, 3); const [verb, sub, ic, bg, fg, outfit] = MISSION[i]; const a = B(4 + i);
  const side = i % 2 === 0 ? 1 : -1;
  const ax = L.land ? (side > 0 ? 1450 : 470) : L.W / 2 + side * 150, feet = L.land ? L.H + 40 : L.H + 160, h = L.land ? 1000 : 1320;
  const tx = L.land ? (side > 0 ? 90 : 900) : 50, tw = L.land ? 930 : 980;
  const stutter = i === 3 && t > B(8) - 0.75 ? (Math.floor((t - (B(8) - 0.75)) / (BEAT / 4)) % 2 ? 1 : 0) : 0;
  const counter = i === 3 && t > B(7) + 2 * BEAT;
  return <AbsoluteFill style={{background: bg, overflow: 'hidden', transform: `scale(${1 + kick(t, B(4), B(8) - 0.8)})`, filter: stutter ? 'invert(1)' : undefined}}>
    <Halftone c={fg} op={0.1} />
    <div style={{position: 'absolute', left: L.land ? (side > 0 ? 1100 : 120) : 150, top: L.land ? 140 : 700, width: L.land ? 700 : 780, height: L.land ? 700 : 780, borderRadius: '50%', border: `${L.land ? 26 : 30}px solid ${fg}`, opacity: 0.08, transform: `scale(${0.8 + 0.2 * eOut(prog(t, a, a + 0.5))})`}} />
    <Sticker t={t} x={ax} feet={feet} h={h} outfits={MISSION.map((m, j) => [B(4 + j), m[5]]) as any} mirror={side < 0} seed={2} enter="none" tilt={side * 2} />
    <div style={{position: 'absolute', left: L.land ? (side > 0 ? 160 : 1230) : (side > 0 ? 90 : 740), top: L.land ? 600 : 560, width: L.land ? 190 : 230, height: L.land ? 190 : 230, borderRadius: 50, background: fg, display: 'flex', alignItems: 'center', justifyContent: 'center',
      transform: `scale(${pop(t, a + 0.25, 0.4, 2.4)}) rotate(${(1 - eOut(prog(t, a + 0.25, a + 0.6))) * 40}deg)`, boxShadow: '0 16px 40px rgba(0,0,0,0.25)'}}><Icon name={ic} s={L.land ? 120 : 140} c={bg} w={2} /></div>
    <Slam key={i} t={t} t0={a + 0.05} text={verb} size={L.land ? (verb.length > 11 ? 118 : 150) : 132} color={fg} stroke={bg === CREAM ? OR : (bg === INK ? OR : INK)} x={tx} y={L.land ? 180 : 210} w={tw} align={L.land ? 'left' : 'center'} stagger={0.022} />
    <Pill t={t} t0={a + 0.45} x={tx + (L.land ? 0 : 0)} y={L.land ? 400 : 400} w={L.land ? 640 : tw} bg={fg} color={bg} size={L.land ? 34 : 38}>{sub}</Pill>
    {counter ? <div style={{position: 'absolute', left: 0, right: 0, top: L.land ? 860 : 1500, textAlign: 'center', fontFamily: HEAD, fontWeight: 900, fontSize: L.land ? 80 : 90, color: '#fff', letterSpacing: 4, textShadow: '0 6px 20px rgba(0,0,0,0.3)',
      opacity: Math.floor(t * 12) % 2 ? 1 : 0.55}}>13 POINTS DE CONTRÔLE</div> : null}
  </AbsoluteFill>;
};
// 4. le drop : les 13 points de contrôle, un par temps
const ITEMS: [string, string][] = [['Salon', 'sofa'], ['Chambres', 'bed'], ['Cuisine', 'pot'], ['Salle d’eau', 'shower'], ['Climatisation', 'snow'], ['Wi-Fi', 'wifi'], ['Télévision', 'tv'],
  ['Chauffe-eau', 'heater'], ['Literie', 'pillow'], ['Équipements', 'plug'], ['Sécurité', 'lock'], ['Propreté', 'sparkle'], ['Photos = réalité', 'compare']];
const S3Check: React.FC<{L: Lay}> = ({L}) => {
  const t = useT(); if (t < B(8) - 0.05 || t > B(12) + 0.45) return null; const [sx, sy] = shake(t, B(8), 26);
  const cols = L.land ? 4 : 3, tw = L.land ? 250 : 312, th = L.land ? 168 : 156, gx = L.land ? 800 : 30, gy = L.land ? 120 : 190, gap = L.land ? 14 : 12;
  const n = ITEMS.filter((_, k) => t >= bt(32 + k)).length; const done = t > bt(32 + 12) + 0.35;
  const stamp = pop(t, bt(32 + 12) + 0.5, 0.35, 2.4);
  return <AbsoluteFill style={{background: INK, overflow: 'hidden', transform: `translate(${sx}px,${sy}px) scale(${1.05 + kick(t, B(8), B(12), 0.03)})`}}>
    <AbsoluteFill style={{backgroundImage: 'linear-gradient(rgba(255,255,255,0.05) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.05) 2px, transparent 2px)', backgroundSize: '90px 90px'}} />
    <Rays t={t} c={OR} op={0.08} cx={L.land ? 400 : L.W / 2} cy={L.land ? 600 : 1500} />
    <Sticker t={t} x={L.land ? 400 : 720} feet={L.land ? L.H + 40 : L.H + 80} h={L.land ? 960 : 880} outfits={[[0, 'orange']]} seed={3} enter="none" />
    {ITEMS.map(([name, ic], k) => { const a = bt(32 + k); if (t < a) return null; const e = pop(t, a, 0.3, 2.6);
      const c = k % cols, r = Math.floor(k / cols); const x = gx + c * (tw + gap), y = gy + r * (th + gap);
      return <div key={k} style={{position: 'absolute', left: x, top: y, width: tw, height: th, borderRadius: 26, background: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6,
        transform: `scale(${e}) rotate(${(1 - e) * (k % 2 ? 12 : -12)}deg)`, boxShadow: `0 10px 30px rgba(0,0,0,0.35)${t < a + 0.25 ? `, 0 0 0 6px ${OR}` : ''}`}}>
        <div style={{position: 'absolute', right: 12, top: 12}}><svg width="34" height="34" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill={GREEN} /><path d="M6.5 12.4l3.6 3.4 7.4-7.6" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
        <Icon name={ic} s={L.land ? 62 : 60} c={INK} w={1.7} /><div style={{fontFamily: HEAD, fontWeight: 800, fontSize: L.land ? 23 : 25, color: INK}}>{name}</div></div>; })}
    <div style={{position: 'absolute', left: L.land ? 800 : 50, width: L.land ? 700 : 520, top: L.land ? 875 : 1260, textAlign: 'left', fontFamily: HEAD, fontWeight: 900, fontSize: L.land ? 140 : 170, color: OR, lineHeight: 1, transform: `scale(${1 + kick(t, B(8), bt(45), 0.12)})`, transformOrigin: '0 50%'}}>
      {String(n).padStart(2, '0')}<span style={{fontSize: L.land ? 60 : 64, color: '#fff'}}> / 13</span></div>
    {done ? <div style={{position: 'absolute', left: 0, right: 0, top: L.H / 2 - 90, display: 'flex', justifyContent: 'center', transform: `scale(${stamp}) rotate(-8deg)`, opacity: clamp(stamp * 2)}}>
      <div style={{padding: '20px 44px', borderRadius: 24, border: '10px solid #fff', background: GREEN, color: '#fff', fontFamily: HEAD, fontWeight: 900, fontSize: L.land ? 92 : 84, letterSpacing: 2, boxShadow: '0 20px 60px rgba(0,0,0,0.5)', textAlign: 'center', lineHeight: 1}}>13 / 13 VALIDÉS</div></div> : null}
  </AbsoluteFill>;
};
// 5. la récompense : le badge « Vérifiée »
const S4Badge: React.FC<{L: Lay}> = ({L}) => {
  const t = useT(); if (t < B(12) - 0.05 || t > B(14) + 0.45) return null; const a = B(12); const [sx, sy] = shake(t, a + 0.1, 20);
  const ms = L.land ? 640 : 760, mx = L.land ? 1180 : L.W / 2, my = L.land ? 470 : 640;
  return <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #fff7e0 0%, #ffe0a8 55%, #f5b04a 100%)', overflow: 'hidden', transform: `translate(${sx}px,${sy}px) scale(1.05)`}}>
    <Rays t={t} c="#fff" op={0.45} cx={mx} cy={my} />
    <div style={{position: 'absolute', left: mx - ms / 2, top: my - ms / 2, width: ms, height: ms}}><Medal t={t} t0={a + 0.05} size={ms} /></div>
    <Confetti t={t} t0={a + 0.15} cx={mx} cy={my} n={60} spread={900} colors={['#f2c94c', '#fff', GREEN, OR]} />
    <Sticker t={t} x={L.land ? 380 : 230} feet={L.land ? L.H + 40 : L.H + 50} h={L.land ? 980 : 900} outfits={[[0, 'blanc']]} t0={a + 0.4} seed={4} enter="rise" />
    <Slam t={t} t0={a + 0.7} text="LE BADGE" size={L.land ? 96 : 100} color={INK} x={L.land ? 760 : 380} y={L.land ? 820 : 1140} w={L.land ? 840 : 680} align={L.land ? 'center' : 'left'} />
    <Slam t={t} t0={a + 0.95} text="VÉRIFIÉE" size={L.land ? 120 : 132} color={GREEN} stroke="#fff" x={L.land ? 760 : 380} y={L.land ? 905 : 1250} w={L.land ? 840 : 680} align={L.land ? 'center' : 'left'} />
    <Pill t={t} t0={B(13) + 0.2} x={L.land ? 760 : 360} y={L.land ? 60 : 1420} w={L.land ? 840 : 700} size={L.land ? 30 : 32} bg={INK} color="#fff">Il inspire confiance</Pill>
  </AbsoluteFill>;
};
// 6. ses valeurs
const VALS: [string, string, string, Outfit][] = [['RIGUEUR.', INK, OR, 'noir'], ['TRANSPARENCE.', OR, '#fff', 'orange'], ['CONFIANCE.', GREEN, '#fff', 'blanc']];
const S5Values: React.FC<{L: Lay}> = ({L}) => {
  const t = useT(); if (t < B(14) - 0.05 || t > B(16) + 0.45) return null;
  const i = clamp(Math.floor((t - B(14)) / (BEAT * 3)), 0, 2); const [w, bg, fg, of] = VALS[i]; const a = B(14) + i * BEAT * 3;
  const size = L.land ? (w.length > 10 ? 170 : 230) : (w.length > 10 ? 118 : 160);
  return <AbsoluteFill style={{background: bg, overflow: 'hidden', transform: `scale(${1 + kick(t, B(14), B(16), 0.04)})`}}>
    <Halftone c={fg} op={0.12} />
    {[0, 1, 2, 3].map((r) => <div key={r} style={{position: 'absolute', left: -200, right: -200, top: (L.land ? 40 : 180) + r * (L.land ? 260 : 430), whiteSpace: 'nowrap', fontFamily: HEAD, fontWeight: 900, fontSize: L.land ? 200 : 210, color: 'transparent', WebkitTextStroke: `3px ${fg}`, opacity: 0.18,
      transform: `translateX(${((t * (r % 2 ? 260 : -260)) % 900) - 200}px)`}}>{w} {w} {w}</div>)}
    <Slam key={i} t={t} t0={a} text={w} size={size} color={fg} stroke={bg === INK ? '#fff' : INK} x={0} y={L.H / 2 - size * 0.55 - (L.land ? 0 : 230)} w={L.W} />
    <Sticker t={t} x={L.land ? L.W - 300 : L.W / 2} feet={L.land ? L.H + 30 : L.H + 60} h={L.land ? 760 : 900} outfits={VALS.map((v, j) => [B(14) + j * BEAT * 3, v[3]]) as any} seed={5} enter="none" />
  </AbsoluteFill>;
};
// 7. final : le trio + le logo ResyFlex
const SH = SHAPES as any;
const S6Outro: React.FC<{L: Lay}> = ({L}) => {
  const t = useT(); if (t < B(16) - 0.05) return null; const a = B(16);
  const S = L.land ? 100 : 120, cx = L.land ? 1380 : L.W / 2, cy = L.land ? 300 : 470; const a2 = B(17) - 0.2;
  const trio: [number, Outfit, boolean][] = L.land ? [[250, 'noir', false], [520, 'blanc', false], [790, 'orange', true]] : [[290, 'noir', false], [540, 'blanc', false], [790, 'orange', true]];
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#fffaf3 0%,#ffe8cc 100%)', overflow: 'hidden'}}>
    <Rays t={t} c="#ffd49a" op={0.4} cx={L.land ? 960 : cx} cy={L.land ? 1200 : 1900} />
    {trio.map(([x, of, mir], j) => <Sticker key={j} t={t} x={x} feet={L.land ? L.H + 60 : L.H + 40} h={L.land ? 880 : 860} outfits={[[0, of]]} mirror={mir} t0={a + j * BEAT} seed={6 + j} />)}
    <svg width={L.W} height={L.H} style={{position: 'absolute', inset: 0}}>
      <defs><linearGradient id="lgp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffb24a" /><stop offset="1" stopColor="#ea7a0c" /></linearGradient><filter id="shp"><feDropShadow dx="0" dy="12" stdDeviation="14" floodColor="#b45309" floodOpacity="0.3" /></filter></defs>
      {(SH.pieces as [number, number][][]).map((pc, i) => { const ai = a2 + i * 0.07; const e = eBack(prog(t, ai, ai + 0.45), 1.6); const off = [[-1, -1], [1, -1], [-1, 1], [1, 1]][i % 4];
        const d = pc.map(([x, y], j) => `${j ? 'L' : 'M'}${(x * S).toFixed(1)},${(-y * S).toFixed(1)}`).join(' ') + 'Z';
        return <g key={i} transform={`translate(${cx + off[0] * 420 * (1 - e)},${cy + off[1] * 300 * (1 - e)}) rotate(${(1 - e) * 120 * off[0]}) scale(${0.3 + 0.7 * e})`} opacity={clamp(e * 2)}><path d={d} fill="url(#lgp)" filter="url(#shp)" /></g>; })}
    </svg>
    <div style={{position: 'absolute', top: L.land ? 450 : 680, left: L.land ? 930 : 0, width: L.land ? 900 : L.W, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <Img src={staticFile('img/wordmark.png')} style={{width: L.land ? 420 : 560, opacity: eOut(prog(t, a2 + 0.35, a2 + 0.7)), clipPath: 'inset(0 0 31% 0)'}} />
      <div style={{marginTop: L.land ? -36 : -46, fontFamily: HEAD, fontWeight: 800, fontSize: L.land ? 40 : 46, color: INK, opacity: eOut(prog(t, a2 + 0.6, a2 + 0.9)), letterSpacing: 1}}>Votre Responsable Qualité</div>
      <div style={{marginTop: 10, fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: L.land ? 40 : 48, color: C.orD, opacity: eOut(prog(t, a2 + 0.9, a2 + 1.2))}}>Liberté, Confort et Sérénité</div>
      <div style={{marginTop: L.land ? 14 : 22, padding: '12px 30px', borderRadius: 40, background: OR, color: '#fff', fontFamily: HEAD, fontWeight: 800, fontSize: L.land ? 34 : 42, transform: `scale(${pop(t, a2 + 1.2, 0.4, 2)})`, opacity: eOut(prog(t, a2 + 1.2, a2 + 1.4))}}>resy-flex.com</div>
    </div>
  </AbsoluteFill>;
};

const Body: React.FC<{L: Lay}> = ({L}) => {
  useFonts(); const t = useT();
  return <AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
    <S0Hook L={L} /><S1Reveal L={L} /><S2Mission L={L} /><S3Check L={L} /><S4Badge L={L} /><S5Values L={L} /><S6Outro L={L} />
    {/* volets sur les changements de section */}
    <Wipe t={t} t0={B(2)} colors={[INK, '#fff', OR]} L={L} />
    {[5, 6, 7].map((k) => <Wipe key={k} t={t} t0={B(k)} colors={[MISSION[k - 4][3] === CREAM ? OR : '#fff', MISSION[k - 4][3]]} L={L} />)}
    <Wipe t={t} t0={B(4)} colors={[INK, CREAM]} L={L} />
    <Wipe t={t} t0={B(12)} colors={[GREEN, '#fff', '#ffe0a8']} L={L} />
    <Wipe t={t} t0={B(14)} colors={[OR, INK]} L={L} />
    <Wipe t={t} t0={B(16)} colors={[GREEN, '#fff', CREAM]} L={L} />
    {/* éclair blanc sur le drop */}
    <AbsoluteFill style={{background: '#fff', opacity: Math.max(0, 1 - Math.abs(t - B(8)) / 0.12) * 0.9}} />
    <AbsoluteFill style={{background: '#fff8f0', opacity: eIn(prog(t, DUR - 0.6, DUR))}} />
    <Audio src={staticFile('audio/promo.wav')} />
  </AbsoluteFill>;
};
export const PromoPortrait: React.FC = () => <Body L={P} />;
export const PromoLandscape: React.FC = () => <Body L={Lnd} />;
