// Outils communs, mises en page (9:16 et 16:9) et temps forts du film « Le parcours de vérification ResyFlex ».
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';

export const FPS = 30, DUR = 77.0;
export const useT = () => useCurrentFrame() / FPS;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const eOut = (k: number) => Easing.out(Easing.cubic)(clamp(k));
export const eIn = (k: number) => Easing.in(Easing.cubic)(clamp(k));
export const eInOut = (k: number) => Easing.inOut(Easing.cubic)(clamp(k));
export const eBack = (k: number, s = 1.7) => Easing.out(Easing.back(s))(clamp(k));
export const pop = (t: number, t0: number, d = 0.35, s = 1.8) => eBack(prog(t, t0, t0 + d), s);
export const win = (t: number, a: number, b: number, fi = 0.25, fo = 0.25) => Math.min(eOut(prog(t, a, a + fi)), 1 - eIn(prog(t, b - fo, b)));
export const C = {or: '#f28c1b', orD: '#d26f06', green: '#16a34a', greenL: '#dcfce7', gold: '#e9b949', goldD: '#b8860b', ink: '#1b1e27', grey: '#6b7280', line: '#ece6de', cream: '#fff8f0'};
export const HEAD = 'Poppins, sans-serif', SANS = 'Inter, sans-serif', SERIF = '"Cormorant Garamond", serif';

// ------------------------------------------------------------------ mesures de la musique (121 BPM)
export const BEAT = 0.49587, BAR = 1.9835, B = (k: number) => 0.25 + BAR * k;
// ------------------------------------------------------------------ temps forts
export const V0 = 56.0;  // départ de la voix off
const ITEM0 = B(12) + 0.5, ISTEP = 3 * BEAT;
export const T = {
  title: 0.6, s1: B(3), notVerified: B(3) + 1.2, think: B(4) + 0.4, tap: B(6) - 0.2, drop: B(6), sent: B(6) + 0.3,
  s2: B(8), arrive: B(8) + 0.3, greet: B(9), welcome: B(9) + 0.7, app: B(10), list: B(10) + 0.9,
  s3: B(12), item0: ITEM0, istep: ISTEP, full: ITEM0 + 12 * ISTEP + 0.4,
  s4: B(23), validate: B(23), sweep: B(23) + 0.5, medal: B(24), seat: B(25) - 0.5, certified: B(25), proud: B(26), later: B(27), s5: B(28),
  attract: B(29), openCard: B(29) + 0.9, badgeTap: V0 + 4.9, askTap: V0 + 8.6, notif: B(33), smile: B(33) + 0.6,
  s6: B(34), w1: V0 + 11.70, w2: V0 + 12.96, w3: V0 + 14.38, finale: V0 + 15.3, cta: V0 + 15.78, url: V0 + 17.4, end: DUR,
};
export const ITEMS: [string, string][] = [
  ['Salon', 'sofa'], ['Chambre(s)', 'bed'], ['Cuisine', 'pot'], ['Salle d’eau', 'shower'], ['Climatisation', 'snow'], ['Wi-Fi', 'wifi'], ['Télévision', 'tv'],
  ['Chauffe-eau', 'heater'], ['Literie', 'pillow'], ['Équipements', 'plug'], ['Sécurité', 'lock'], ['Propreté générale', 'sparkle'], ['Conformité photos / réalité', 'compare'],
];
export const itemAt = (i: number) => T.item0 + i * T.istep;

// ------------------------------------------------------------------ mises en page
export type Lay = {land: boolean; W: number; H: number; A: {x: number; y: number; w: number; h: number}; B: {x: number; y: number; w: number; h: number}; person: number; dev: number; stepY: number; capY: number; capW: number; capF: number};
export const PORTRAIT: Lay = {land: false, W: 1080, H: 1920, A: {x: 0, y: 200, w: 1080, h: 560}, B: {x: 0, y: 770, w: 1080, h: 940}, person: 440, dev: 1.12, stepY: 78, capY: 1722, capW: 1000, capF: 40};
export const LANDSCAPE: Lay = {land: true, W: 1920, H: 1080, A: {x: 60, y: 150, w: 860, h: 800}, B: {x: 960, y: 128, w: 900, h: 830}, person: 560, dev: 1.0, stepY: 34, capY: 975, capW: 1600, capF: 38};

export const Abs: React.FC<{x?: number; y?: number; w?: number; h?: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({x = 0, y = 0, w, h, style, children}) =>
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, ...style}}>{children}</div>;
export const Check: React.FC<{s?: number; c?: string; bg?: string; k?: number}> = ({s = 28, c = '#fff', bg = C.green, k = 1}) =>
  <svg width={s} height={s} viewBox="0 0 24 24" style={{flex: '0 0 auto'}}><circle cx="12" cy="12" r={12 * Math.min(1, k * 1.4)} fill={bg} /><path d="M6.5 12.4l3.6 3.4 7.4-7.6" fill="none" stroke={c} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="20" strokeDashoffset={20 * (1 - clamp(k * 1.6 - 0.5))} /></svg>;
export const Cross: React.FC<{s?: number}> = ({s = 28}) =>
  <svg width={s} height={s} viewBox="0 0 24 24" style={{flex: '0 0 auto'}}><circle cx="12" cy="12" r="12" fill="#ef4444" /><path d="M8 8l8 8M16 8l-8 8" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" /></svg>;
