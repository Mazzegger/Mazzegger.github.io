import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, staticFile, delayRender, continueRender} from 'remotion';
import {C, HEAD, SANS, SERIF, T, ITEMS, itemAt, Lay, PORTRAIT, LANDSCAPE, useT, clamp, prog, lerp, eOut, eIn, eInOut, eBack, pop, win, Abs, Check, B} from './kit';
import {Person, moodAt, poseAt, blinkAt, Mood, Pose, Who, AvatarHead} from './people';
import {Phone} from './phone';
import {QA3D} from './qa3d';
import {Icon, ListingCard, Medal, Tablet, ChecklistApp, OwnerHome, TravelerSearch, OwnerNotifScreen, VerifiedPill} from './ui';
import CAPS from './captions.json';
import SHAPES from './logo_mark_shapes.json';

const faces: [string, string, string][] = [['Poppins', '600', 'poppins-latin-600-normal.woff2'], ['Poppins', '700', 'poppins-latin-700-normal.woff2'], ['Poppins', '800', 'poppins-latin-800-normal.woff2'], ['Poppins', '900', 'poppins-latin-900-normal.woff2'],
  ['Inter', '400', 'inter-latin-400-normal.woff2'], ['Inter', '500', 'inter-latin-500-normal.woff2'], ['Inter', '600', 'inter-latin-600-normal.woff2'], ['Inter', '700', 'inter-latin-700-normal.woff2']];
const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([...faces.map(([f, w, file]) => new FontFace(f, `url(${staticFile('fonts/' + file)})`, {weight: w}).load().then((ff) => (document as any).fonts.add(ff))),
      new FontFace('Cormorant Garamond', `url(${staticFile('fonts/cormorant-garamond-latin-600-italic.woff2')})`, {weight: '600', style: 'italic'}).load().then((ff) => (document as any).fonts.add(ff))])
      .then(() => continueRender(h)).catch(() => continueRender(h));
  }, []);
};

// ------------------------------------------------------------------ placement
const Dev: React.FC<{L: Lay; kind: 'phone' | 'tablet'; children: React.ReactNode; dy?: number; k?: number}> = ({L, kind, children, dy = 0, k = 1}) => {
  const w = kind === 'phone' ? 380 + 24 : 600, h = kind === 'phone' ? 756 + 24 : 820; const s = L.dev;
  const x = L.B.x + (L.B.w - w * s) / 2, y = L.B.y + (L.B.h - h * s) / 2 + dy;
  return <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: `scale(${s * (0.92 + 0.08 * k)}) translateY(${(1 - k) * 60}px)`, transformOrigin: '50% 50%', opacity: k}}>
    {kind === 'phone' ? <Phone x={0} y={0}>{children}</Phone> : <Tablet>{children}</Tablet>}</div>;
};
const Who1: React.FC<{L: Lay; who: Who; m: any; pose?: any; look?: [number, number]; seed?: number; dx?: number; scale?: number; flip?: boolean; op?: number; t: number; outfit?: any; top?: any}> = ({L, who, m, pose, look = [0, 0.5], seed = 0, dx = 0, scale = 1, flip, op = 1, t, outfit, top}) => {
  const size = L.person * scale, h = size * 1.15;
  return <div style={{position: 'absolute', left: L.A.x + (L.A.w - size) / 2 + dx, top: L.A.y + L.A.h - h + (L.land ? -40 : -12), opacity: op}}>
    <Person who={who} m={m} pose={pose} look={look} blink={blinkAt(t, seed)} size={size} flip={flip} outfit={outfit} top={top} /></div>;
};
const Bubble: React.FC<{t: number; a: number; b: number; x: number; y: number; text: string; tail?: 'l' | 'r' | 'b'; bg?: string; color?: string; size?: number; w?: number}> = ({t, a, b, x, y, text, tail = 'b', bg = '#fff', color = C.ink, size = 28, w}) => {
  const k = win(t, a, b, 0.3, 0.3); if (k <= 0) return null;
  return <div style={{position: 'absolute', left: x, top: y, width: w, transform: `scale(${pop(t, a, 0.35, 2)})`, transformOrigin: tail === 'l' ? '0% 100%' : tail === 'r' ? '100% 100%' : '50% 100%', opacity: k,
    background: bg, color, borderRadius: 24, padding: '14px 22px', fontFamily: HEAD, fontWeight: 700, fontSize: size, lineHeight: 1.2, boxShadow: '0 12px 30px rgba(90,45,10,0.18)', textAlign: 'center'}}>{text}
    <div style={{position: 'absolute', bottom: -13, left: tail === 'l' ? 26 : tail === 'r' ? undefined : '50%', right: tail === 'r' ? 26 : undefined, marginLeft: tail === 'b' ? -13 : 0, width: 0, height: 0, borderLeft: '13px solid transparent', borderRight: '13px solid transparent', borderTop: `15px solid ${bg}`}} /></div>;
};

