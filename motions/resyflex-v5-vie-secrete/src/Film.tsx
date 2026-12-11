import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import TL from './timeline.json';
import {World, depositPos} from './world';
import {makeScreens} from './screens';
import {E, W, H, FPS, V3, clamp, prog, eOut, eIn, eInOut, eBack, project, add3, S_WAIT, BUTTON, BEAT} from './scene';

const OR = '#f28c1b', INK = '#2a1a0d', CREAM = '#fff7ee', GREEN = '#16a34a';
const SERIF = '"Cormorant Garamond", serif', SANS = 'Inter, sans-serif', HEAD = 'Poppins, sans-serif';
const useT = () => useCurrentFrame() / FPS;

// ------------------------------------------------------------------ polices et images (chargées avant de monter la 3D)
const faces: [string, string, string, string][] = [
  ['Poppins', '600', 'normal', 'poppins-latin-600-normal.woff2'], ['Poppins', '700', 'normal', 'poppins-latin-700-normal.woff2'], ['Poppins', '800', 'normal', 'poppins-latin-800-normal.woff2'],
  ['Inter', '500', 'normal', 'inter-latin-500-normal.woff2'], ['Inter', '600', 'normal', 'inter-latin-600-normal.woff2'], ['Inter', '700', 'normal', 'inter-latin-700-normal.woff2'],
  ['Cormorant Garamond', '500', 'italic', 'cormorant-garamond-latin-500-italic.woff2'], ['Cormorant Garamond', '600', 'italic', 'cormorant-garamond-latin-600-italic.woff2'],
];
const loadImg = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
const useAssets = () => {
  const [S, setS] = useState<Record<string, THREE.Texture> | null>(null);
  const [h] = useState(() => delayRender('assets'));
  useEffect(() => {
    Promise.all([
      ...faces.map(([f, w, s, file]) => new FontFace(f, `url(${staticFile('fonts/' + file)})`, {weight: w, style: s}).load().then((ff) => (document as any).fonts.add(ff))),
    ]).then(() => Promise.all([loadImg(staticFile('img/detail.png')), loadImg(staticFile('img/logo-mark.png'))]))
      .then(([detail, mark]) => { setS(makeScreens({detail, mark})); continueRender(h); })
      .catch((e) => { console.error(e); continueRender(h); });
  }, []);
  return S;
};
const GL = {antialias: true, alpha: false, toneMapping: THREE.ACESFilmicToneMapping, preserveDrawingBuffer: true} as any;

// ------------------------------------------------------------------ titre d'ouverture
const Title: React.FC = () => {
  const t = useT(); const [a, b] = E.title; if (t > b + 0.5) return null;
  const out = prog(t, b, b + 0.4);
  const line = (s: string, t0: number, style: React.CSSProperties) => <div style={{...style, textAlign: 'center'}}>{s.split('').map((ch, i) => {
    const k = eOut(prog(t, t0 + i * 0.03, t0 + i * 0.03 + 0.5)); return <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: k, transform: `translateY(${(1 - k) * 24}px)`, filter: `blur(${(1 - k) * 8}px)`}}>{ch}</span>; })}</div>;
  return <div style={{position: 'absolute', top: 190, width: W, opacity: 1 - out, transform: `translateY(${-out * 30}px)`}}>
    {line('La vie secrète', a, {fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 124, color: INK, lineHeight: 1, textShadow: '0 0 24px rgba(255,248,238,1), 0 0 50px rgba(255,248,238,0.9)'})}
    {line('d’une réservation', a + 0.35, {fontFamily: HEAD, fontWeight: 700, fontSize: 54, color: '#e07800', letterSpacing: 1, marginTop: 14, textShadow: '0 0 20px rgba(255,248,238,1), 0 0 40px rgba(255,248,238,1)'})}
  </div>;
};

