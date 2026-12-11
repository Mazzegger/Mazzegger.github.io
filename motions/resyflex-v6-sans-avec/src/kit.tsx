// Outils communs : temps, easing, couleurs, polices, temps forts de la voix off.
import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';

export const W = 1080, H = 1920, HALF = 540, FPS = 30, DUR = 104.5;
export const useT = () => useCurrentFrame() / FPS;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const eOut = (k: number) => Easing.out(Easing.cubic)(clamp(k));
export const eIn = (k: number) => Easing.in(Easing.cubic)(clamp(k));
export const eInOut = (k: number) => Easing.inOut(Easing.cubic)(clamp(k));
export const eBack = (k: number, s = 1.7) => Easing.out(Easing.back(s))(clamp(k));
export const pop = (t: number, t0: number, d = 0.35, s = 1.8) => eBack(prog(t, t0, t0 + d), s);
// apparition / disparition sur une fenêtre
export const win = (t: number, a: number, b: number, fi = 0.25, fo = 0.25) => Math.min(eOut(prog(t, a, a + fi)), 1 - eIn(prog(t, b - fo, b)));
export const wobble = (t: number, t0: number, amp: number, freq = 20, damp = 6) => (t < t0 ? 0 : amp * Math.exp(-(t - t0) * damp) * Math.sin((t - t0) * freq));

export const C = {
  or: '#f28c1b', orD: '#d26f06', green: '#16a34a', greenL: '#dcfce7', red: '#ef4444', redD: '#b91c1c', ink: '#1b1e27', grey: '#6b7280', line: '#e8e3dc', cream: '#fff7ee',
};
export const HEAD = 'Poppins, sans-serif', SANS = 'Inter, sans-serif', SERIF = '"Cormorant Garamond", serif';

// ------------------------------------------------------------------ temps forts (secondes), d'après la voix off
export const T = {
  vs: 4.76, labels: 0.6,
  classic: 7.52, feed: 9.3, call: 12.24, noAnswer: 13.6, msg: 14.64, seen: 15.7, wait: 16.26, doubt: 17.34,
  right: 19.16, openApp: 21.5, search: 23.56, list: 25.1, chips: 25.3, dates: 27.08, ask: 29.64,
  notif: 31.0, notifCard: 33.0, sms: 35.86, confirm: 38.24, informed: 40.46, trust: 42.64,
  // contrepoint à gauche pendant la disponibilité ResyFlex
  later: 34.2, occupied: 37.0, again: 41.2,
  classic2: 44.96, transfer: 46.6, q1: 49.62, q2: 51.4, q3: 53.72,
  secure: 55.0, payTap: 55.3, shield: 56.2, docs: 60.94, doc1: 61.12, doc2: 62.86, doc3: 63.8,
  day: 65.2, arrive: 66.54, welcome: 68.66, present: 70.64, scan: 72.78, scanOK: 74.6, wallet: 76.96, balance: 81.24, keys: 83.44, serene: 84.44,
  // contrepoint à gauche à l'arrivée
  lNoPay: 68.2, lPaid: 70.8, lProof: 73.0, lShots: 75.6, lNot: 81.0,
  why: 87.92, link: 92.4, dark: 89.0,
  brand: 97.48, slogan: 98.52, url: 101.2, end: 104.5,
};
// côté actif (pour assombrir l'autre moitié)
export const activity = (t: number): {l: number; r: number} => {
  const seg: [number, number, 'b' | 'l' | 'r'][] = [[0, 7.35, 'b'], [7.35, 18.95, 'l'], [18.95, 44.75, 'r'], [44.75, 54.9, 'l'], [54.9, 87.6, 'r'], [87.6, 200, 'b']];
  let l = 0, r = 0;
  for (const [a, b, s] of seg) { const k = Math.min(eInOut(prog(t, a - 0.2, a + 0.3)), 1 - eInOut(prog(t, b - 0.2, b + 0.3))); if (k <= 0) continue; if (s !== 'r') l = Math.max(l, k); if (s !== 'l') r = Math.max(r, k); }
  return {l, r};
};

export const Abs: React.FC<{x?: number; y?: number; w?: number; h?: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({x = 0, y = 0, w, h, style, children}) =>
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, ...style}}>{children}</div>;

// petit pictogramme « coche »
export const Check: React.FC<{s?: number; c?: string; bg?: string}> = ({s = 28, c = '#fff', bg = C.green}) =>
  <svg width={s} height={s} viewBox="0 0 24 24" style={{flex: '0 0 auto'}}><circle cx="12" cy="12" r="12" fill={bg} /><path d="M6.5 12.4l3.6 3.4 7.4-7.6" fill="none" stroke={c} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
export const Cross: React.FC<{s?: number}> = ({s = 28}) =>
  <svg width={s} height={s} viewBox="0 0 24 24" style={{flex: '0 0 auto'}}><circle cx="12" cy="12" r="12" fill={C.red} /><path d="M8 8l8 8M16 8l-8 8" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" /></svg>;
