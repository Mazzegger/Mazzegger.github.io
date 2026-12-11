// Outils communs du montage « Comment ResyFlex vérifie ses annonces » (v12).
import React from 'react';
import {Easing, useCurrentFrame, useVideoConfig} from 'remotion';

export const FPS = 30, DUR = 40.0, W = 1080, H = 1920, SRC_H = 1920;
export const useT = () => useCurrentFrame() / FPS;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const eOut = (k: number) => Easing.out(Easing.cubic)(clamp(k));
export const eOut5 = (k: number) => Easing.bezier(0.16, 1, 0.3, 1)(clamp(k));
export const eIn = (k: number) => Easing.in(Easing.cubic)(clamp(k));
export const eInOut = (k: number) => Easing.inOut(Easing.cubic)(clamp(k));
// ressort amorti fermé (fonction pure du temps) : 0 → 1 avec un léger dépassement
export const spr = (t: number, t0: number, f = 2.2, z = 0.62) => {
  const x = t - t0; if (x <= 0) return 0;
  const w = 2 * Math.PI * f, wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * x) * (Math.cos(wd * x) + (z * w / wd) * Math.sin(wd * x));
};
// zoom à vitesse constante (espace logarithmique)
export const logZ = (a: number, b: number, p: number) => a * Math.pow(b / a, clamp(p));

export const C = {or: '#F5901E', orD: '#D9760A', ink: '#16181D', cream: '#FBF6EF', white: '#FFFFFF', grey: '#6B7280'};
export const HEAD = 'Poppins, sans-serif', UI = 'Inter, sans-serif';

// ------------------------------------------------------------------ montage (temps du film = temps de la source pour la voix)
// A = face caméra (synchro labiale, vitesse 1) ; B = plans de coupe (rejoués plus lentement, sans les transitions CapCut)
export type Shot = {a: number; b: number; src: number; rate?: number; kind: 'A' | 'M' | 'B' | 'T'; z?: [number, number]};
export const SHOTS: Shot[] = [
  {a: 0, b: 4.033, src: 0, kind: 'A', z: [1.05, 1.08]},
  {a: 4.033, b: 10.633, src: 4.033, kind: 'M', z: [1.2, 1.27]},
  {a: 10.633, b: 13.867, src: 10.95, rate: (13.43 - 10.95) / (13.867 - 10.633), kind: 'B', z: [1.09, 1.16]},
  {a: 13.867, b: 16.333, src: 13.867, kind: 'A', z: [1.05, 1.09]},
  {a: 16.333, b: 19.767, src: 16.70, rate: (19.75 - 16.70) / (19.767 - 16.333), kind: 'B', z: [1.09, 1.15]},
  {a: 19.767, b: 21.5, src: 19.767, kind: 'M', z: [1.2, 1.24]},
  {a: 21.5, b: 23.667, src: 21.5, kind: 'B', z: [1.09, 1.13]},
  {a: 23.667, b: 24.3, src: 23.667, kind: 'B', z: [1.12, 1.14]},
  {a: 24.3, b: 25.267, src: 24.3, kind: 'A', z: [1.05, 1.07]},
  {a: 28.833, b: 29.96, src: 28.833, kind: 'A', z: [1.06, 1.09]},
  {a: 32.2, b: 35.45, src: 32.2, kind: 'T', z: [1.12, 1.34]},
];
export const FACE = {x: 540, y: 940};

// ------------------------------------------------------------------ mise en page par format (même film, même minutage)
export type Lay = {
  H: number; vidY: {face: number; broll: number}; mTy: number;
  cap: number; chipY: [number, number]; ckTop: number; ckScale: number; ckReplacesChip: boolean;
  phone: {PW: number; Y0: number; TY: number; liftY: number; lab: number};
  tag: number; out: {logo: number; badges: number; url: number};
};
export const LAYOUTS: Record<'9x16' | '4x5', Lay> = {
  '9x16': {H: 1920, vidY: {face: 0, broll: 0}, mTy: -90, cap: 1268, chipY: [300, 412], ckTop: 428, ckScale: 1, ckReplacesChip: false,
    phone: {PW: 520, Y0: 170, TY: 700, liftY: 560, lab: 668}, tag: 1150, out: {logo: 640, badges: 920, url: 1090}},
  // 4:5 (1080 × 1350) : visage remonté au tiers haut, pastilles au-dessus de la casquette, la liste prend la place de la pastille 2
  '4x5': {H: 1350, vidY: {face: -340, broll: -285}, mTy: 0, cap: 1095, chipY: [48, 156], ckTop: 48, ckScale: 0.82, ckReplacesChip: true,
    phone: {PW: 470, Y0: 46, TY: 520, liftY: 410, lab: 518}, tag: 1000, out: {logo: 380, badges: 660, url: 830}},
};
export const useLay = () => LAYOUTS[useVideoConfig().height === 1350 ? '4x5' : '9x16'];

