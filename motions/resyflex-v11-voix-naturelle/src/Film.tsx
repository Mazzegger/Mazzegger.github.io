// « Le Responsable Qualité vous présente ResyFlex » : le présentateur parle, gesticule et présente toute la plateforme (voyageurs puis propriétaires).
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, staticFile, delayRender, continueRender, useCurrentFrame} from 'remotion';
import {C, HEAD, SANS, Check, clamp, prog, lerp, eOut, eIn, eInOut, eBack, pop} from './kit';
import {Icon, ListingCard, Medal, VerifiedPill} from './ui';
import {Phone, RFDetail, OwnerNotif, PartnerScan, QR, SW} from './phone';
import {Figure} from './presenter';
import {ClipPresenter, PlainClip, clipInfo, Frame} from './clips';
import CAPS from './captions.json';
import WARP from './warp.json';

export const FPS = 30, DUR = 88.0;
const useT = () => useCurrentFrame() / FPS;
// Les animations sont écrites sur les temps de la voix d'origine. La nouvelle voix garde le début de chaque phrase ;
// à l'intérieur d'une phrase, warp.json ([temps réel, temps d'origine], un point par mot) recale chaque animation sur son mot.
const WN = (WARP as number[][]).map((p) => p[0]), WO = (WARP as number[][]).map((p) => p[1]);
const lin = (x: number, xs: number[], ys: number[]) => {
  const n = xs.length; if (!n) return x; if (x <= xs[0]) return ys[0] + x - xs[0]; if (x >= xs[n - 1]) return ys[n - 1] + x - xs[n - 1];
  let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (xs[m] <= x) lo = m; else hi = m; }
  return ys[lo] + (x - xs[lo]) / Math.max(1e-9, xs[hi] - xs[lo]) * (ys[hi] - ys[lo]);
};
const toOld = (t: number) => lin(t, WN, WO), toNew = (t: number) => lin(t, WO, WN);
const INK = '#16181f', OR = C.or;
type Lay = {land: boolean; W: number; H: number};
const PT: Lay = {land: false, W: 1080, H: 1920}, LS: Lay = {land: true, W: 1920, H: 1080};
type Side = 'L' | 'R' | 'C';

// ------------------------------------------------------------------ polices
const faces: [string, string, string][] = [['Poppins', '600', 'poppins-latin-600-normal.woff2'], ['Poppins', '700', 'poppins-latin-700-normal.woff2'], ['Poppins', '800', 'poppins-latin-800-normal.woff2'], ['Poppins', '900', 'poppins-latin-900-normal.woff2'],
  ['Inter', '400', 'inter-latin-400-normal.woff2'], ['Inter', '500', 'inter-latin-500-normal.woff2'], ['Inter', '600', 'inter-latin-600-normal.woff2'], ['Inter', '700', 'inter-latin-700-normal.woff2']];
const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(faces.map(([f, w, file]) => new FontFace(f, `url(${staticFile('fonts/' + file)})`, {weight: w}).load().then((ff) => (document as any).fonts.add(ff))))
      .then(() => continueRender(h)).catch(() => continueRender(h));
  }, []);
};

// ------------------------------------------------------------------ chronologie (calée sur la voix : voir tts/vo_lines.json)
const WALK: [number, number] = [68.5, 72.17];          // il part vérifier une résidence (plan 11, filmé dans le salon)
const CHECK0 = 68.85;                                  // première coche de la liste (calée sur les sons)
const sideAt = (t: number): Side => (t < 45.9 ? 'L' : t < WALK[0] ? 'R' : t >= 79.0 && t < 82.05 ? 'C' : 'L');
// découpage caméra : plan moyen (m) ou gros plan (c). Chaque clip commence sur un cadrage différent de la fin du précédent.
const CAM: [number, 'm' | 'c'][] = [
  [0, 'm'], [2.35, 'c'],                        // Bonjour ! Je suis le Responsable Qualité…
  [5.45, 'm'], [10.55, 'c'],                    // Laissez-moi vous présenter ResyFlex… Côte d'Ivoire
  [12.2, 'm'], [14.4, 'c'], [17.75, 'm'],       // Vous êtes voyageur ? résidences vérifiées, photos, infos
  [21.08, 'c'], [24.65, 'm'],                   // dates, disponibilité, réponse en 10 minutes
  [28.36, 'c'], [30.75, 'm'],                   // acompte 30 %
  [34.22, 'c'], [37.6, 'm'],                    // acompte conservé, QR Code
  [41.82, 'c'],                                 // solde, sérénité
  [46.42, 'c'], [48.3, 'm'],                    // Vous êtes propriétaire ? outil simple
  [52.47, 'c'], [56.4, 'm'],                    // notification, SMS, confirmation
  [58.76, 'c'], [62.3, 'm'], [65.8, 'c'],       // scan, acompte débloqué, retrait
  [72.17, 'm'],                                 // badge Vérifiée (il tient le panneau)
  [77.25, 'c'], [79.0, 'm'],                    // ResyFlex. Liberté, Confort, Sérénité
];
const camAt = (t: number) => { let f: 'm' | 'c' = 'm'; for (const [t0, v] of CAM) if (t0 <= t + 1e-6) f = v; return f; };
const frameFor = (L: Lay, side: Side, f: 'm' | 'c'): Frame => {
  if (L.land) {
    if (side === 'C') return {x: 960, y: 175, hw: 172, bottom: 1080};
    const x = side === 'L' ? 470 : 1450;
    return f === 'c' ? {x: side === 'L' ? 490 : 1430, y: 72, hw: 290, bottom: 1080} : {x, y: 128, hw: 200, bottom: 1080};
  }
  // 9:16 : le clip couvre toute la largeur (pas de bras coupés en plein écran), tête juste sous les écrans et les sous-titres
  return f === 'c' ? {x: 540, y: 952, hw: 0, bottom: 1920, fill: 1080, zoom: 1.12} : {x: 540, y: 960, hw: 0, bottom: 1920, fill: 1080};
};
const frameAt = (L: Lay) => (t: number) => frameFor(L, sideAt(t), camAt(t));
const CUTS = [...CAM.map(([t0]) => t0), 45.9, 79.0, 82.05];
const areaFor = (L: Lay, side: Side) => (L.land ? (side === 'R' ? {x: 70, y: 96, w: 900, h: 840} : {x: 950, y: 96, w: 900, h: 840}) : {x: 90, y: 96, w: 900, h: 780});

// ------------------------------------------------------------------ éléments graphiques
const card: React.CSSProperties = {position: 'absolute', background: '#fff', borderRadius: 34, boxShadow: '0 30px 70px rgba(120,60,10,0.16), 0 4px 12px rgba(120,60,10,0.06)'};
const Pill: React.FC<{t: number; t0: number; x: number; y: number; children: React.ReactNode; bg?: string; color?: string; size?: number; icon?: string; ic?: string; center?: boolean}> =
  ({t, t0, x, y, children, bg = '#fff', color = INK, size = 30, icon, ic, center}) => {
    if (t < t0) return null; const k = pop(t, t0, 0.4, 2);
    return <div style={{position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, 0) scale(${k})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: clamp(k * 2),
      display: 'flex', alignItems: 'center', gap: 14, padding: `${size * 0.42}px ${size * 0.85}px`, borderRadius: 60, background: bg, color, fontFamily: HEAD, fontWeight: 700, fontSize: size, whiteSpace: 'nowrap',
      boxShadow: '0 14px 34px rgba(120,60,10,0.18)'}}>
      {icon ? <span style={{width: size * 1.45, height: size * 1.45, borderRadius: '50%', background: ic || (bg === '#fff' ? '#fff1e0' : 'rgba(255,255,255,0.22)'), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Icon name={icon} s={size * 0.95} c={bg === '#fff' ? OR : '#fff'} w={2.2} /></span> : null}{children}</div>;
  };
const Words: React.FC<{t: number; t0: number; text: string; size: number; color?: string; weight?: number; stagger?: number; align?: 'left' | 'center'; w?: number; x?: number; y: number; hl?: string[]}> =
  ({t, t0, text, size, color = INK, weight = 900, stagger = 0.07, align = 'center', w = 900, x = 0, y, hl = []}) => (
    <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: HEAD, fontWeight: weight, fontSize: size, lineHeight: 1.05, letterSpacing: -0.5, color}}>
      {text.split(' ').map((wd, i) => { const k = eBack(prog(t, t0 + i * stagger, t0 + i * stagger + 0.35), 2); return <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: clamp(k * 2.5),
        transform: `translateY(${(1 - k) * size * 0.5}px) scale(${0.6 + 0.4 * k})`, color: hl.includes(wd.replace(/[^\p{L}%]/gu, '')) ? OR : undefined}}>{wd}{i < text.split(' ').length - 1 ? ' ' : ''}</span>; })}
    </div>);
