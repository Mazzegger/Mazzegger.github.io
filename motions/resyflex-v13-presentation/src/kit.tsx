// Outils communs de la motion de présentation ResyFlex (v13).
import React from 'react';
import {Easing, useCurrentFrame, useVideoConfig} from 'remotion';
import MARK from './mark.json';

export const FPS = 30, DUR = 36.5, W = 1080;
// grille de la musique (« Africa », Arulo) : 82,65 BPM, le temps 0 du film tombe sur un temps du morceau
export const BEAT = 0.72599;
export const B = (n: number) => n * BEAT;

export const useT = () => useCurrentFrame() / FPS;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const eOut = (k: number) => Easing.out(Easing.cubic)(clamp(k));
export const eOut5 = (k: number) => Easing.bezier(0.16, 1, 0.3, 1)(clamp(k));
export const eIn = (k: number) => Easing.in(Easing.cubic)(clamp(k));
export const eInOut = (k: number) => Easing.inOut(Easing.cubic)(clamp(k));
export const eScroll = (k: number) => Easing.bezier(0.42, 0, 0.12, 1)(clamp(k));
// ressort amorti fermé (fonction pure du temps) : 0 → 1 avec un léger dépassement
export const spr = (t: number, t0: number, f = 2.2, z = 0.62) => {
  const x = t - t0; if (x <= 0) return 0;
  const w = 2 * Math.PI * f, wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * x) * (Math.cos(wd * x) + (z * w / wd) * Math.sin(wd * x));
};
// zoom à vitesse constante (espace logarithmique)
export const logZ = (a: number, b: number, p: number) => a * Math.pow(b / a, clamp(p));
// fenêtre visible [a, b) avec une marge
export const live = (t: number, a: number, b: number) => t >= a && t < b;

export const C = {or: '#F5901E', orD: '#D9760A', ink: '#16181D', cream: '#FBF6EF', grey: '#5B6270', line: '#E8DFD3', white: '#FFFFFF', slate: '#1E293B'};
export const HEAD = 'Poppins, sans-serif', UI = 'Inter, sans-serif';

// ------------------------------------------------------------------ mise en page par format (même film, même minutage)
export type Lay = {
  H: number;
  hook: {x: number; y: number; w: number; h: number; ty: number; fs: number};
  mark: {cy: number; w: number};
  logo: {cy: number; w: number; tag: number};
  chap: {x: number; y: number; fs: number; sub: number; subFs: number};
  phone: {sw: number; top: number};
  info: {head: number; cy: number; cap: number; k: number};
  bleed: {y: number; fs: number};
  end: {cy: number; w: number; url: number};
};
export const LAYOUTS: Record<'9x16' | '4x5', Lay> = {
  // 9:16 : zone utile ~ y 230 → 1500 (haut et bas réservés aux interfaces TikTok / Reels), marge droite 120
  '9x16': {
    H: 1920,
    hook: {x: 80, y: 236, w: 920, h: 900, ty: 1190, fs: 100},
    mark: {cy: 900, w: 380},
    logo: {cy: 860, w: 860, tag: 1080},
    chap: {x: 80, y: 236, fs: 124, sub: 396, subFs: 44},
    phone: {sw: 540, top: 500},
    info: {head: 540, cy: 960, cap: 1240, k: 1},
    bleed: {y: 1150, fs: 176},
    end: {cy: 830, w: 860, url: 1090},
  },
  // 4:5 (1080 × 1350) : fil Instagram / Facebook, marges latérales ≥ 60
  '4x5': {
    H: 1350,
    hook: {x: 64, y: 64, w: 952, h: 830, ty: 935, fs: 96},
    mark: {cy: 640, w: 360},
    logo: {cy: 600, w: 820, tag: 805},
    chap: {x: 64, y: 58, fs: 108, sub: 198, subFs: 40},
    phone: {sw: 440, top: 290},
    info: {head: 300, cy: 690, cap: 960, k: 0.88},
    bleed: {y: 880, fs: 160},
    end: {cy: 560, w: 820, url: 810},
  },
};
export const useLay = () => LAYOUTS[useVideoConfig().height === 1350 ? '4x5' : '9x16'];