// ------------------------------------------------------------------ fond lumineux
const Backdrop: React.FC<{L: Lay}> = ({L}) => {
  const t = useT();
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#fffaf3 0%,#fff1e2 60%,#ffe6cc 100%)'}}>
    {[[0.18, 0.2, 0.55, '#ffd9ae'], [0.85, 0.35, 0.45, '#ffe9c9'], [0.5, 0.9, 0.6, '#ffd2a2']].map(([x, y, r, c], i) =>
      <div key={i} style={{position: 'absolute', left: (x as number) * L.W - (r as number) * L.W / 2 + Math.sin(t * 0.3 + i) * 40, top: (y as number) * L.H - (r as number) * L.W / 2 + Math.cos(t * 0.25 + i) * 30, width: (r as number) * L.W, height: (r as number) * L.W, borderRadius: '50%', background: `radial-gradient(circle, ${c} 0%, rgba(255,255,255,0) 70%)`, opacity: 0.9}} />)}
  </AbsoluteFill>;
};
// ------------------------------------------------------------------ le parcours (frise en haut)
const STEPS: [string, number, number][] = [['Demande', T.drop, T.sent], ['Visite', T.s2, T.s3], ['Inspection', T.s3, T.s4], ['Vérifiée', T.medal, T.medal]];
const Stepper: React.FC<{L: Lay}> = ({L}) => {
  const t = useT(); const k = win(t, T.drop - 0.2, T.later + 0.3, 0.5, 0.5); if (k <= 0) return null;
  const w = L.land ? 1000 : 940, x0 = (L.W - w) / 2, gap = w / 3;
  return <div style={{position: 'absolute', left: x0, top: L.stepY, width: w, height: 110, opacity: k, transform: `translateY(${(1 - k) * -30}px)`}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 27, height: 6, borderRadius: 3, background: 'rgba(242,140,27,0.18)'}} />
    <div style={{position: 'absolute', left: 0, top: 27, height: 6, borderRadius: 3, background: `linear-gradient(90deg, ${C.or}, ${C.gold})`, width: lerp(0, w, clamp(prog(t, T.drop, T.s2) / 3 + prog(t, T.s2, T.s3) / 3 + prog(t, T.s3, T.s4) / 3 + 0 * prog(t, T.s4, T.medal)))}} />
    {STEPS.map(([name, a, d], i) => { const on = t >= a, done = t >= d && (i < 3 ? t >= STEPS[Math.min(3, i + 1)][1] : true); const last = i === 3;
      const col = last && on ? C.gold : on ? C.or : '#e8d9c6';
      return <div key={i} style={{position: 'absolute', left: i * gap - 30, top: 0, width: 60, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{width: 60, height: 60, borderRadius: 30, background: on ? col : '#fff', border: `4px solid ${col}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${on ? pop(t, a, 0.4, 2.4) : 1})`,
          boxShadow: on ? `0 0 ${last ? 30 : 0}px rgba(233,185,73,0.9)` : 'none', color: on ? '#fff' : '#cdb79c', fontFamily: HEAD, fontWeight: 800, fontSize: 24}}>
          {done || (last && on) ? <svg width="30" height="30" viewBox="0 0 24 24"><path d="M5.5 12.4l4.1 3.9 8.4-8.6" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" /></svg> : i + 1}</div>
        <div style={{marginTop: 8, fontFamily: HEAD, fontWeight: 700, fontSize: L.land ? 22 : 24, color: on ? C.ink : '#bfa98e', whiteSpace: 'nowrap'}}>{name}</div></div>; })}
  </div>;
};

// ================================================================== scènes
const sceneK = (t: number, a: number, b: number) => win(t, a, b, 0.45, 0.45);

const S0Title: React.FC<{L: Lay}> = ({L}) => {
  const t = useT(); const k = sceneK(t, 0, T.s1 + 0.2); if (k <= 0) return null;
  const a = T.title, out = prog(t, T.s1 - 0.5, T.s1 + 0.2);
  const ch = (s: string, t0: number) => s.split('').map((c, i) => { const e = eOut(prog(t, t0 + i * 0.035, t0 + i * 0.035 + 0.6)); return <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: e, transform: `translateY(${(1 - e) * 26}px)`, filter: `blur(${(1 - e) * 8}px)`}}>{c}</span>; });
  return <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: k, transform: `scale(${1 + out * 0.08})`}}>
    <div style={{transform: `scale(${pop(t, a, 0.6, 1.6)})`, opacity: eOut(prog(t, a, a + 0.3))}}><Img src={staticFile('img/logo-mark.png')} style={{width: L.land ? 140 : 170}} /></div>
    <div style={{fontFamily: SANS, fontWeight: 600, fontSize: L.land ? 24 : 30, letterSpacing: 8, color: C.orD, marginTop: 26, opacity: eOut(prog(t, a + 0.5, a + 1.0))}}>RESYFLEX PRÉSENTE</div>
    <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: L.land ? 96 : 104, color: C.ink, marginTop: 18, lineHeight: 1}}>{ch('Le parcours', a + 0.8)}</div>
    <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: L.land ? 104 : 112, color: C.or, lineHeight: 1.05}}>{ch('de vérification', a + 1.3)}</div>
    <div style={{width: lerp(0, L.land ? 420 : 460, eInOut(prog(t, a + 2.2, a + 3.2))), height: 4, borderRadius: 2, background: `linear-gradient(90deg, ${C.or}, ${C.gold})`, marginTop: 30}} />
  </div>;
};
const S1Decision: React.FC<{L: Lay}> = ({L}) => {
  const t = useT(); const k = sceneK(t, T.s1, T.s2 + 0.1); if (k <= 0) return null;
  const mood: [number, Mood][] = [[0, 'neutral'], [T.notVerified + 0.3, 'worried'], [T.think + 0.6, 'neutral'], [T.tap - 1.3, 'smile'], [T.drop + 0.3, 'happy']];
  const pose: [number, Pose][] = [[0, 'hold'], [T.think, 'chin'], [T.tap - 1.2, 'hold']];
  const burst = prog(t, T.drop, T.drop + 1.0);
  return <div style={{position: 'absolute', inset: 0, opacity: k}}>
    <Who1 L={L} who="partner" m={moodAt(mood, t)} pose={poseAt(pose, t)} look={t > T.think && t < T.tap - 1.3 ? [0.6, -0.8] : [0, 0.7]} t={t} seed={3} />
    <Bubble t={t} a={T.think + 0.3} b={T.tap - 1.0} x={L.A.x + L.A.w / 2 + (L.land ? 130 : 150)} y={L.A.y + (L.land ? 120 : 40)} text="…" tail="l" size={40} />
    <Dev L={L} kind="phone" k={eOut(prog(t, T.s1, T.s1 + 0.5))}><OwnerHome t={t} /></Dev>
    {burst > 0 && burst < 1 ? <div style={{position: 'absolute', left: L.B.x + L.B.w / 2 - 300, top: L.B.y + L.B.h / 2 + 170 - 300, width: 600, height: 600, borderRadius: 300, border: `${8 * (1 - burst)}px solid ${C.gold}`, transform: `scale(${0.2 + burst * 1.6})`, opacity: 1 - burst, boxShadow: `0 0 60px rgba(233,185,73,${1 - burst})`}} /> : null}
  </div>;
};
const DoorScene: React.FC<{L: Lay; op: number}> = ({L, op}) => {
  const w = L.land ? 520 : 460; const x = L.A.x + (L.A.w - w) / 2, y = L.A.y + (L.land ? 20 : -10);
  return <div style={{position: 'absolute', left: x, top: y, width: w, height: L.A.h - 30, opacity: op}}>
    <div style={{position: 'absolute', left: w * 0.28, top: 0, width: w * 0.44, height: L.A.h * 0.86, borderRadius: `${w * 0.22}px ${w * 0.22}px 0 0`, background: 'linear-gradient(180deg,#fff7e8,#ffd89e)', boxShadow: 'inset 0 0 0 16px #c9824a'}} />
    <div style={{position: 'absolute', left: 0, top: L.A.h * 0.52, width: w * 0.16, height: L.A.h * 0.34, borderRadius: 40, background: '#7fbd69'}} />
    <div style={{position: 'absolute', right: 0, top: L.A.h * 0.48, width: w * 0.17, height: L.A.h * 0.38, borderRadius: 40, background: '#6fae5e'}} />
    <div style={{position: 'absolute', left: -60, right: -60, top: L.A.h * 0.84, height: 50, background: '#efcfa8', borderRadius: 10}} />
    <div style={{position: 'absolute', left: w * 0.5 - 70, top: 26, width: 140, height: 40, borderRadius: 20, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontFamily: HEAD, fontWeight: 700, fontSize: 16, color: C.orD, boxShadow: '0 6px 16px rgba(0,0,0,0.1)'}}><Img src={staticFile('img/logo-mark.png')} style={{width: 30}} />Résidence</div>
  </div>;
};
// grande entrée de résidence (décor de la visite)
const DoorBig: React.FC<{x: number; y: number; w: number; h: number; op?: number}> = ({x, y, w, h, op = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: op}}>
    <div style={{position: 'absolute', left: w * 0.22, top: 0, width: w * 0.56, height: h * 0.9, borderRadius: `${w * 0.28}px ${w * 0.28}px 0 0`, background: 'linear-gradient(180deg,#fff7e8,#ffd89e)', boxShadow: `inset 0 0 0 ${w * 0.035}px #c9824a`}} />
    <div style={{position: 'absolute', left: w * 0.5 - 90, top: h * 0.05, width: 180, height: 48, borderRadius: 24, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontFamily: HEAD, fontWeight: 700, fontSize: 20, color: C.orD, boxShadow: '0 6px 16px rgba(0,0,0,0.1)'}}><Img src={staticFile('img/logo-mark.png')} style={{width: 36}} />Résidence</div>
    <div style={{position: 'absolute', left: 0, top: h * 0.58, width: w * 0.15, height: h * 0.32, borderRadius: 60, background: '#7fbd69'}} />
    <div style={{position: 'absolute', right: 0, top: h * 0.54, width: w * 0.16, height: h * 0.36, borderRadius: 60, background: '#6fae5e'}} />
    <div style={{position: 'absolute', left: -80, right: -80, top: h * 0.88, height: h * 0.12, background: 'linear-gradient(180deg,#efcfa8,#f6dfc2)', borderRadius: 14}} />
  </div>
);
const S2Visit: React.FC<{L: Lay}> = ({L}) => {
  const t = useT(); const k = sceneK(t, T.s2, T.s3 + 0.2); if (k <= 0) return null;
  const walk: [number, number, number] = [T.arrive, T.arrive + 1.5, L.land ? 700 : 760];
  if (L.land) {
    return <div style={{position: 'absolute', inset: 0, opacity: k}}>
      <DoorBig x={L.A.x + 60} y={L.A.y + 10} w={L.A.w - 120} h={L.A.h - 10} />
      <QA3D t={t} x={L.A.x + L.A.w / 2 + 40} feetY={L.A.y + L.A.h - 18} h={750} walk={walk} seed={2} />
      <Bubble t={t} a={T.greet} b={T.app + 1.4} x={L.A.x + L.A.w / 2 + 150} y={L.A.y + 40} w={360} text="Bonjour ! Responsable Qualité ResyFlex." tail="l" size={28} bg={C.or} color="#fff" />
      <Bubble t={t} a={T.welcome} b={T.app + 1.6} x={L.A.x - 20} y={L.A.y + 260} text="Bienvenue !" tail="r" size={28} />
      <Dev L={L} kind="tablet" k={eOut(prog(t, T.app - 0.3, T.app + 0.3))}><ChecklistApp t={t} /></Dev>
    </div>;
  }
  // vertical : d'abord en pied devant la porte, puis il se place au-dessus de la tablette
  const s = eInOut(prog(t, T.app - 0.5, T.app + 0.3));
  const h = lerp(1180, 860, s), x = lerp(600, 330, s), feet = lerp(1770, 1215, s);
  return <div style={{position: 'absolute', inset: 0, opacity: k}}>
    <DoorBig x={lerp(150, 330, s)} y={lerp(560, 300, s)} w={lerp(780, 600, s)} h={lerp(1160, 860, s)} op={1 - 0.35 * s} />
    <QA3D t={t} x={x} feetY={feet} h={h} walk={walk} seed={2} />
    <Bubble t={t} a={T.greet} b={T.app + 1.4} x={lerp(560, 470, s)} y={lerp(380, 250, s)} w={420} text="Bonjour ! Responsable Qualité ResyFlex." tail="l" size={30} bg={C.or} color="#fff" />
    <Bubble t={t} a={T.welcome} b={T.app + 1.6} x={30} y={lerp(980, 560, s)} text="Bienvenue !" tail="l" size={30} />
    <Dev L={L} kind="tablet" k={eOut(prog(t, T.app - 0.3, T.app + 0.3))}><ChecklistApp t={t} /></Dev>
  </div>;
};
// visuel de l'élément inspecté
const PHOTO: Record<number, string> = {0: 'salon', 1: 'chambre', 8: 'chambre'};
const S3Inspect: React.FC<{L: Lay}> = ({L}) => {
  const t = useT(); const k = sceneK(t, T.s3, T.s4 + 0.3); if (k <= 0) return null;
  let i = 0; while (i < ITEMS.length - 1 && t >= itemAt(i + 1) - T.istep * 0.55) i++;
  const a = itemAt(i), enter = eOut(prog(t, a - T.istep * 0.55, a - T.istep * 0.55 + 0.35)), ok = eOut(prog(t, a, a + 0.35));
  const pw = L.land ? 760 : 900, ph = L.land ? 600 : 520; const px = L.A.x + (L.A.w - pw) / 2, py = L.A.y + (L.land ? 30 : 0);
  const [name, ic] = ITEMS[i]; const photo = PHOTO[i];
  const flash = Math.exp(-Math.max(0, t - a) * 7) * (t > a ? 1 : 0);
  return <div style={{position: 'absolute', inset: 0, opacity: k}}>
    <div style={{position: 'absolute', left: px, top: py, width: pw, height: ph, borderRadius: 34, overflow: 'hidden', background: '#fff', boxShadow: '0 24px 60px rgba(90,45,10,0.18)', opacity: enter, transform: `scale(${0.96 + 0.04 * enter})`}}>
      {i === 12 ? <div style={{position: 'absolute', inset: 0, display: 'flex', gap: 14, padding: 18, boxSizing: 'border-box', background: '#fbf8f4'}}>
        {['Photo publiée', 'Sur place'].map((lab, j) => <div key={j} style={{flex: 1, position: 'relative', borderRadius: 22, overflow: 'hidden'}}>
          <Img src={staticFile('img/salon.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${j ? 1.12 : 1.0}) translateX(${j ? -10 : 0}px)`}} />
          <div style={{position: 'absolute', left: 12, top: 12, padding: '6px 14px', borderRadius: 16, background: 'rgba(255,255,255,0.92)', fontFamily: HEAD, fontWeight: 700, fontSize: L.land ? 20 : 22, color: C.ink}}>{lab}</div></div>)}
        <div style={{position: 'absolute', left: '50%', top: '50%', transform: `translate(-50%,-50%) scale(${pop(t, a, 0.4, 2.2)})`, background: '#fff', borderRadius: 50, padding: 8, boxShadow: '0 8px 20px rgba(0,0,0,0.2)', opacity: ok}}><Check s={64} /></div>
      </div> : photo ? <><Img src={staticFile(`img/${photo}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${(i === 8 ? 1.5 : 1.08) + (t - a) * 0.02})`, transformOrigin: i === 8 ? '50% 70%' : '50% 50%'}} />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,rgba(0,0,0,0) 55%,rgba(0,0,0,0.45))'}} /></>
        : <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(circle at 50% 45%, #fff 0%, #fff4e6 70%)'}}>
          <div style={{width: L.land ? 260 : 240, height: L.land ? 260 : 240, borderRadius: '50%', background: '#fff', boxShadow: '0 18px 50px rgba(242,140,27,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(t, a - T.istep * 0.5, 0.45, 1.8)})`}}><Icon name={ic} s={L.land ? 150 : 140} c={ok > 0.5 ? C.green : C.or} w={1.4} /></div></div>}
      {/* nom de l'élément + validation */}
      <div style={{position: 'absolute', left: 22, bottom: 22, display: 'flex', alignItems: 'center', gap: 14, padding: '12px 22px 12px 14px', borderRadius: 40, background: 'rgba(255,255,255,0.96)', boxShadow: '0 8px 24px rgba(0,0,0,0.15)'}}>
        <span style={{transform: `scale(${ok > 0 ? pop(t, a, 0.35, 2.4) : 1})`}}>{ok > 0 ? <Check s={40} k={ok} /> : <span style={{display: 'inline-block', width: 36, height: 36, borderRadius: 18, border: '3px solid #d6d1ca'}} />}</span>
        <span style={{fontFamily: HEAD, fontWeight: 700, fontSize: L.land ? 30 : 32, color: C.ink}}>{name}</span></div>
      <div style={{position: 'absolute', right: 22, top: 22, padding: '8px 16px', borderRadius: 20, background: 'rgba(27,30,39,0.75)', color: '#fff', fontFamily: SANS, fontWeight: 600, fontSize: 20}}>{i + 1} / 13</div>
      <div style={{position: 'absolute', left: 18, top: 18, display: 'flex', alignItems: 'center', gap: 10, padding: '6px 16px 6px 6px', borderRadius: 40, background: 'rgba(255,255,255,0.95)', boxShadow: '0 6px 18px rgba(0,0,0,0.15)'}}><AvatarHead d={L.land ? 50 : 54} /><span style={{fontFamily: HEAD, fontWeight: 700, fontSize: L.land ? 18 : 20, color: C.ink}}>Responsable Qualité</span></div>
      <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: flash * 0.5}} />
    </div>
    <Dev L={L} kind="tablet"><ChecklistApp t={t} /></Dev>
  </div>;
};
const S4Validate: React.FC<{L: Lay}> = ({L}) => {
  const t = useT(); const k = sceneK(t, T.validate - 0.1, T.s5 + 0.1); if (k <= 0) return null;
  const sweep = prog(t, T.sweep, T.sweep + 1.3) * 1.6 - 0.3;
  const medalK = win(t, T.medal - 0.05, T.seat + 0.45, 0.2, 0.45); const seat = eInOut(prog(t, T.seat, T.seat + 0.45));
  const verified = eOut(prog(t, T.seat + 0.3, T.seat + 0.6)); const premium = eOut(prog(t, T.seat + 0.3, T.seat + 1.2));
  const cw = L.land ? 560 : 700; const cx = L.land ? L.B.x + (L.B.w - cw) / 2 : (L.W - cw) / 2, cy = L.land ? 230 : 640;
  const laterK = win(t, T.later, T.s5 + 0.2, 0.35, 0.4);
  const pm: [number, Mood][] = [[0, 'smile'], [T.proud, 'happy']];
  const pp: [number, Pose][] = [[0, 'none'], [T.proud, 'thumb']];
  const msize = L.land ? 620 : 760;
  return <div style={{position: 'absolute', inset: 0, opacity: k}}>
    <div style={{opacity: 1 - laterK}}>
      {L.land ? <Who1 L={L} who="partner" m={moodAt(pm, t)} pose={poseAt(pp, t)} look={[0.7, 0]} t={t} seed={3} op={eOut(prog(t, T.certified, T.certified + 0.5))} /> : null}
      <div style={{position: 'absolute', left: cx, top: cy, transform: `scale(${pop(t, T.validate, 0.5, 1.4)})`}}><ListingCard w={cw} verified={verified} premium={premium} sweep={sweep} badgeGlow={premium * (0.5 + 0.5 * Math.sin(t * 4))} /></div>
      <div style={{position: 'absolute', left: L.land ? L.B.x : 0, width: L.land ? L.B.w : L.W, top: L.land ? 860 : 1450, textAlign: 'center', opacity: eOut(prog(t, T.certified, T.certified + 0.5)), transform: `translateY(${(1 - eOut(prog(t, T.certified, T.certified + 0.5))) * 20}px)`}}>
        <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: L.land ? 36 : 46, color: C.ink, lineHeight: 1.15}}>Résidence certifiée conforme</div>
        <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: L.land ? 40 : 52, color: C.orD}}>aux standards ResyFlex</div></div>
      {!L.land ? <div style={{position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', justifyContent: 'center', opacity: eOut(prog(t, T.proud, T.proud + 0.4))}}>
        <span style={{display: 'flex', alignItems: 'center', gap: 12, padding: '14px 26px', borderRadius: 40, background: '#fff', boxShadow: '0 10px 30px rgba(90,45,10,0.15)', fontFamily: HEAD, fontWeight: 700, fontSize: 30, color: C.ink, transform: `scale(${pop(t, T.proud, 0.4)})`}}><Icon name="star" s={34} c={C.gold} w={2} />Badge officiel obtenu</span></div> : null}
      {medalK > 0 ? <AbsoluteFill style={{background: `rgba(255,248,238,${0.82 * medalK * (1 - seat)})`}} /> : null}
      {/* la médaille : récompense, puis elle se pose sur la fiche */}
      {medalK > 0 ? <div style={{position: 'absolute', left: lerp((L.land ? L.B.x + L.B.w / 2 : L.W / 2) - msize / 2, cx + 40 * (cw / 340) - msize / 2, seat), top: lerp((L.land ? 540 : 900) - msize / 2, cy + 255 * (cw / 340) - msize / 2, seat), width: msize, height: msize,
        transform: `scale(${lerp(1, 0.08, seat)})`, opacity: medalK}}><Medal t={t} t0={T.medal} size={msize} /></div> : null}
      {medalK > 0 ? <AbsoluteFill style={{background: `radial-gradient(circle at 50% ${L.land ? 50 : 47}%, rgba(255,240,200,${0.55 * medalK * (1 - seat)}) 0%, rgba(255,240,200,0) 60%)`}} /> : null}
    </div>
    {laterK > 0 ? <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: laterK}}>
      <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: L.land ? 96 : 100, color: C.ink, transform: `scale(${0.95 + 0.05 * laterK})`}}>Quelques instants plus tard…</div></div> : null}
  </div>;
};
const S5Result: React.FC<{L: Lay}> = ({L}) => {
  const t = useT(); const k = sceneK(t, T.s5, T.s6 + 0.1); if (k <= 0) return null;
  const owner = eInOut(prog(t, T.notif - 0.35, T.notif + 0.1));
  const tm: [number, Mood][] = [[0, 'neutral'], [T.attract + 0.2, 'surprised'], [T.attract + 0.8, 'smile'], [T.badgeTap + 0.6, 'happy'], [T.askTap, 'smile']];
  const tp: [number, Pose][] = [[0, 'hold']];
  const om: [number, Mood][] = [[0, 'neutral'], [T.smile, 'happy']];
  return <div style={{position: 'absolute', inset: 0, opacity: k}}>
    <div style={{position: 'absolute', inset: 0, opacity: 1 - owner}}>
      <Who1 L={L} who="traveler" m={moodAt(tm, t)} pose={poseAt(tp, t)} look={[0, 0.8]} t={t} seed={2} />
      <Dev L={L} kind="phone" k={eOut(prog(t, T.s5, T.s5 + 0.5))}><TravelerSearch t={t} /></Dev>
    </div>
    {owner > 0 ? <div style={{position: 'absolute', inset: 0, opacity: owner}}>
      <Who1 L={L} who="partner" m={moodAt(om, t)} pose={poseAt([[0, 'hold']], t)} look={[0, 0.7]} t={t} seed={3} />
      <Dev L={L} kind="phone"><OwnerNotifScreen t={t} /></Dev>
      <Bubble t={t} a={T.smile + 0.2} b={T.s6 + 0.2} x={L.A.x + L.A.w / 2 + (L.land ? 140 : 150)} y={L.A.y + (L.land ? 100 : 30)} text="Une nouvelle réservation !" tail="l" size={26} w={300} bg={C.green} color="#fff" />
    </div> : null}
  </div>;
};
const S6Words: React.FC<{L: Lay}> = ({L}) => {
  const t = useT(); const k = sceneK(t, T.s6, T.finale + 0.2); if (k <= 0) return null;
  const W: [string, string, number][] = [['confiance', 'shield', T.w1], ['crédibilité', 'star', T.w2], ['réservations', 'calendar', T.w3]];
  return <div style={{position: 'absolute', inset: 0, opacity: k, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: L.land ? 30 : 46}}>
    {W.map(([w, ic, a], i) => { const e = pop(t, a, 0.45, 1.6); return <div key={i} style={{display: 'flex', alignItems: 'center', gap: 26, opacity: clamp(e * 1.3), transform: `translateY(${(1 - e) * 40}px)`}}>
      <div style={{width: L.land ? 110 : 120, height: L.land ? 110 : 120, borderRadius: 30, background: '#fff', boxShadow: '0 14px 36px rgba(242,140,27,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Icon name={ic} s={L.land ? 66 : 72} c={i === 1 ? C.gold : i === 0 ? C.green : C.or} w={1.9} /></div>
      <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: L.land ? 84 : 76, color: C.ink, lineHeight: 1}}><span style={{color: C.or}}>Plus de</span> {w}</div></div>; })}
  </div>;
};
const SH = SHAPES as any;
const S7Finale: React.FC<{L: Lay}> = ({L}) => {
  const t = useT(); const k = eInOut(prog(t, T.finale - 0.2, T.finale + 0.4)); if (k <= 0) return null;
  const S = L.land ? 96 : 140, cx = L.W / 2, cy = L.land ? 250 : 620; const a0 = T.finale;
  return <AbsoluteFill style={{opacity: k}}>
    <svg width={L.W} height={L.H} style={{position: 'absolute', inset: 0}}>
      <defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffb24a" /><stop offset="1" stopColor="#ea7a0c" /></linearGradient><filter id="sh"><feDropShadow dx="0" dy="14" stdDeviation="16" floodColor="#b45309" floodOpacity="0.3" /></filter></defs>
      {(SH.pieces as [number, number][][]).map((pc, i) => { const a = a0 + i * 0.1; const e = eBack(prog(t, a, a + 0.6), 1.5); const off = [[-1, -1], [1, -1], [-1, 1], [1, 1]][i % 4];
        const d = pc.map(([x, y], j) => `${j ? 'L' : 'M'}${(x * S).toFixed(1)},${(-y * S).toFixed(1)}`).join(' ') + 'Z';
        return <g key={i} transform={`translate(${cx + off[0] * 380 * (1 - e)},${cy + off[1] * 300 * (1 - e)}) rotate(${(1 - e) * 100 * off[0]}) scale(${0.4 + 0.6 * e})`} opacity={clamp(e * 2)}><path d={d} fill="url(#lg)" filter="url(#sh)" /></g>; })}
      <circle cx={cx} cy={cy} r={60 + 600 * eOut(prog(t, a0 + 0.6, a0 + 1.4))} fill="none" stroke={C.gold} strokeWidth={8 * (1 - prog(t, a0 + 0.6, a0 + 1.4))} opacity={1 - prog(t, a0 + 0.6, a0 + 1.4)} />
    </svg>
    <div style={{position: 'absolute', top: L.land ? 460 : 900, width: L.W, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <Img src={staticFile('img/wordmark.png')} style={{width: L.land ? 460 : 600, opacity: eOut(prog(t, a0 + 0.4, a0 + 0.9)), clipPath: 'inset(0 0 31% 0)'}} />
      <div style={{marginTop: L.land ? -40 : -50, fontFamily: HEAD, fontWeight: 700, fontSize: L.land ? 40 : 46, color: C.ink, textAlign: 'center', lineHeight: 1.2, opacity: eOut(prog(t, T.cta, T.cta + 0.5)), transform: `translateY(${(1 - eOut(prog(t, T.cta, T.cta + 0.5))) * 20}px)`}}>Demandez votre vérification{L.land ? ' ' : <br />}dès aujourd’hui</div>
      <div style={{marginTop: L.land ? 26 : 40, display: 'flex', alignItems: 'center', gap: 14, padding: L.land ? '16px 34px' : '20px 40px', borderRadius: 40, background: C.or, color: '#fff', fontFamily: HEAD, fontWeight: 800, fontSize: L.land ? 30 : 36, boxShadow: '0 14px 34px rgba(242,140,27,0.4)', transform: `scale(${pop(t, T.cta + 0.6, 0.45)})`, opacity: eOut(prog(t, T.cta + 0.6, T.cta + 0.9))}}>
        <VerifiedPill s={L.land ? 1.1 : 1.3} />Demander une vérification</div>
      <div style={{marginTop: L.land ? 24 : 40, fontFamily: HEAD, fontWeight: 800, fontSize: L.land ? 40 : 50, color: C.or, opacity: eOut(prog(t, T.url, T.url + 0.4))}}>resy-flex.com</div>
      <div style={{marginTop: 6, fontFamily: SANS, fontWeight: 600, fontSize: L.land ? 28 : 34, color: C.ink, opacity: eOut(prog(t, T.url + 0.3, T.url + 0.7))}}>+225 01 01 01 46 04</div>
    </div>
  </AbsoluteFill>;
};
// ------------------------------------------------------------------ sous-titres de la voix off
const Captions: React.FC<{L: Lay}> = ({L}) => {
  const t = useT(); const list = CAPS as any[]; const cl = list.find((c, i) => t >= c.s - 0.1 && t < (list[i + 1]?.s ?? c.e + 0.8) - 0.1 && t < c.e + 0.6);
  if (!cl) return null; const k = eOut(prog(t, cl.s - 0.1, cl.s + 0.15));
  return <div style={{position: 'absolute', left: 30, width: L.W - 60, top: L.capY, display: 'flex', justifyContent: 'center', opacity: k}}>
    <div style={{maxWidth: L.capW, padding: L.land ? '10px 26px' : '16px 28px', borderRadius: 24, background: 'rgba(27,30,39,0.82)', textAlign: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: L.capF, lineHeight: 1.28, color: '#fff'}}>
      {cl.words.map((w: any, i: number) => { const cur = t >= w.s - 0.04 && t < w.e + 0.08; const on = t >= w.s - 0.04; return <span key={i} style={{color: cur ? '#ffc04d' : on ? '#fff' : 'rgba(255,255,255,0.5)'}}>{w.w}{i < cl.words.length - 1 ? ' ' : ''}</span>; })}
    </div></div>;
};

const FilmBody: React.FC<{L: Lay}> = ({L}) => {
  useFonts(); const t = useT();
  return <AbsoluteFill style={{overflow: 'hidden'}}>
    <Backdrop L={L} />
    <S0Title L={L} /><S1Decision L={L} /><S2Visit L={L} /><S3Inspect L={L} /><S4Validate L={L} /><S5Result L={L} /><S6Words L={L} /><S7Finale L={L} />
    <Stepper L={L} />
    {t < T.finale + 0.6 || L.land || true ? <Captions L={L} /> : null}
    <AbsoluteFill style={{background: '#fff8f0', opacity: eIn(prog(t, T.end - 0.7, T.end))}} />
    <Audio src={staticFile('audio/mix.wav')} />
  </AbsoluteFill>;
};
export const FilmPortrait: React.FC = () => <FilmBody L={PORTRAIT} />;
export const FilmLandscape: React.FC = () => <FilmBody L={LANDSCAPE} />;