// ------------------------------------------------------------------ tapotement sur « Demander la disponibilité »
const Tap: React.FC = () => {
  const t = useT(); if (t < E.tap - 0.35 || t > E.tap + 0.7) return null;
  const [x, y] = project(BUTTON, t); const press = prog(t, E.tap - 0.35, E.tap); const rip = prog(t, E.tap, E.tap + 0.6);
  return <>
    <div style={{position: 'absolute', left: x - 44, top: y - 44, width: 88, height: 88, borderRadius: 44, background: 'rgba(255,255,255,0.55)', border: '4px solid rgba(255,255,255,0.95)',
      transform: `scale(${t < E.tap ? 1.25 - 0.35 * eInOut(press) : 0.9})`, opacity: t < E.tap ? eOut(press * 2) : 1 - rip, boxShadow: '0 6px 24px rgba(0,0,0,0.25)'}} />
    {t > E.tap ? <div style={{position: 'absolute', left: x - 60, top: y - 60, width: 120, height: 120, borderRadius: 60, border: '5px solid rgba(255,255,255,0.9)', transform: `scale(${0.6 + rip * 2.2})`, opacity: 1 - rip}} /> : null}
  </>;
};

// ------------------------------------------------------------------ chapitres
const SUB: Record<string, string> = {
  '03': '10 minutes maximum', '05': '30 % · conservé par ResyFlex jusqu’à votre arrivée', '06': 'Il vous attend dans votre application',
  '08': 'Le propriétaire scanne votre QR Code', '09': 'Sur le portefeuille ResyFlex du propriétaire',
};
const Caption: React.FC<{c: [number, number, string, string]}> = ({c}) => {
  const t = useT(); const [a, b, n, s] = c; if (t < a - 0.05 || t > b + 0.4) return null;
  const k = eBack(prog(t, a, a + 0.4), 1.4), out = eIn(prog(t, b, b + 0.35)); const sub = SUB[n]; const ks = eOut(prog(t, a + 0.35, a + 0.75));
  return <div style={{position: 'absolute', left: 60, width: W - 120, top: 132, opacity: clamp(k * 1.4) * (1 - out), transform: `translateY(${(1 - k) * -40 - out * 20}px) scale(${0.94 + 0.06 * k})`, transformOrigin: '50% 0%'}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 22, padding: '24px 30px', borderRadius: 34, background: 'rgba(255,250,244,0.9)', boxShadow: '0 14px 44px rgba(90,45,10,0.18)', border: '2px solid rgba(255,255,255,0.9)'}}>
      <div style={{flex: '0 0 auto', width: 72, height: 72, borderRadius: 36, background: OR, color: '#fff', fontFamily: HEAD, fontWeight: 800, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 0 6px rgba(242,140,27,0.18)'}}>{n}</div>
      <div>
        <div style={{fontFamily: HEAD, fontWeight: 700, fontSize: s.length > 34 ? 38 : 44, lineHeight: 1.15, color: INK}}>{s}</div>
        {sub ? <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 27, color: '#9a5a17', marginTop: 8, opacity: ks}}>{sub}</div> : null}
      </div>
    </div>
  </div>;
};

// ------------------------------------------------------------------ étiquettes accrochées à la 3D
const Tag: React.FC<{p: V3; t0: number; t1: number; children: React.ReactNode; dx?: number; dy?: number}> = ({p, t0, t1, children, dx = 0, dy = 0}) => {
  const t = useT(); if (t < t0 || t > t1 + 0.3) return null; const [x, y] = project(p, t);
  const k = eBack(prog(t, t0, t0 + 0.35), 2), out = prog(t, t1, t1 + 0.3);
  return <div style={{position: 'absolute', left: x + dx, top: y + dy, transform: `translate(-50%,-50%) scale(${k})`, opacity: 1 - out, display: 'flex', alignItems: 'center', gap: 10, padding: '12px 22px', borderRadius: 40,
    background: 'rgba(255,255,255,0.96)', boxShadow: '0 8px 26px rgba(90,45,10,0.25)', fontFamily: HEAD, fontWeight: 700, fontSize: 30, color: INK, whiteSpace: 'nowrap'}}>{children}</div>;
};
const Lock = ({c = OR}) => <svg width="30" height="30" viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill={c} /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke={c} strokeWidth="2.4" /></svg>;
const Clock = () => <svg width="30" height="30" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke={OR} strokeWidth="2.6" /><path d="M12 7v5l3 2" fill="none" stroke={OR} strokeWidth="2.6" strokeLinecap="round" /></svg>;
const Tags: React.FC = () => {
  const t = useT();
  return <>
    <Tag p={add3(S_WAIT, [0, 1.25, 0])} t0={E.wait[0] + 0.1} t1={E.accept - 0.1}><Clock />10 min max.</Tag>
    {t > E.shield ? <Tag p={add3(depositPos(t), [0, 0.62, 0])} t0={E.shield + 0.2} t1={E.goQR - 0.2}><Lock />Acompte 30 %</Tag> : null}
  </>;
};