// ------------------------------------------------------------------ temps forts (mots de la voix, transcription Whisper)
export const T = {
  conform: 1.52,
  chip1: 8.47, chip2: 8.64, ch1: 9.58, ch2: 15.06,
  ck: [[21.30, 21.95], [22.30, 23.55], [23.72, 24.38]] as [number, number][], ckOut: 25.05,
  p1: [25.25, 28.833, 27.24] as [number, number, number],
  p2: [29.96, 32.2, 31.1] as [number, number, number],
  tag: 32.0, tagIn: 32.2, voyez: 33.64, trouvez: 34.66,
  out: 35.0, logo: 35.3, land: 36.4, b1: 36.7, b2: 36.88, url: 37.2,
};

// ------------------------------------------------------------------ badges du site (composant VerificationBadge de resy-flex.com)
// PRE_VERIFIED : bg-yellow-400 text-yellow-950, point bg-yellow-500 ; VERIFIED : bg-green-600 text-white, point bg-green-300
// pilule : inline-flex, gap 4 px, text-xs (12/16 px), font-semibold, px 10 py 4, shadow-sm ; bouclier Feather 14 px
export const BADGES = {
  pre: {label: 'Pré-vérifiée', bg: '#FACC15', fg: '#422006', dot: '#EAB308', long: 'Vérification effectuée en ligne'},
  ver: {label: 'Vérifiée', bg: '#16A34A', fg: '#FFFFFF', dot: '#86EFAC', long: 'Contrôle complet effectué sur place'},
};
export const Badge: React.FC<{kind: 'pre' | 'ver'; k?: number; style?: React.CSSProperties}> = ({kind, k = 1, style}) => {
  const b = BADGES[kind];
  return (
    <span style={{display: 'inline-flex', alignItems: 'center', gap: 4 * k, borderRadius: 9999, fontFamily: UI, fontWeight: 600, fontSize: 12 * k,
      lineHeight: `${16 * k}px`, padding: `${4 * k}px ${10 * k}px`, background: b.bg, color: b.fg, whiteSpace: 'nowrap',
      boxShadow: `0 ${k}px ${2 * k}px rgba(0,0,0,0.05)`, ...style}}>
      <span style={{width: 6 * k, height: 6 * k, borderRadius: 9999, background: b.dot, flexShrink: 0}} />
      <svg width={14 * k} height={14 * k} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
      {b.label}
    </span>
  );
};

// trait de surligneur dessiné à la main, sous un mot (prend la largeur du mot)
export const Underline: React.FC<{p: number; color?: string; th?: number; y?: number}> = ({p, color = C.or, th = 9, y = -12}) => (
  <svg viewBox="0 0 100 20" preserveAspectRatio="none" style={{position: 'absolute', left: '-3%', width: '106%', bottom: y, height: th * 2.2, overflow: 'visible'}}>
    <path d="M 2 12 C 30 6, 62 17, 98 9" fill="none" stroke={color} strokeWidth={th} strokeLinecap="round" vectorEffect="non-scaling-stroke"
      pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - clamp(p)} />
  </svg>
);

// coche qui se dessine
export const Check: React.FC<{s: number; p: number; fill: number}> = ({s, p, fill}) => (
  <svg width={s} height={s} viewBox="0 0 56 56">
    <circle cx="28" cy="28" r="25" fill={`rgba(245,144,30,${fill})`} stroke={C.or} strokeWidth="3.5" />
    <path d="M17 29 L25 37 L40 20" fill="none" stroke={fill > 0.5 ? '#fff' : C.or} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"
      strokeDasharray="36" strokeDashoffset={36 * (1 - clamp(p))} />
  </svg>
);