const Circle: React.FC<{t: number; t0: number; x: number; y: number; d: number; icon: string; bg?: string}> = ({t, t0, x, y, d, icon, bg = OR}) => {
  if (t < t0) return null; const k = pop(t, t0, 0.45, 2.2);
  return <div style={{position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: bg, transform: `scale(${k}) rotate(${(1 - k) * -40}deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: `0 20px 50px ${bg === OR ? 'rgba(242,140,27,0.45)' : 'rgba(0,0,0,0.2)'}, inset 0 -8px 0 rgba(0,0,0,0.08)`}}><Icon name={icon} s={d * 0.5} c="#fff" w={2} /></div>;
};
const Logo: React.FC<{w: number; dark?: boolean}> = ({w}) => <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: w * 0.04}}>
  <Img src={staticFile('img/logo-mark.png')} style={{width: w * 0.45}} />
  <Img src={staticFile('img/wordmark.png')} style={{width: w, clipPath: 'inset(0 0 31% 0)', marginBottom: -w * 0.096}} /></div>;
const Burst: React.FC<{t: number; t0: number; x: number; y: number; r?: number; n?: number; c?: string}> = ({t, t0, x, y, r = 220, n = 14, c = OR}) => {
  const k = prog(t, t0, t0 + 0.7); if (k <= 0 || k >= 1) return null;
  return <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>{Array.from({length: n}).map((_, i) => { const a = i / n * Math.PI * 2 + 0.3; const r0 = r * (0.45 + 0.6 * eOut(k)), r1 = r0 + 40 * (1 - k);
    return <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * r1} y2={y + Math.sin(a) * r1} stroke={i % 2 ? c : '#ffd166'} strokeWidth={7 * (1 - k)} strokeLinecap="round" />; })}</svg>;
};
// icônes supplémentaires (trait)
const Svg: React.FC<{s: number; c?: string; w?: number; children: React.ReactNode}> = ({s, c = '#fff', w = 2, children}) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" style={{flex: '0 0 auto'}}>{children}</svg>;
const ICO: Record<string, React.ReactNode> = {
  suitcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 12h18M8 7v13M16 7v13" /></>,
  house: <><path d="M3 11l9-7 9 7" /><path d="M5 10v10h14V10" /><path d="M10 20v-6h4v6" /></>,
  phone: <><rect x="6" y="2.5" width="12" height="19" rx="2.5" /><path d="M10.5 18.5h3" /></>,
  wallet: <><path d="M3 7a2 2 0 0 1 2-2h12v4" /><rect x="3" y="7" width="18" height="13" rx="2" /><circle cx="16.5" cy="13.5" r="1.3" /></>,
  bell: <><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z" /><path d="M10 20a2 2 0 0 0 4 0" /></>,
  sms: <><path d="M4 5h16v11H9l-5 4z" /><path d="M8 10h8M8 13h5" /></>,
  key: <><circle cx="8" cy="14" r="4" /><path d="M11 11l8-8M16 6l2 2M14 8l2 2" /></>,
  pin: <><path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z" /><circle cx="12" cy="9" r="2.5" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  money: <><rect x="2.5" y="6" width="19" height="12" rx="2" /><circle cx="12" cy="12" r="2.8" /><path d="M6 9v.01M18 15v.01" /></>,
  chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
  qr: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><path d="M14 14h3v3M21 14v.01M17 21h4v-4M14 21v-3" /></>,
  arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
  photo: <><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M21 16l-5-5-8 8" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.01" /></>,
  heart: <><path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z" /></>,
};
const Ico: React.FC<{n: string; s: number; c?: string; w?: number}> = ({n, s, c, w}) => <Svg s={s} c={c} w={w}>{ICO[n]}</Svg>;
const Bubble: React.FC<{n: string; d: number; bg?: string; c?: string}> = ({n, d, bg = '#fff1e0', c = OR}) => <span style={{width: d, height: d, borderRadius: '50%', background: bg, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto'}}>
  {ICO[n] ? <Ico n={n} s={d * 0.56} c={c} w={2.1} /> : <Icon name={n} s={d * 0.56} c={c} w={2.1} />}</span>;
const Row: React.FC<{t: number; t0: number; icon: string; title: string; sub?: string; y: number; x?: number; w?: number}> = ({t, t0, icon, title, sub, y, x = 40, w = 620}) => {
  if (t < t0) return null; const k = eBack(prog(t, t0, t0 + 0.4), 1.6);
  return <div style={{position: 'absolute', left: x, top: y, width: w, display: 'flex', alignItems: 'center', gap: 18, opacity: clamp(k * 2), transform: `translateX(${(1 - k) * 60}px)`}}>
    <Bubble n={icon} d={64} /><div style={{flex: 1}}><div style={{fontFamily: HEAD, fontWeight: 700, fontSize: 28, color: INK}}>{title}</div>{sub ? <div style={{fontFamily: SANS, fontSize: 20, color: C.grey, marginTop: 2}}>{sub}</div> : null}</div>
    <Check s={38} k={eOut(prog(t, t0 + 0.15, t0 + 0.45))} /></div>;
};
const Tap: React.FC<{t: number; t0: number; x: number; y: number}> = ({t, t0, x, y}) => {
  const k = prog(t, t0 - 0.35, t0 + 0.5); if (k <= 0 || k >= 1) return null;
  const down = t > t0 - 0.05 && t < t0 + 0.15; const ring = prog(t, t0, t0 + 0.45);
  return <div style={{position: 'absolute', left: x, top: y}}>
    {ring > 0 && ring < 1 ? <div style={{position: 'absolute', left: -50 * ring - 10, top: -50 * ring - 10, width: 100 * ring + 20, height: 100 * ring + 20, borderRadius: '50%', border: `4px solid rgba(242,140,27,${1 - ring})`}} /> : null}
    <div style={{position: 'absolute', left: -22, top: -22, width: 44, height: 44, borderRadius: '50%', background: 'rgba(255,255,255,0.85)', border: `3px solid ${OR}`, transform: `scale(${down ? 0.8 : 1})`, opacity: Math.min(clamp(k * 6), clamp((1 - k) * 6)), boxShadow: '0 6px 16px rgba(0,0,0,0.2)'}} />
  </div>;
};
const fcfa = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' FCFA';

// ------------------------------------------------------------------ panneaux de contenu (boîte de 900 × 780, mise à l'échelle)
const Panel: React.FC<{t: number; a: number; b: number; L: Lay; side?: Side; children: React.ReactNode}> = ({t, a, b, L, side, children}) => {
  if (t < a - 0.02 || t > b + 0.3) return null;
  const sd = side || sideAt(a + 0.1); const A = areaFor(L, sd); const sc = Math.min(A.w / 900, A.h / 780);
  const ki = eBack(prog(t, a, a + 0.5), 1.3), ko = eIn(prog(t, b - 0.02, b + 0.26)); const dir = sd === 'R' ? -1 : 1;
  return <div style={{position: 'absolute', left: A.x + A.w / 2 - 450, top: A.y + A.h / 2 - 390, width: 900, height: 780,
    transform: `translateX(${(1 - ki) * 140 * dir - ko * 80 * dir}px) scale(${sc * (0.9 + 0.1 * ki) * (1 - 0.05 * ko)}) rotate(${(1 - ki) * 3 * dir}deg)`, opacity: Math.min(clamp(ki * 1.6), 1 - ko)}}>{children}</div>;
};

const PHello: React.FC<{t: number}> = ({t}) => <>
  <div style={{position: 'absolute', left: 390, top: 150, transform: `scale(${pop(t, 1.0)})`}}><Img src={staticFile('img/logo-mark.png')} style={{width: 120}} /></div>
  <Words t={t} t0={1.12} text="Bonjour !" size={170} y={270} hl={['']} />
  <div style={{position: 'absolute', left: 450, top: 470, width: 0}}><Pill t={t} t0={1.55} x={0} y={0} size={34} icon="sparkle" center>Bienvenue sur ResyFlex</Pill></div>
</>;
const PId: React.FC<{t: number}> = ({t}) => {
  const sw = Math.sin((t - 2.35) * 3) * 3 * Math.exp(-(t - 2.35) * 1.2);
  return <>
    <div style={{position: 'absolute', left: 449, top: -40, width: 6, height: 120, background: OR, borderRadius: 3}} />
    <div style={{...card, left: 180, top: 70, width: 540, height: 680, overflow: 'hidden', transform: `rotate(${sw - 2}deg)`, transformOrigin: '50% 0'}}>
      <div style={{position: 'absolute', left: 0, top: 0, right: 0, height: 150, background: `linear-gradient(120deg, ${OR}, ${C.orD})`}} />
      <div style={{position: 'absolute', left: 30, top: 30, display: 'flex', alignItems: 'center', gap: 12}}><Img src={staticFile('img/logo-mark.png')} style={{width: 64, filter: 'brightness(0) invert(1)'}} /><span style={{fontFamily: HEAD, fontWeight: 800, fontSize: 34, color: '#fff'}}>ResyFlex</span></div>
      <div style={{position: 'absolute', left: 170, top: 80, width: 200, height: 200, borderRadius: '50%', overflow: 'hidden', background: '#ffe7cc', border: '7px solid #fff', boxShadow: '0 10px 30px rgba(0,0,0,0.15)'}}>
        <Img src={staticFile('img/poses/A06.webp')} style={{position: 'absolute', width: 230, left: -15, top: -2}} /></div>
      <div style={{position: 'absolute', top: 300, width: 540, textAlign: 'center', fontFamily: HEAD, fontWeight: 800, fontSize: 42, color: INK}}>Responsable Qualité</div>
      <div style={{position: 'absolute', top: 356, width: 540, textAlign: 'center', fontFamily: SANS, fontWeight: 500, fontSize: 24, color: C.grey}}>Contrôle des résidences ResyFlex</div>
      <Row t={t} t0={3.0} icon="pin" title="Vérification sur place" y={430} x={50} w={440} />
      <Row t={t} t0={3.6} icon="shield" title="Standards ResyFlex" y={520} x={50} w={440} />
      <Row t={t} t0={4.3} icon="star" title="Votre confiance" y={610} x={50} w={440} />
    </div>
  </>;
};
const PBrand: React.FC<{t: number}> = ({t}) => <>
  <svg style={{position: 'absolute', left: 0, top: 0}} width={900} height={780}><g transform={`translate(450 300) rotate(${t * 12})`} opacity={0.25 * eOut(prog(t, 5.6, 6.2))}>
    {Array.from({length: 16}).map((_, i) => <path key={i} d="M0,0 L-40,-520 L40,-520 Z" fill={OR} transform={`rotate(${i * 22.5})`} />)}</g></svg>
  <div style={{position: 'absolute', left: 150, top: 120, transform: `scale(${pop(t, 5.65, 0.55, 1.6)})`}}><Logo w={600} /></div>
  <Words t={t} t0={6.5} text="La plateforme de réservation" size={46} weight={800} y={530} />
  <Words t={t} t0={6.8} text="de résidences meublées" size={46} weight={800} y={590} hl={['meublées']} />
</>;
const AppScreen: React.FC<{t: number; typeAt: number}> = ({t, typeAt}) => {
  const txt = 'Abidjan'; const n = Math.floor(clamp((t - typeAt) / 0.8) * txt.length);
  return <div style={{position: 'absolute', inset: 0, background: '#fff'}}>
    <Img src={staticFile('img/home.png')} style={{position: 'absolute', top: 0, width: SW}} />
    <div style={{position: 'absolute', top: 0, width: SW, height: 26, background: '#fff'}} />
    {t > typeAt - 0.3 ? <div style={{position: 'absolute', left: 16, top: 170, width: 324, height: 54, borderRadius: 27, background: '#fff', boxShadow: `0 0 0 3px ${OR}, 0 8px 20px rgba(242,140,27,0.25)`, display: 'flex', alignItems: 'center', gap: 8, padding: '0 18px', fontFamily: SANS, fontSize: 19, color: INK, fontWeight: 600}}>
      <Ico n="pin" s={22} c={OR} />{txt.slice(0, n)}<span style={{width: 2, height: 22, background: OR, opacity: Math.sin(t * 12) > 0 ? 1 : 0}} /></div> : null}
  </div>;
};
const PApp: React.FC<{t: number}> = ({t}) => <>
  <Phone x={70} y={10} scale={0.95} rot={-3 + 3 * eOut(prog(t, 7.75, 8.4))}><AppScreen t={t} typeAt={8.5} /></Phone>
  <Pill t={t} t0={8.0} x={500} y={170} size={30} icon="calendar">Réservation en ligne</Pill>
  <Pill t={t} t0={9.0} x={500} y={290} size={30} icon="shield">Résidences vérifiées</Pill>
  <Pill t={t} t0={9.95} x={500} y={410} size={30} icon="sofa">Meublées, prêtes à vivre</Pill>
</>;
const Flag: React.FC<{d: number}> = ({d}) => <div style={{width: d, height: d, borderRadius: '50%', overflow: 'hidden', display: 'flex', border: '6px solid #fff', boxShadow: '0 14px 30px rgba(0,0,0,0.18)'}}>
  <div style={{flex: 1, background: '#f77f00'}} /><div style={{flex: 1, background: '#fff'}} /><div style={{flex: 1, background: '#009e60'}} /></div>;
const PCI: React.FC<{t: number}> = ({t}) => <>
  <div style={{position: 'absolute', left: 340, top: 40, transform: `scale(${pop(t, 10.6, 0.5)}) rotate(${(1 - eOut(prog(t, 10.6, 11.1))) * -90}deg)`}}><Flag d={220} /></div>
  <Words t={t} t0={10.75} text="Côte d'Ivoire" size={96} y={300} />
  {['Abidjan', 'Assinie', 'Grand-Bassam', 'Yamoussoukro', 'San-Pédro', 'Bouaké'].map((c, i) => { const t0 = 11.0 + i * 0.12; const k = pop(t, t0, 0.35, 2.2);
    return <div key={c} style={{position: 'absolute', left: [70, 330, 560, 70, 390, 640][i], top: [450, 450, 450, 560, 560, 560][i], opacity: clamp(k * 2), transform: `scale(${k})`, display: 'flex', alignItems: 'center', gap: 8, padding: '12px 22px', borderRadius: 40, background: '#fff', boxShadow: '0 10px 24px rgba(120,60,10,0.14)', fontFamily: HEAD, fontWeight: 700, fontSize: 26, color: INK}}>
      <Ico n="pin" s={26} c={OR} />{c}</div>; })}
</>;
const PChapter: React.FC<{t: number; t0: number; icon: string; word: string; L: Lay}> = ({t, t0, icon, word}) => <>
  <div style={{position: 'absolute', left: 450 - 130, top: 60, width: 260, height: 260, borderRadius: '50%', background: 'rgba(242,140,27,0.15)', transform: `scale(${eOut(prog(t, t0, t0 + 0.6)) * 1.15})`}} />
  <div style={{position: 'absolute', left: 450 - 105, top: 85, width: 210, height: 210, borderRadius: '50%', background: OR, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(t, t0, 0.5, 2.2)}) rotate(${(1 - eOut(prog(t, t0, t0 + 0.5))) * -30}deg)`, boxShadow: '0 24px 50px rgba(242,140,27,0.45)'}}>
    <Ico n={icon} s={110} c="#fff" w={1.8} /></div>
  <Words t={t} t0={t0 + 0.15} text="Vous êtes" size={58} weight={700} color={C.grey} y={360} />
  <Words t={t} t0={t0 + 0.4} text={word} size={118} y={430} color={OR} />
  <div style={{position: 'absolute', left: 250, top: 580, width: 400 * eOut(prog(t, t0 + 0.7, t0 + 1.1)), height: 12, borderRadius: 6, background: INK}} />
</>;
const PListing: React.FC<{t: number}> = ({t}) => <>
  <div style={{position: 'absolute', left: 40, top: 40, transform: 'rotate(-2deg)'}}><ListingCard w={430} verified={eOut(prog(t, 15.6, 16.0))} badgeGlow={Math.max(0, 1 - Math.abs(t - 16.3) * 1.3)} sweep={prog(t, 15.4, 16.6) * 1.6 - 0.3} /></div>
  <div style={{position: 'absolute', left: 560, top: 70, transform: `scale(${pop(t, 15.8, 0.5)})`}}><Medal t={t} t0={15.8} size={260} /></div>
  <Pill t={t} t0={16.4} x={500} y={410} size={30} icon="pin">Vérifiées sur place</Pill>
  <Pill t={t} t0={16.9} x={500} y={520} size={30} icon="shield">Par un Responsable Qualité</Pill>
</>;
const PPhotos: React.FC<{t: number}> = ({t}) => <>
  {['salon', 'chambre', 'salle', 'sejour'].map((n, i) => { const t0 = 17.85 + i * 0.12; const k = pop(t, t0, 0.4, 1.6);
    return <div key={n} style={{position: 'absolute', left: 40 + (i % 2) * 420, top: 30 + Math.floor(i / 2) * 330, width: 400, height: 300, borderRadius: 26, overflow: 'hidden', opacity: clamp(k * 2), transform: `scale(${k}) rotate(${[-2, 2, 1.5, -1.5][i]}deg)`, boxShadow: '0 20px 40px rgba(120,60,10,0.2)', border: '6px solid #fff'}}>
      <Img src={staticFile(`img/${n}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.08 - 0.06 * prog(t, t0, t0 + 2)})`}} /></div>; })}
  <div style={{position: 'absolute', left: 450, top: 330, width: 0}}><Pill t={t} t0={18.75} x={0} y={0} size={36} icon="photo" bg={OR} color="#fff" center>Photos fidèles</Pill></div>
</>;
const PInfos: React.FC<{t: number}> = ({t}) => <>
  <div style={{...card, left: 60, top: 40, width: 780, height: 680}}>
    <div style={{position: 'absolute', left: 40, top: 36, fontFamily: HEAD, fontWeight: 800, fontSize: 44, color: INK}}>Informations <span style={{color: OR}}>claires</span></div>
    <Row t={t} t0={19.6} icon="money" title="Prix par nuit affiché" sub="À partir de 40 000 FCFA" y={140} w={700} />
    <Row t={t} t0={19.85} icon="pin" title="Localisation précise" sub="Cocody, Abidjan" y={260} w={700} />
    <Row t={t} t0={20.1} icon="bed" title="Chambres et équipements" sub="Climatisation, Wi-Fi, télévision…" y={380} w={700} />
    <Row t={t} t0={20.35} icon="info" title="Conditions du séjour" sub="Tout est écrit, rien de caché" y={500} w={700} />
  </div>
</>;
const PDates: React.FC<{t: number}> = ({t}) => <>
  <Phone x={60} y={10} scale={0.95} rot={2 - 2 * eOut(prog(t, 21.1, 21.7))}><RFDetail t={t} datesAt={21.55} askAt={23.75} /></Phone>
  <Tap t={t} t0={23.75} x={60 + 12 + 190 + 6} y={10 + 12 + 756 - 70} />
  <Pill t={t} t0={22.2} x={490} y={200} size={30} icon="calendar">Du 12 au 15 décembre</Pill>
  <Pill t={t} t0={23.8} x={490} y={330} size={30} icon="arrow" bg={OR} color="#fff">Demande envoyée</Pill>
</>;
const PReply: React.FC<{t: number}> = ({t}) => {
  const ring = eInOut(prog(t, 26.6, 27.9)); const R = 120, Lc = 2 * Math.PI * R;
  return <>
    <div style={{...card, left: 30, top: 40, width: 520, height: 600, background: '#f7f3ee'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 90, background: '#fff', borderRadius: '34px 34px 0 0', display: 'flex', alignItems: 'center', gap: 14, padding: '0 26px'}}>
        <Bubble n="house" d={54} /><div><div style={{fontFamily: HEAD, fontWeight: 700, fontSize: 24, color: INK}}>Propriétaire</div><div style={{fontFamily: SANS, fontSize: 17, color: C.green, fontWeight: 600}}>en ligne</div></div></div>
      {t > 24.95 ? <div style={{position: 'absolute', right: 24, top: 120, maxWidth: 380, padding: '16px 20px', borderRadius: '24px 24px 6px 24px', background: OR, color: '#fff', fontFamily: SANS, fontWeight: 500, fontSize: 23, lineHeight: 1.3, transform: `scale(${pop(t, 24.95)})`, transformOrigin: '100% 100%'}}>Bonjour ! La résidence est-elle disponible du 12 au 15 décembre ?</div> : null}
      {t > 25.6 && t < 26.4 ? <div style={{position: 'absolute', left: 24, top: 300, padding: '18px 22px', borderRadius: 24, background: '#fff', display: 'flex', gap: 8}}>{[0, 1, 2].map((i) => <span key={i} style={{width: 12, height: 12, borderRadius: 6, background: '#c9c3bb', transform: `translateY(${Math.sin(t * 14 - i) * 4}px)`}} />)}</div> : null}
      {t > 26.4 ? <div style={{position: 'absolute', left: 24, top: 300, maxWidth: 400, padding: '16px 20px', borderRadius: '24px 24px 24px 6px', background: '#fff', color: INK, fontFamily: SANS, fontWeight: 500, fontSize: 23, lineHeight: 1.3, transform: `scale(${pop(t, 26.4)})`, transformOrigin: '0 100%', boxShadow: '0 6px 16px rgba(0,0,0,0.06)'}}>
        Oui, elle est disponible ! Je vous confirme. <span style={{display: 'inline-flex', verticalAlign: 'middle'}}><Check s={26} /></span></div> : null}
    </div>
    <div style={{position: 'absolute', left: 590, top: 120, transform: `scale(${pop(t, 26.5, 0.5)})`}}>
      <svg width={290} height={290}><circle cx={145} cy={145} r={R} fill="#fff" stroke="#f1ece5" strokeWidth={20} />
        <circle cx={145} cy={145} r={R} fill="none" stroke={OR} strokeWidth={20} strokeLinecap="round" strokeDasharray={Lc} strokeDashoffset={Lc * (1 - ring)} transform="rotate(-90 145 145)" />
        <text x={145} y={150} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={84} fill={INK}>10</text>
        <text x={145} y={192} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={26} fill={C.grey}>minutes</text></svg></div>
    <Pill t={t} t0={27.2} x={735} y={440} size={28} icon="clock" bg={INK} color="#fff" center>maximum</Pill>
  </>;
};
const PDeposit: React.FC<{t: number}> = ({t}) => {
  const f = eInOut(prog(t, 28.75, 29.8)) * 0.3; const R = 150, Lc = 2 * Math.PI * R;
  const opt = (i: number, t0: number, hl: number, icon: string, title: string, sub: string) => { const k = pop(t, t0, 0.45, 1.8); const on = t > hl;
    return <div style={{...card, left: 470, top: 180 + i * 230, width: 400, height: 190, opacity: clamp(k * 2), transform: `scale(${k * (on ? 1.04 : 1)})`, border: `4px solid ${on ? OR : 'transparent'}`, boxSizing: 'border-box', padding: 26, display: 'flex', alignItems: 'center', gap: 20}}>
      <Bubble n={icon} d={90} bg={on ? OR : '#fff1e0'} c={on ? '#fff' : OR} /><div><div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 30, color: INK, lineHeight: 1.1}}>{title}</div><div style={{fontFamily: SANS, fontSize: 19, color: C.grey, marginTop: 6}}>{sub}</div></div></div>; };
  return <>
    <svg style={{position: 'absolute', left: 20, top: 150}} width={400} height={400}><circle cx={200} cy={200} r={R} fill="#fff" stroke="#f3ece3" strokeWidth={46} />
      <circle cx={200} cy={200} r={R} fill="none" stroke={OR} strokeWidth={46} strokeDasharray={Lc} strokeDashoffset={Lc * (1 - f)} transform="rotate(-90 200 200)" />
      <text x={200} y={222} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={96} fill={INK}>{Math.round(f * 100)} %</text></svg>
    <Words t={t} t0={28.9} text="Acompte" size={56} y={575} w={440} x={0} />
    <div style={{position: 'absolute', left: 470, top: 60, fontFamily: HEAD, fontWeight: 700, fontSize: 30, color: C.grey, opacity: eOut(prog(t, 30.5, 30.9))}}>Paiement par</div>
    {opt(0, 30.6, 30.95, 'phone', 'Mobile Money', 'Paiement sur mobile')}
    {opt(1, 31.9, 32.45, 'wallet', 'Portefeuille ResyFlex', 'Votre solde ResyFlex')}
  </>;
};
const PSecure: React.FC<{t: number}> = ({t}) => {
  const k = pop(t, 34.35, 0.6, 1.6); const dot = eInOut(prog(t, 35.4, 37.0));
  return <>
    <div style={{position: 'absolute', left: 450 - 150, top: 20, width: 300, height: 300, transform: `scale(${k})`}}>
      <div style={{position: 'absolute', inset: -30, borderRadius: '50%', background: 'radial-gradient(circle, rgba(242,140,27,0.35), rgba(242,140,27,0) 70%)', transform: `scale(${1 + 0.06 * Math.sin(t * 4)})`}} />
      <svg width={300} height={300} viewBox="-150 -150 300 300"><path d="M0,-130 L105,-88 L105,10 Q98,98 0,138 Q-98,98 -105,10 L-105,-88 Z" fill={OR} stroke="#fff" strokeWidth={10} />
        <rect x={-42} y={-10} width={84} height={66} rx={12} fill="#fff" /><path d="M-26,-10 v-18 a26,26 0 0 1 52,0 v18" fill="none" stroke="#fff" strokeWidth={12} /><circle cx={0} cy={22} r={9} fill={OR} /></svg></div>
    <Words t={t} t0={34.6} text="Acompte conservé par ResyFlex" size={50} weight={800} y={350} />
    <div style={{position: 'absolute', left: 90, top: 520, width: 720, height: 10, borderRadius: 5, background: '#efe6da'}} />
    <div style={{position: 'absolute', left: 90, top: 520, width: 720 * dot, height: 10, borderRadius: 5, background: OR}} />
    {[[90, 'Réservation', 'calendar', 35.2], [810, 'Arrivée', 'house', 36.3]].map(([x, l, ic, t0], i) => <div key={i} style={{position: 'absolute', left: (x as number) - 70, top: 470, width: 140, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, transform: `scale(${pop(t, t0 as number)})`}}>
      <span style={{width: 110, height: 110, borderRadius: '50%', background: i === 1 && t > 37.0 ? C.green : '#fff', border: `5px solid ${i === 1 && t > 37.0 ? C.green : OR}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 24px rgba(0,0,0,0.12)'}}>
        {ICO[ic as string] ? <Ico n={ic as string} s={54} c={i === 1 && t > 37.0 ? '#fff' : OR} /> : <Icon name={ic as string} s={54} c={OR} w={2} />}</span>
      <span style={{fontFamily: HEAD, fontWeight: 700, fontSize: 26, color: INK}}>{l as string}</span></div>)}
    <div style={{position: 'absolute', left: 90 + 720 * dot - 32, top: 493, width: 64, height: 64, borderRadius: '50%', background: INK, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: t > 35.3 && dot < 0.98 ? 1 : 0}}><Icon name="lock" s={36} c="#fff" w={2} /></div>
    <Pill t={t} t0={36.3} x={450} y={680} size={30} icon="shield" center>jusqu'à votre arrivée</Pill>
  </>;
};
const PArrival: React.FC<{t: number}> = ({t}) => {
  const ph = eOut(prog(t, 39.2, 39.75)); const scan = ((t - 39.6) % 1.1) / 1.1;
  return <>
    <div style={{...card, left: 60, top: 120, width: 380, height: 420, overflow: 'hidden', transform: `scale(${pop(t, 37.75, 0.5)}) rotate(-3deg)`}}>
      <div style={{height: 110, background: OR, color: '#fff', fontFamily: HEAD, fontWeight: 800, fontSize: 36, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>Décembre</div>
      <div style={{textAlign: 'center', fontFamily: HEAD, fontWeight: 900, fontSize: 170, color: INK, lineHeight: 1.2}}>12</div>
      <div style={{textAlign: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: 32, color: OR}}>Jour d'arrivée</div></div>
    <div style={{position: 'absolute', left: 0, top: 0, opacity: ph, transform: `translateX(${(1 - ph) * 200}px)`}}>
      <Phone x={470} y={10} scale={0.95}><div style={{position: 'absolute', inset: 0, background: '#fff', fontFamily: SANS}}>
        <div style={{position: 'absolute', top: 70, width: SW, textAlign: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: 22, color: INK}}>Mon QR Code d'arrivée</div>
        <div style={{position: 'absolute', top: 140, left: 38, width: 280, height: 280, padding: 14, boxSizing: 'border-box', borderRadius: 20, boxShadow: '0 10px 30px rgba(0,0,0,0.12)', background: '#fff'}}><QR s={252} />
          {t > 39.6 ? <div style={{position: 'absolute', left: 0, right: 0, top: 14 + scan * 252, height: 4, background: OR, boxShadow: `0 0 16px ${OR}`}} /> : null}</div>
        <div style={{position: 'absolute', top: 450, width: SW, textAlign: 'center', fontSize: 17, color: C.grey}}>Séjour Abidjan Classique<br />12 → 15 décembre</div>
        <div style={{position: 'absolute', top: 540, left: 30, right: 30, height: 56, borderRadius: 16, background: C.greenL, color: C.green, fontFamily: HEAD, fontWeight: 700, fontSize: 19, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: t > 40.9 ? 1 : 0, transform: `scale(${pop(t, 40.9)})`}}><Check s={26} />Arrivée confirmée</div>
      </div></Phone></div>
    <Pill t={t} t0={40.2} x={60} y={600} size={30} icon="qr" bg={OR} color="#fff">Présentez votre QR Code</Pill>
  </>;
};
const PBalance: React.FC<{t: number}> = ({t}) => {
  const fill = 0.3 + 0.7 * eInOut(prog(t, 42.3, 43.3)); const ser = prog(t, 43.75, 44.2);
  return <>
    <div style={{...card, left: 80, top: 40, width: 740, height: 400, opacity: 1 - 0.5 * ser, transform: `scale(${1 - 0.08 * ser}) translateY(${-30 * ser}px)`}}>
      <div style={{position: 'absolute', left: 40, top: 36, fontFamily: HEAD, fontWeight: 800, fontSize: 40, color: INK}}>Solde du séjour</div>
      <div style={{position: 'absolute', left: 40, top: 120, width: 660, height: 56, borderRadius: 28, background: '#f3ece3', overflow: 'hidden'}}>
        <div style={{width: `${fill * 100}%`, height: '100%', background: fill > 0.99 ? C.green : OR, borderRadius: 28}} /></div>
      <div style={{position: 'absolute', left: 40, top: 190, width: 660, display: 'flex', justifyContent: 'space-between', fontFamily: SANS, fontWeight: 600, fontSize: 22, color: C.grey}}><span>Acompte 30 %</span><span>Solde 70 %</span></div>
      {t > 43.2 ? <div style={{position: 'absolute', left: 40, top: 270, display: 'flex', alignItems: 'center', gap: 16, fontFamily: HEAD, fontWeight: 800, fontSize: 38, color: C.green, transform: `scale(${pop(t, 43.2)})`, transformOrigin: '0 50%'}}><Check s={54} />Solde réglé</div> : null}
    </div>
    <Pill t={t} t0={42.9} x={100} y={480} size={32} icon="key">Bienvenue chez vous !</Pill>
    {t > 43.75 ? <>
      <Burst t={t} t0={43.8} x={450} y={600} r={260} />
      <Words t={t} t0={43.8} text="Sérénité" size={150} y={520} color={OR} />
    </> : null}
  </>;
};
const PDash: React.FC<{t: number}> = ({t}) => {
  const rev = eInOut(prog(t, 50.4, 51.9)) * 1240000;
  return <div style={{...card, left: 30, top: 20, width: 840, height: 740, background: '#fbf8f4'}}>
    <div style={{position: 'absolute', left: 32, top: 28, display: 'flex', alignItems: 'center', gap: 14, fontFamily: HEAD, fontWeight: 800, fontSize: 34, color: INK}}><Img src={staticFile('img/logo-mark.png')} style={{width: 60}} />Mon espace propriétaire</div>
    {[['r2', 'Villa Cocody', 'Réservée · 12 → 15 déc.', 48.7], ['r3', 'Appartement Plateau', 'Disponible', 49.0]].map(([img, n, s, t0], i) => { const k = eBack(prog(t, t0 as number, (t0 as number) + 0.4), 1.6);
      return <div key={i} style={{position: 'absolute', left: 30, top: 120 + i * 150, width: 780, height: 130, borderRadius: 24, background: '#fff', boxShadow: '0 8px 20px rgba(0,0,0,0.06)', display: 'flex', alignItems: 'center', gap: 22, padding: '0 18px', boxSizing: 'border-box', opacity: clamp(k * 2), transform: `translateX(${(1 - k) * 80}px)`}}>
        <Img src={staticFile(`img/${img}.jpg`)} style={{width: 140, height: 96, borderRadius: 16, objectFit: 'cover'}} />
        <div style={{flex: 1}}><div style={{fontFamily: HEAD, fontWeight: 700, fontSize: 28, color: INK}}>{n as string}</div><div style={{fontFamily: SANS, fontSize: 20, color: i === 0 ? OR : C.green, fontWeight: 600, marginTop: 4}}>{s as string}</div></div>
        <VerifiedPill s={1.3} /></div>; })}
    <div style={{position: 'absolute', left: 30, top: 440, width: 780, height: 270, borderRadius: 24, background: '#fff', boxShadow: '0 8px 20px rgba(0,0,0,0.06)', opacity: eOut(prog(t, 50.2, 50.5))}}>
      <div style={{position: 'absolute', left: 28, top: 22, fontFamily: SANS, fontWeight: 600, fontSize: 22, color: C.grey}}>Revenus du mois</div>
      <div style={{position: 'absolute', left: 28, top: 56, fontFamily: HEAD, fontWeight: 900, fontSize: 56, color: INK}}>{fcfa(rev)}</div>
      {[0.35, 0.5, 0.42, 0.66, 0.78, 1].map((h, i) => <div key={i} style={{position: 'absolute', left: 470 + i * 50, bottom: 30, width: 34, height: 200 * h * eOut(prog(t, 50.5 + i * 0.1, 51.1 + i * 0.1)), borderRadius: 8, background: i === 5 ? OR : '#fcd9b0'}} />)}
      <div style={{position: 'absolute', left: 28, top: 150, display: 'flex', alignItems: 'center', gap: 10, fontFamily: HEAD, fontWeight: 700, fontSize: 24, color: C.green, opacity: eOut(prog(t, 51.6, 51.9))}}><Ico n="chart" s={30} c={C.green} />+ 18 % ce mois-ci</div>
    </div>
  </div>;
};
const POwner: React.FC<{t: number}> = ({t}) => <>
  <Phone x={480} y={10} scale={0.95}><OwnerNotif t={t} notifAt={53.15} smsAt={54.85} confirmAt={57.35} time="10:42" /></Phone>
  <Tap t={t} t0={57.35} x={480 + 12 + 178} y={10 + 12 + 120 + 175} />
  <Pill t={t} t0={53.2} x={30} y={170} size={30} icon="bell">Nouvelle demande</Pill>
  <Pill t={t} t0={54.9} x={30} y={290} size={30} icon="sms">Aussi par SMS</Pill>
  <Pill t={t} t0={57.5} x={30} y={430} size={30} icon="clock" bg={C.green} color="#fff">Confirmé en 5 secondes</Pill>
</>;
const PScan: React.FC<{t: number}> = ({t}) => {
  const bal = eInOut(prog(t, 62.6, 63.6)) * 36000;
  return <>
    <Phone x={480} y={10} scale={0.95}><PartnerScan t={t} t0={59.0} ok={60.9} wallet={62.3} balance={1e9} time="14:05" /></Phone>
    <Pill t={t} t0={59.3} x={30} y={150} size={30} icon="qr">Scan du QR Code</Pill>
    <div style={{...card, left: 20, top: 300, width: 430, height: 250, background: `linear-gradient(130deg, #f6a24a, ${C.orD})`, color: '#fff', opacity: t > 62.3 ? 1 : 0, transform: `scale(${pop(t, 62.3, 0.45)})`, padding: 30, boxSizing: 'border-box'}}>
      <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 22, opacity: 0.9}}>Portefeuille ResyFlex</div>
      <div style={{fontFamily: HEAD, fontWeight: 900, fontSize: 54, marginTop: 14}}>+ {fcfa(bal)}</div>
      <div style={{fontFamily: HEAD, fontWeight: 700, fontSize: 26, marginTop: 10, display: 'flex', alignItems: 'center', gap: 10}}><Check s={32} bg="#fff" c={C.orD} />Acompte débloqué</div></div>
  </>;
};
const PWithdraw: React.FC<{t: number}> = ({t}) => {
  const press = t > 66.85 && t < 67.1; const done = t > 67.35; const fly = eInOut(prog(t, 66.95, 67.5));
  return <>
    <div style={{...card, left: 60, top: 60, width: 780, height: 330, background: `linear-gradient(130deg, #f6a24a, ${C.orD})`, color: '#fff', padding: 40, boxSizing: 'border-box'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, fontFamily: HEAD, fontWeight: 700, fontSize: 30}}><Img src={staticFile('img/logo-mark.png')} style={{width: 54, filter: 'brightness(0) invert(1)'}} />Portefeuille ResyFlex</div>
      <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 24, marginTop: 30, opacity: 0.9}}>Solde disponible</div>
      <div style={{fontFamily: HEAD, fontWeight: 900, fontSize: 72}}>{fcfa(done ? 0 : 36000)}</div></div>
    <div style={{position: 'absolute', left: 60, top: 430, width: 360, height: 100, borderRadius: 26, background: press ? '#0e0f13' : INK, color: '#fff', fontFamily: HEAD, fontWeight: 800, fontSize: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, transform: `scale(${pop(t, 66.1) * (press ? 0.94 : 1)})`, boxShadow: '0 16px 30px rgba(0,0,0,0.25)'}}><Ico n="arrow" s={40} />Retirer</div>
    <Tap t={t} t0={66.9} x={240} y={480} />
    {t > 66.95 && fly < 1 ? <div style={{position: 'absolute', left: 260 + fly * 400, top: 470 - Math.sin(fly * Math.PI) * 120, transform: `scale(${1 - fly * 0.4})`}}><Bubble n="money" d={70} bg={OR} c="#fff" /></div> : null}
    <div style={{position: 'absolute', left: 640, top: 410, transform: `scale(${pop(t, 66.3)})`}}><Bubble n="phone" d={150} bg="#fff" /><div style={{textAlign: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: 24, color: INK, marginTop: 8}}>Mobile Money</div></div>
    <Pill t={t} t0={67.4} x={60} y={600} size={32} icon="clock" bg={C.green} color="#fff">Retrait à tout moment</Pill>
  </>;
};
const PBadge: React.FC<{t: number}> = ({t}) => {
  const mv = eInOut(prog(t, 74.7, 75.3));
  return <>
    <div style={{position: 'absolute', left: lerp(450 - 230, 600, mv), top: lerp(40, 20, mv), transform: `scale(${pop(t, 72.5, 0.6) * lerp(1, 0.55, mv)})`, transformOrigin: '0 0'}}><Medal t={t} t0={72.55} size={460} /></div>
    {mv < 0.5 ? <Words t={t} t0={73.4} text="Badge Vérifiée" size={80} y={560} hl={['Vérifiée']} /> : null}
    {t > 74.75 ? <div style={{position: 'absolute', left: 40, top: 60, opacity: mv, transform: `translateY(${(1 - mv) * 60}px) rotate(-2deg)`}}><ListingCard w={440} verified={1} badgeGlow={0.6 + 0.4 * Math.sin(t * 4)} /></div> : null}
    <Pill t={t} t0={75.6} x={520} y={330} size={28} icon="heart">Les voyageurs sont rassurés</Pill>
    {t > 76.0 ? <div style={{position: 'absolute', left: 540, top: 450, display: 'flex', gap: 8}}>{[0, 1, 2, 3, 4].map((i) => <span key={i} style={{transform: `scale(${pop(t, 76.0 + i * 0.08, 0.3, 2.5)})`}}><Svg s={52} c={C.gold} w={1.5}><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z" fill={C.gold} /></Svg></span>)}</div> : null}
  </>;
};
const PLogo: React.FC<{t: number}> = ({t}) => <>
  <svg style={{position: 'absolute', left: 0, top: 0}} width={900} height={780}><g transform={`translate(450 330) rotate(${t * 20})`} opacity={0.3}>{Array.from({length: 18}).map((_, i) => <path key={i} d="M0,0 L-36,-560 L36,-560 Z" fill={OR} transform={`rotate(${i * 20})`} />)}</g></svg>
  <Burst t={t} t0={77.75} x={450} y={330} r={300} n={18} />
  <div style={{position: 'absolute', left: 120, top: 130, transform: `scale(${pop(t, 77.7, 0.55, 2)})`}}><Logo w={660} /></div>
</>;
// l'adresse se tape dans une barre de navigateur au moment où la voix la dit (temps du mot « resy-flex » dans les sous-titres)
const URL_T = (() => { const c = (CAPS as {w: string; s: number}[]).find((x) => /resy-?flex/i.test(x.w) && x.s > 80); return c ? toOld(c.s) : 83.0; })();
const PUrl: React.FC<{t: number}> = ({t}) => {
  const url = 'resy-flex.com'; const n = Math.floor(clamp((t - URL_T + 0.05) / 0.6) * url.length); const typed = url.slice(0, n);
  const go = URL_T + 0.62, tap = URL_T + 0.8; const flash = Math.max(0, 1 - Math.abs(t - tap - 0.1) * 4);
  return <>
    <Words t={t} t0={82.15} text="Rendez-vous sur" size={64} weight={800} color={INK} y={150} />
    <div style={{...card, left: 40, top: 270, width: 820, height: 360, overflow: 'hidden', transform: `scale(${pop(t, 82.3, 0.5, 1.6)})`}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 74, background: '#f3ece3', display: 'flex', alignItems: 'center', gap: 12, padding: '0 28px'}}>
        {['#ff5f57', '#febc2e', '#28c840'].map((c) => <span key={c} style={{width: 20, height: 20, borderRadius: 10, background: c}} />)}
        <span style={{marginLeft: 24, height: 50, padding: '0 26px', borderRadius: '16px 16px 0 0', background: '#fff', marginTop: 24, display: 'flex', alignItems: 'center', gap: 10, fontFamily: SANS, fontWeight: 600, fontSize: 20, color: INK}}>
          <Img src={staticFile('img/logo-mark.png')} style={{width: 26}} />ResyFlex</span></div>
      <div style={{position: 'absolute', left: 30, right: 30, top: 118, height: 132, borderRadius: 66, background: '#faf6f1', boxShadow: `0 0 0 ${t > URL_T - 0.1 ? 5 : 2}px ${t > URL_T - 0.1 ? OR : '#e8dfd3'}, 0 0 ${40 * flash}px rgba(242,140,27,${0.6 * flash})`,
        display: 'flex', alignItems: 'center', gap: 18, padding: '0 30px', boxSizing: 'border-box'}}>
        <Icon name="lock" s={50} c={C.green} w={2.2} />
        <span style={{fontFamily: HEAD, fontWeight: 900, fontSize: 60, color: INK, whiteSpace: 'nowrap', letterSpacing: -1}}>{typed.split('.')[0]}<span style={{color: OR}}>{typed.includes('.') ? typed.slice(typed.indexOf('.')) : ''}</span></span>
        <span style={{width: 5, height: 64, borderRadius: 3, background: OR, opacity: n < url.length || Math.sin(t * 12) > 0 ? 1 : 0, marginLeft: -10}} />
        <span style={{marginLeft: 'auto', width: 96, height: 96, borderRadius: '50%', background: OR, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(t, go, 0.35, 2.2) * (t > tap - 0.05 && t < tap + 0.12 ? 0.86 : 1)})`, boxShadow: '0 12px 26px rgba(242,140,27,0.45)'}}><Ico n="arrow" s={54} c="#fff" w={2.6} /></span>
      </div>
      <div style={{position: 'absolute', left: 30, right: 30, top: 282, display: 'flex', justifyContent: 'center', gap: 14}}>
        {['Réservez', 'Publiez', 'Encaissez'].map((w, i) => <span key={w} style={{padding: '10px 26px', borderRadius: 40, background: '#fff1e0', color: C.orD, fontFamily: HEAD, fontWeight: 700, fontSize: 28, transform: `scale(${pop(t, tap + 0.1 + i * 0.1, 0.35, 2)})`}}>{w}</span>)}
      </div>
    </div>
    <Tap t={t} t0={tap} x={40 + 30 + 760 - 30 - 48} y={270 + 118 + 66} />
  </>;
};
const PEnd: React.FC<{t: number}> = ({t}) => <>
  <div style={{position: 'absolute', left: 170, top: 30, transform: `scale(${pop(t, 84.55, 0.5, 1.8)})`}}><Logo w={560} /></div>
  <div style={{position: 'absolute', left: 450, top: 420, transform: `translate(-50%, 0) scale(${pop(t, 84.85, 0.45, 2)})`, padding: '18px 44px', borderRadius: 60, background: OR, color: '#fff', fontFamily: HEAD, fontWeight: 900, fontSize: 60, whiteSpace: 'nowrap', boxShadow: '0 20px 40px rgba(242,140,27,0.4)'}}>resy-flex.com</div>
  <Words t={t} t0={85.2} text="Liberté · Confort · Sérénité" size={46} weight={800} y={560} hl={['Confort']} />
  <div style={{position: 'absolute', left: 0, top: 650, width: 900, textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 28, color: C.grey, opacity: eOut(prog(t, 85.7, 86.1))}}>Réservez ou publiez votre résidence en Côte d'Ivoire</div>
</>;

// ------------------------------------------------------------------ valeurs (plan central, bras ouverts)
const Values: React.FC<{t: number; L: Lay}> = ({t, L}) => {
  if (t < 79.0 || t > 82.3) return null; const o = 1 - eIn(prog(t, 81.95, 82.25));
  const items: [string, string, number][] = [['Liberté', 'sparkle', 79.15], ['Confort', 'sofa', 80.2], ['Sérénité', 'shield', 80.95]];
  const pos = L.land ? [[400, 400], [1520, 560], [400, 720]] : [[540, 290], [540, 505], [540, 720]];   // 16:9 : de part et d'autre de l'avatar, sans cacher son polo
  return <div style={{position: 'absolute', inset: 0, opacity: o}}>{items.map(([w, ic, t0], i) => { const k = pop(t, t0, 0.45, 2.2);
    return <div key={w} style={{position: 'absolute', left: pos[i][0], top: pos[i][1], transform: `translate(-50%, -50%) scale(${k}) rotate(${(1 - k) * (i - 1) * 12}deg)`, opacity: clamp(k * 2), display: 'flex', alignItems: 'center', gap: 18, padding: L.land ? '24px 48px' : '30px 62px', borderRadius: 90,
      background: i === 1 ? OR : '#fff', color: i === 1 ? '#fff' : INK, fontFamily: HEAD, fontWeight: 900, fontSize: L.land ? 76 : 96, boxShadow: '0 20px 44px rgba(120,60,10,0.25)'}}>
      <Icon name={ic} s={L.land ? 66 : 84} c={i === 1 ? '#fff' : OR} w={2.2} />{w}</div>; })}
    {items.map(([, , t0], i) => <Burst key={i} t={t} t0={t0} x={pos[i][0]} y={pos[i][1]} r={L.land ? 200 : 240} />)}
  </div>;
};

// ------------------------------------------------------------------ plans larges : course vers les propriétaires, marche vers la résidence
// changement de partie : un volet orange balaie tout l'écran, titre géant, puis le volet s'ouvre sur la suite
const WIPE_V = [11.86, 12.12, 12.32, 12.64];          // voyageurs : entrée, écran couvert, sortie, fin
const WIPE = [45.3, 45.62, 46.28, 46.62];             // propriétaires
const ChapterWipe: React.FC<{t: number; L: Lay; W4: number[]; word: string; icon: string}> = ({t, L, W4: WIPE, word, icon}) => {
  if (t < WIPE[0] || t > WIPE[3]) return null;
  const {W, H} = L; const sk = H * 0.32;
  const u = WIPE[0] + (t - WIPE[0]) * 1.32 / (WIPE[3] - WIPE[0]);   // horloge du titre : même rythme quelle que soit la durée du volet                // inclinaison du volet
  const front = lerp(-sk, W + 4, eInOut(prog(t, WIPE[0], WIPE[1]))), back = lerp(-sk - 4, W + 4, eInOut(prog(t, WIPE[2], WIPE[3])));
  const poly = (b: number, f: number) => `polygon(${b}px ${H}px, ${b + sk}px 0px, ${f + sk}px 0px, ${f}px ${H}px)`;
  const par = (1 - eOut(prog(t, WIPE[0], WIPE[1] + 0.25))) * 260 - eIn(prog(t, WIPE[2], WIPE[3])) * 260;
  const fs = L.land ? 168 : 104;
  return <>
    <AbsoluteFill style={{background: INK, clipPath: poly(back - 70, Math.min(W + 4, front + 70))}} />
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 48%, #ffa64d 0%, ${OR} 45%, ${C.orD} 100%)`, clipPath: poly(back, front), overflow: 'hidden'}}>
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(255,255,255,0.16) 2.5px, transparent 3px)', backgroundSize: '38px 38px', backgroundPosition: `${t * 40}px 0px`}} />
      <div style={{position: 'absolute', left: 0, width: W, top: L.land ? 250 : 640, transform: `translateX(${par}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{width: L.land ? 190 : 210, height: L.land ? 190 : 210, borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 24px 60px rgba(90,40,0,0.35)',
          transform: `scale(${pop(u, WIPE[0] + 0.22, 0.45, 2.2)}) rotate(${(1 - eOut(prog(u, WIPE[0] + 0.22, WIPE[0] + 0.6))) * -25}deg)`}}><Ico n={icon} s={L.land ? 104 : 116} c={OR} w={1.9} /></div>
        <div style={{marginTop: L.land ? 34 : 44, fontFamily: HEAD, fontWeight: 600, fontSize: L.land ? 44 : 46, color: 'rgba(255,255,255,0.9)', letterSpacing: 6, opacity: eOut(prog(u, WIPE[0] + 0.3, WIPE[0] + 0.55))}}>ESPACE</div>
        <div style={{fontFamily: HEAD, fontWeight: 900, fontSize: fs, lineHeight: 1, color: '#fff', whiteSpace: 'nowrap', letterSpacing: 1, textShadow: '0 10px 30px rgba(90,40,0,0.3)'}}>
          {word.split('').map((ch, i) => { const k = eBack(prog(u, WIPE[0] + 0.28 + i * 0.022, WIPE[0] + 0.6 + i * 0.022), 1.8);
            return <span key={i} style={{display: 'inline-block', opacity: clamp(k * 2), transform: `translateY(${(1 - k) * fs * 0.6}px)`}}>{ch}</span>; })}</div>
        <div style={{marginTop: 26, width: (L.land ? 520 : 420) * eOut(prog(u, WIPE[0] + 0.45, WIPE[0] + 0.85)), height: 12, borderRadius: 6, background: '#fff'}} />
      </div>
    </AbsoluteFill>
  </>;
};
const WalkScene: React.FC<{t: number; L: Lay}> = ({t, L}) => {
  if (t < WALK[0] - 0.05 || t > WALK[1] + 0.3) return null;
  const fi = eOut(prog(t, WALK[0], WALK[0] + 0.3)), fo = eIn(prog(t, WALK[1] - 0.05, WALK[1] + 0.25));
  const k = prog(t, WALK[0], WALK[1]);
  const items = ['Salon', 'Chambres', 'Cuisine', 'Salle d’eau', 'Équipements', 'Sécurité'];
  const icons = ['sofa', 'bed', 'pot', 'shower', 'plug', 'lock'];
  const has = !!clipInfo(11);
  // 9:16 : le plan filmé dans le salon en plein écran ; 16:9 : le salon flouté en fond, le plan dans une carte verticale à gauche
  const video = has ? <PlainClip n={11} fps={FPS} style={{transform: `scale(${1.02 + 0.03 * k})`}} /> : <Img src={staticFile('img/r1.jpg')} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover'}} />;
  const cardY = (1 - eOut(prog(t, WALK[0] + 0.1, WALK[0] + 0.6))) * 60;
  return <div style={{position: 'absolute', inset: 0, opacity: fi * (1 - fo)}}>
    {L.land ? <>
      <Img src={staticFile('img/r1.jpg')} style={{position: 'absolute', inset: -40, width: L.W + 80, height: L.H + 80, objectFit: 'cover', filter: 'blur(18px) brightness(0.62) saturate(1.1)', transform: `scale(${1.05 + 0.04 * k})`}} />
      <div style={{position: 'absolute', left: 300, top: 50, width: 551, height: 980, borderRadius: 36, overflow: 'hidden', boxShadow: '0 40px 90px rgba(0,0,0,0.45)', border: '6px solid rgba(255,255,255,0.9)', transform: `scale(${0.94 + 0.06 * fi})`}}>{video}</div>
    </> : <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>{video}
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(20,10,0,0.35) 0%, rgba(0,0,0,0) 28%, rgba(0,0,0,0) 70%, rgba(20,10,0,0.35) 100%)'}} /></div>}
    <div style={{position: 'absolute', left: L.land ? 1010 : 60, top: L.land ? 220 : 60, width: L.land ? 700 : 960, padding: L.land ? '34px 40px' : '26px 32px', borderRadius: 34, background: 'rgba(255,255,255,0.95)', boxShadow: '0 30px 60px rgba(0,0,0,0.25)', transform: `translateY(${cardY}px)`, opacity: clamp(1 - cardY / 60 + 0.2), boxSizing: 'border-box'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, fontFamily: HEAD, fontWeight: 800, fontSize: L.land ? 40 : 34, color: INK}}><Bubble n="pin" d={L.land ? 64 : 54} bg={OR} c="#fff" />Vérification sur place</div>
      <div style={{display: 'grid', gridTemplateColumns: L.land ? '1fr 1fr' : '1fr 1fr 1fr', gap: L.land ? 18 : 10, marginTop: L.land ? 26 : 16}}>
        {items.map((it, i) => { const t0 = CHECK0 + 0.6 + i * 0.38; const on = t > t0; return <div key={it} style={{display: 'flex', alignItems: 'center', gap: 10, fontFamily: HEAD, fontWeight: 700, fontSize: L.land ? 30 : 24, color: on ? INK : '#b9b2a9'}}>
          <Icon name={icons[i]} s={L.land ? 38 : 30} c={on ? OR : '#c9c3bb'} w={2} /><span style={{flex: 1, whiteSpace: 'nowrap'}}>{it}</span>{on ? <span style={{transform: `scale(${pop(t, t0, 0.3, 2.5)})`}}><Check s={L.land ? 38 : 30} /></span> : <span style={{width: L.land ? 38 : 30, height: L.land ? 38 : 30, borderRadius: 19, border: '3px solid #ddd6cc', boxSizing: 'border-box'}} />}</div>; })}
      </div></div>
  </div>;
};

// ------------------------------------------------------------------ décor du studio
const Studio: React.FC<{t: number; L: Lay}> = ({t, L}) => {
  const hx = L.land ? (t < 45.5 ? 470 : t < 46.4 ? lerp(470, 1450, eInOut(prog(t, 45.5, 46.4))) : t < 72.2 ? 1450 : t < 79.0 ? 470 : t < 82.05 ? 960 : 470) : 540;
  const hy = L.land ? 520 : 1450;
  return <AbsoluteFill style={{background: 'linear-gradient(160deg, #fffaf4 0%, #fff0e0 55%, #ffe3c6 100%)'}}>
    <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(242,140,27,0.16) 2px, transparent 2.6px)', backgroundSize: '34px 34px', backgroundPosition: `${t * 6}px ${t * 3}px`, opacity: 0.8}} />
    <div style={{position: 'absolute', left: hx - 520, top: hy - 520, width: 1040, height: 1040, borderRadius: '50%', background: 'radial-gradient(circle, rgba(242,140,27,0.42) 0%, rgba(242,140,27,0.16) 45%, rgba(242,140,27,0) 70%)', transform: `scale(${1 + 0.03 * Math.sin(t * 1.3)})`}} />
    <div style={{position: 'absolute', left: hx - 330, top: hy - 330, width: 660, height: 660, borderRadius: '50%', border: '3px solid rgba(242,140,27,0.22)', transform: `scale(${1 + 0.04 * Math.sin(t * 0.9)})`}} />
    {Array.from({length: 9}).map((_, i) => { const x = ((i * 397 + t * (14 + i * 3)) % (L.W + 200)) - 100, y = (i * 233) % L.H + Math.sin(t * 0.7 + i) * 30, r = 18 + (i % 4) * 14;
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: r, height: r, borderRadius: '50%', background: i % 3 ? 'rgba(242,140,27,0.18)' : 'rgba(255,255,255,0.8)'}} />; })}
    <Img src={staticFile('img/logo-mark.png')} style={{position: 'absolute', right: L.land ? -120 : -160, bottom: L.land ? -90 : 520, width: L.land ? 520 : 560, opacity: 0.06, transform: `rotate(${-12 + Math.sin(t * 0.3) * 3}deg)`}} />
  </AbsoluteFill>;
};
const Chapter: React.FC<{t: number; L: Lay}> = ({t, L}) => {
  const cur = t >= 12.2 && t < 45.45 ? ['Voyageurs', 'suitcase'] : t >= 46.3 && t < 68.85 ? ['Propriétaires', 'house'] : t >= 72.2 && t < 77.5 ? ['Vérification', 'shield'] : null;
  if (!cur) return null; const side = sideAt(t);
  const x = L.land ? (side === 'R' ? 1880 : 40) : 540;
  return <div style={{position: 'absolute', left: x, top: L.land ? 30 : 48, transform: `translateX(${L.land ? (side === 'R' ? '-100%' : '0') : '-50%'})`, display: 'flex', alignItems: 'center', gap: 12, padding: '10px 24px 10px 12px', borderRadius: 40, background: INK, color: '#fff', fontFamily: HEAD, fontWeight: 700, fontSize: L.land ? 24 : 30, boxShadow: '0 10px 24px rgba(0,0,0,0.18)'}}>
    <span style={{width: 40, height: 40, borderRadius: 20, background: OR, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{ICO[cur[1]] ? <Ico n={cur[1]} s={24} /> : <Icon name={cur[1]} s={24} c="#fff" w={2.2} />}</span>{cur[0]}</div>;
};

// ------------------------------------------------------------------ sous-titres (mot courant surligné)
type Cap = {w: string; s: number; e: number; k: number};
const CW = (CAPS as Cap[]).map((c) => ({...c, w: c.w === 'resy-flex' ? 'resy-flex.com' : c.w === 'point' || c.w === 'com.' ? '' : c.w.replace(/([!?])$/, '\u00A0$1')})).filter((c) => c.w);
const CHUNKS: Cap[][] = (() => { const out: Cap[][] = []; let cur: Cap[] = []; let len = 0; let k = -1;
  for (const c of CW) { if (c.k !== k || cur.length >= 6 || len + c.w.length > 34) { if (cur.length) out.push(cur); cur = []; len = 0; k = c.k; } cur.push(c); len += c.w.length + 1; }
  if (cur.length) out.push(cur); return out; })();
const Captions: React.FC<{t: number; L: Lay}> = ({t, L}) => {
  if ([WIPE_V, WIPE].some((w) => t > toNew(w[0] + 0.12) && t < toNew(w[2]) + 0.1)) return null;   // pas de sous-titre sur les volets orange
  let ci = -1; for (let i = 0; i < CHUNKS.length; i++) if (CHUNKS[i][0].s <= t + 0.04) ci = i;
  if (ci < 0) return null; const ch = CHUNKS[ci]; const end = ch[ch.length - 1].e;
  const next = CHUNKS[ci + 1]; if (t > end + 0.45 && (!next || next[0].s > t)) return null;
  const k = eOut(prog(t, ch[0].s - 0.04, ch[0].s + 0.12));
  const y = L.land ? 968 : 858; const fs = L.land ? 38 : 44;
  return <div style={{position: 'absolute', left: 0, width: L.W, top: y, display: 'flex', justifyContent: 'center', opacity: k, transform: `translateY(${(1 - k) * 10}px)`}}>
    <div style={{maxWidth: L.land ? 1300 : 1000, padding: L.land ? '12px 28px' : '14px 30px', borderRadius: 22, background: 'rgba(22,24,31,0.86)', fontFamily: HEAD, fontWeight: 800, fontSize: fs, lineHeight: 1.2, textAlign: 'center', color: '#fff'}}>
      {ch.map((c, i) => { const on = t >= c.s - 0.02 && (t < c.e + 0.05 || i === ch.length - 1); const past = t >= c.e;
        return <span key={i} style={{color: on && !past ? OR : past ? '#fff' : 'rgba(255,255,255,0.55)', display: 'inline-block', margin: '0 0.2em'}}>{c.w}</span>; })}
    </div></div>;
};

// ------------------------------------------------------------------ ouverture
const Intro: React.FC<{t: number; L: Lay}> = ({t, L}) => {
  if (t > 1.25) return null; const r = eInOut(prog(t, 0.8, 1.2)) * Math.hypot(L.W, L.H);
  return <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, #ffb35c, ${OR} 55%, ${C.orD})`, WebkitMaskImage: `radial-gradient(circle at 50% 50%, transparent ${r}px, #000 ${r + 2}px)`, maskImage: `radial-gradient(circle at 50% 50%, transparent ${r}px, #000 ${r + 2}px)`}}>
    <div style={{position: 'absolute', left: L.W / 2 - 160, top: L.H / 2 - 150, transform: `scale(${pop(t, 0.05, 0.5, 2.2)}) rotate(${(1 - eOut(prog(t, 0.05, 0.5))) * -60}deg)`}}><Img src={staticFile('img/logo-mark.png')} style={{width: 320, filter: 'brightness(0) invert(1)'}} /></div>
  </AbsoluteFill>;
};