// ------------------------------------------------------------------ « Discrète. Rapide. Fiable. Toujours présente. »
const Words: React.FC = () => {
  const t = useT(); if (t < E.words[0] - 0.1 || t > E.rebirth + 0.4) return null;
  const ws = ['Discrète.', 'Rapide.', 'Fiable.', 'Toujours présente.']; const out = prog(t, E.rebirth - 0.25, E.rebirth + 0.2);
  return <div style={{position: 'absolute', top: 470, width: W, height: 200, opacity: 1 - out, filter: `blur(${out * 10}px)`}}>
    {ws.map((w, i) => { const k = eBack(prog(t, E.words[i], E.words[i] + 0.3), 1.8); const nx = i < 3 ? E.words[i + 1] : 99; const o = prog(t, nx - 0.02, nx + 0.15);
      if (t < E.words[i] || o >= 1) return null;
      return <div key={i} style={{position: 'absolute', width: W, textAlign: 'center', fontFamily: i === 3 ? SERIF : HEAD, fontStyle: i === 3 ? 'italic' : 'normal', fontWeight: i === 3 ? 600 : 800, fontSize: i === 3 ? 120 : 112, lineHeight: 1.2, color: i === 3 ? '#e07800' : INK,
        opacity: clamp(k * 1.3) * (1 - o), transform: `translateY(${(1 - k) * 40 - o * 30}px) scale(${0.85 + 0.15 * k})`, textShadow: '0 0 26px rgba(255,248,238,1), 0 0 60px rgba(255,248,238,1)'}}>{w}</div>; })}
  </div>;
};

// ------------------------------------------------------------------ carte finale
const Brand: React.FC = () => {
  const t = useT(); if (t < E.rebirth - 0.6) return null;
  const veil = eInOut(prog(t, E.rebirth - 0.6, E.rebirth + 0.4));
  const wm = eBack(prog(t, E.wordmark, E.wordmark + 0.5), 1.3), url = eOut(prog(t, E.url, E.url + 0.45)), ph = eOut(prog(t, E.phone, E.phone + 0.45));
  const tag = eOut(prog(t, E.wordmark + 0.5, E.wordmark + 1.1));
  return <>
    <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(255,247,238,0) 0%, rgba(255,247,238,${0.1 * veil}) 38%, rgba(255,247,238,${0.97 * veil}) 54%, rgba(255,247,238,${veil}) 100%)`}} />
    <div style={{position: 'absolute', top: 1060, width: W, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <Img src={staticFile('img/wordmark.png')} style={{width: 640, opacity: clamp(wm * 1.5), transform: `translateY(${(1 - wm) * 40}px) scale(${0.85 + 0.15 * wm})`}} />
      <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 56, color: INK, marginTop: 34, opacity: tag, transform: `translateY(${(1 - tag) * 16}px)`}}>Toujours là, à chaque réservation.</div>
      <div style={{fontFamily: HEAD, fontWeight: 700, fontSize: 54, color: OR, marginTop: 50, opacity: url, transform: `translateY(${(1 - url) * 20}px)`}}>resy-flex.com</div>
      <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 38, color: INK, marginTop: 14, opacity: ph, transform: `translateY(${(1 - ph) * 20}px)`}}>+225 01 01 01 46 04</div>
    </div>
  </>;
};

export const Film: React.FC = () => {
  const t = useT(); const S = useAssets();
  const fade = prog(t, E.fade[0], E.fade[1]);
  return <AbsoluteFill style={{background: '#ffe2c0'}}>
    {S ? <ThreeCanvas width={W} height={H} gl={GL} shadows camera={{fov: 40, near: 0.05, far: 400, position: [0, 2, 6]}}>
      <World t={t} S={S} />
    </ThreeCanvas> : null}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(80,35,5,0.22) 100%)'}} />
    <Tap /><Tags />
    {(TL.caps as any[]).map((c, i) => <Caption key={i} c={c} />)}
    <Title /><Words /><Brand />
    <AbsoluteFill style={{background: CREAM, opacity: eInOut(fade)}} />
    <Audio src={staticFile('audio/mix.wav')} />
  </AbsoluteFill>;
};