// ------------------------------------------------------------------ symbole du logo (tracé officiel, 4 pièces) en unités 100 × 61,2
export type Pt = [number, number];
export const MARK_W = MARK.w as number, MARK_H = MARK.h as number;
export const PIECES = MARK.pieces as Pt[][];
// tracé CSS path() d'une liste de pièces placées : (u,v) → (ox + u·s, oy + v·s)
export const markPath = (ox: number, oy: number, s: number, pieces = PIECES) =>
  pieces.map((pc) => 'M' + pc.map(([u, v]) => `${(ox + u * s).toFixed(1)} ${(oy + v * s).toFixed(1)}`).join(' L') + ' Z').join(' ');

// symbole vectoriel avec une transformation par pièce (assemblage)
export const MarkSvg: React.FC<{w: number; color?: string; xf?: (i: number) => {dx: number; dy: number; r?: number; s?: number; o?: number}; style?: React.CSSProperties}> = ({w, color = C.or, xf, style}) => (
  <svg width={w} height={(w * MARK_H) / MARK_W} viewBox={`0 0 ${MARK_W} ${MARK_H}`} style={{overflow: 'visible', ...style}}>
    {PIECES.map((pc, i) => {
      const f = xf ? xf(i) : {dx: 0, dy: 0};
      const xs = pc.map((p) => p[0]), ys = pc.map((p) => p[1]);
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
      return (
        <path key={i} d={'M' + pc.map(([u, v]) => `${u} ${v}`).join(' L') + ' Z'} fill={color} opacity={f.o ?? 1}
          transform={`translate(${f.dx} ${f.dy}) rotate(${f.r ?? 0} ${cx} ${cy}) translate(${cx} ${cy}) scale(${f.s ?? 1}) translate(${-cx} ${-cy})`} />
      );
    })}
  </svg>
);

// ------------------------------------------------------------------ badges du site (composant VerificationBadge de resy-flex.com)
export const BADGES = {
  pre: {label: 'Pré-vérifiée', bg: '#FACC15', fg: '#422006', dot: '#EAB308'},
  ver: {label: 'Vérifiée', bg: '#16A34A', fg: '#FFFFFF', dot: '#86EFAC'},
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

// trait de surligneur dessiné à la main, sous un mot
export const Underline: React.FC<{p: number; color?: string; th?: number; y?: number}> = ({p, color = C.or, th = 10, y = -14}) => (
  <svg viewBox="0 0 100 20" preserveAspectRatio="none" style={{position: 'absolute', left: '-3%', width: '106%', bottom: y, height: th * 2.2, overflow: 'visible',
    clipPath: `inset(-50% ${(1 - clamp(p)) * 100}% -50% -5%)`, opacity: p > 0 ? 1 : 0}}>
    <path d="M 2 12 C 30 6, 62 17, 98 9" fill="none" stroke={color} strokeWidth={th} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
  </svg>
);

// texte qui monte lettre par lettre dans un masque (entrée), puis sort vers le haut (sortie)
export const Roll: React.FC<{text: string; t: number; a: number; b?: number; fs: number; color?: string; accent?: string; weight?: number; font?: string; stagger?: number; lh?: number; style?: React.CSSProperties}> = (
  {text, t, a, b = 1e9, fs, color = C.ink, accent = C.or, weight = 800, font = HEAD, stagger = 0.022, lh = 1.18, style}) => {
  const chars = Array.from(text);
  return (
    <div style={{fontFamily: font, fontWeight: weight, fontSize: fs, lineHeight: lh, color, whiteSpace: 'pre', overflow: 'hidden',
      paddingBottom: fs * 0.08, letterSpacing: -fs * 0.02, ...style}}>
      {chars.map((ch, i) => {
        const pin = eOut5(prog(t, a + i * stagger, a + i * stagger + 0.42));
        const pout = eIn(prog(t, b + i * stagger * 0.6, b + i * stagger * 0.6 + 0.26));
        const y = (1 - pin) * 1.15 - pout * 1.2;
        const isAcc = '.?!'.includes(ch) && i === chars.length - 1;
        return <span key={i} style={{display: 'inline-block', transform: `translateY(${y * fs * lh}px)`, color: isAcc ? accent : undefined}}>{ch === ' ' ? ' ' : ch}</span>;
      })}
    </div>
  );
};