// ------------------------------------------------------------------ film
const Body: React.FC<{L: Lay}> = ({L}) => {
  useFonts(); const T = useT(); const t = toOld(T);   // t : temps des animations ; T : temps réel (voix, plans, sous-titres)
  return <AbsoluteFill style={{overflow: 'hidden', background: '#fff'}}>
    <Audio src={staticFile('audio/mix.wav')} />
    <Studio t={t} L={L} />
    <Chapter t={t} L={L} />
    {/* contenus (derrière le présentateur en 9:16, à côté en 16:9) */}
    <Panel t={t} a={0.9} b={2.35} L={L}><PHello t={t} /></Panel>
    <Panel t={t} a={2.35} b={5.5} L={L}><PId t={t} /></Panel>
    <Panel t={t} a={5.5} b={7.75} L={L}><PBrand t={t} /></Panel>
    <Panel t={t} a={7.75} b={10.55} L={L}><PApp t={t} /></Panel>
    <Panel t={t} a={10.55} b={11.95} L={L}><PCI t={t} /></Panel>
    <Panel t={t} a={12.3} b={14.4} L={L}><PChapter t={t} t0={12.4} icon="suitcase" word="voyageur ?" L={L} /></Panel>
    <Panel t={t} a={14.4} b={17.75} L={L}><PListing t={t} /></Panel>
    <Panel t={t} a={17.75} b={19.4} L={L}><PPhotos t={t} /></Panel>
    <Panel t={t} a={19.4} b={21.1} L={L}><PInfos t={t} /></Panel>
    <Panel t={t} a={21.1} b={24.65} L={L}><PDates t={t} /></Panel>
    <Panel t={t} a={24.65} b={28.45} L={L}><PReply t={t} /></Panel>
    <Panel t={t} a={28.45} b={34.2} L={L}><PDeposit t={t} /></Panel>
    <Panel t={t} a={34.2} b={37.6} L={L}><PSecure t={t} /></Panel>
    <Panel t={t} a={37.6} b={41.8} L={L}><PArrival t={t} /></Panel>
    <Panel t={t} a={41.8} b={45.4} L={L}><PBalance t={t} /></Panel>
    <Panel t={t} a={46.35} b={48.3} L={L} side="R"><PChapter t={t} t0={46.45} icon="house" word="propriétaire ?" L={L} /></Panel>
    <Panel t={t} a={48.3} b={52.5} L={L}><PDash t={t} /></Panel>
    <Panel t={t} a={52.5} b={58.75} L={L}><POwner t={t} /></Panel>
    <Panel t={t} a={58.75} b={65.8} L={L}><PScan t={t} /></Panel>
    <Panel t={t} a={65.8} b={68.75} L={L}><PWithdraw t={t} /></Panel>
    <Panel t={t} a={72.2} b={77.5} L={L} side="L"><PBadge t={t} /></Panel>
    <Panel t={t} a={77.5} b={78.95} L={L} side="L"><PLogo t={t} /></Panel>
    <Panel t={t} a={82.05} b={84.4} L={L} side="L"><PUrl t={t} /></Panel>
    <Panel t={t} a={84.4} b={DUR + 1} L={L} side="L"><PEnd t={t} /></Panel>
    <ClipPresenter t={T} fps={FPS} frameAt={(x) => frameAt(L)(toOld(x))} cuts={CUTS.map(toNew)} hide={[[toNew(WIPE_V[1]), toNew(WIPE_V[2])], [toNew(WIPE[1]), toNew(46.3)], [toNew(WALK[0]), toNew(WALK[1])]]} preroll={0.6} end={DUR + 1} nudge={L.land ? {} : {4: -60, 12: -110}} />
    <Values t={t} L={L} />
    <ChapterWipe t={t} L={L} W4={WIPE_V} word="VOYAGEURS" icon="suitcase" />
    <ChapterWipe t={t} L={L} W4={WIPE} word="PROPRIÉTAIRES" icon="house" />
    <WalkScene t={t} L={L} />
    <Captions t={T} L={L} />
    <Intro t={t} L={L} />
    <AbsoluteFill style={{background: '#000', opacity: eIn(prog(T, DUR - 0.5, DUR))}} />
  </AbsoluteFill>;
};
export const FilmPortrait: React.FC = () => <Body L={PT} />;
export const FilmLandscape: React.FC = () => <Body L={LS} />;
