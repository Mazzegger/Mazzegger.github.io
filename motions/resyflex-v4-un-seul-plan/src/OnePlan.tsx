import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import TL from './timeline.json';
import GEO from './geo.json';
import {Space, MapWorld, City, MAP_KEYS, MAP_TOP, CITY_ORDER, CITY_KEYS, WIN_POS, camAt, project, prog, clamp, eOut, eIn, eInOut} from './worlds';

const E: any = TL.ev, WD: any = TL.worlds, FPS = TL.fps;
const OR = '#f5901e', GOLD = '#ffc46b', CREAM = '#fff7ee', WHITE = '#ffffff', INK = '#11141b', GREEN = '#16a34a';
const SERIF = '"Cormorant Garamond", serif', SANS = 'Inter, sans-serif', HEAD = 'Poppins, sans-serif';
const CX = 510;
const useT = () => useCurrentFrame() / FPS;
const inW = (t: number, k: string) => t >= WD[k][0] && t < WD[k][1];

// ------------------------------------------------------------------ polices
const fh = delayRender('fonts');
const faces: [string, string, string, string][] = [
  ['Poppins', '700', 'normal', 'poppins-latin-700-normal.woff2'], ['Poppins', '800', 'normal', 'poppins-latin-800-normal.woff2'],
  ['Inter', '400', 'normal', 'inter-latin-400-normal.woff2'], ['Inter', '500', 'normal', 'inter-latin-500-normal.woff2'], ['Inter', '600', 'normal', 'inter-latin-600-normal.woff2'], ['Inter', '700', 'normal', 'inter-latin-700-normal.woff2'],
  ['Cormorant Garamond', '500', 'normal', 'cormorant-garamond-latin-500-normal.woff2'], ['Cormorant Garamond', '600', 'normal', 'cormorant-garamond-latin-600-normal.woff2'],
  ['Cormorant Garamond', '500', 'italic', 'cormorant-garamond-latin-500-italic.woff2'], ['Cormorant Garamond', '600', 'italic', 'cormorant-garamond-latin-600-italic.woff2'],
];
Promise.all(faces.map(([f, w, s, file]) => new FontFace(f, `url(${staticFile('fonts/' + file)})`, {weight: w, style: s}).load().then((ff) => (document as any).fonts.add(ff))))
  .then(() => continueRender(fh)).catch(() => continueRender(fh));

// ------------------------------------------------------------------ titres de cinéma : apparition lettre à lettre (flou -> net), sortie en fondu
const Title: React.FC<{text: string; t0: number; t1: number; y: number; size?: number; serif?: boolean; italic?: boolean; color?: string; track?: number; weight?: number; stagger?: number}> =
  ({text, t0, t1, y, size = 80, serif = true, italic = true, color = WHITE, track = 0, weight, stagger = 0.035}) => {
    const t = useT(); if (t < t0 - 0.05 || t > t1 + 0.6) return null;
    const out = prog(t, t1, t1 + 0.55);
    return <div style={{position: 'absolute', left: CX - 470, width: 940, top: y, textAlign: 'center', fontFamily: serif ? SERIF : SANS, fontStyle: italic ? 'italic' : 'normal',
      fontWeight: weight ?? (serif ? 500 : 500), fontSize: size, lineHeight: 1.1, color, letterSpacing: track, textShadow: '0 4px 30px rgba(0,0,0,0.55)', opacity: 1 - out, filter: `blur(${out * 10}px)`,
      transform: `translateY(${-out * 20}px)`}}>
      {text.split('').map((ch, i) => { const k = eOut(prog(t, t0 + i * stagger, t0 + i * stagger + 0.6));
        return <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: k, filter: `blur(${(1 - k) * 12}px)`, transform: `translateY(${(1 - k) * 18}px)`}}>{ch}</span>; })}
    </div>;
  };

// ------------------------------------------------------------------ étiquettes des villes (carte)
const CityLabels: React.FC = () => {
  const t = useT(); if (!inW(t, 'map') || t > E.toAbidjan + 0.8) return null;
  const {p, l, fov} = camAt(MAP_KEYS, t); const fade = 1 - prog(t, E.toAbidjan, E.toAbidjan + 0.7);
  const off: Record<string, [number, number]> = {'Abidjan': [-150, -62], 'Bingerville': [-30, -104], 'Grand-Bassam': [-170, 30], 'San-Pedro': [-80, 26], 'Korhogo': [24, -10], 'Boundiali': [-180, -10], 'Grand-Lahou': [-120, 64]};
  return <>{CITY_ORDER.map((c, i) => {
    if (t < E.beams[i] + 0.15) return null; const [x, y] = (GEO as any).civ.cities[c]; const [sx, sy] = project([x, MAP_TOP + 0.05, -y], p, l, fov);
    const k = eOut(prog(t, E.beams[i] + 0.15, E.beams[i] + 0.6)); const [dx, dy] = off[c];
    return <div key={c} style={{position: 'absolute', left: sx + dx, top: sy + dy - 18, opacity: k * fade, fontFamily: SANS, fontWeight: 600, fontSize: 26, letterSpacing: 2, color: WHITE,
      textTransform: 'uppercase', textShadow: '0 2px 10px rgba(0,0,0,0.95)', whiteSpace: 'nowrap'}}>{c}</div>;
  })}</>;
};

// ------------------------------------------------------------------ badge « Vérifiée » accroché à la fenêtre
const Badge: React.FC = () => {
  const t = useT(); if (t < E.badge || t > E.push[0] + 0.9) return null;
  const {p, l, fov} = camAt(CITY_KEYS, t); const [sx, sy] = project([WIN_POS[0] + 0.2, WIN_POS[1] + 0.33, WIN_POS[2]], p, l, fov);
  const k = eOut(prog(t, E.badge, E.badge + 0.35)); const out = prog(t, E.push[0] + 0.3, E.push[0] + 0.9);
  return <div style={{position: 'absolute', left: Math.min(sx, 740), top: sy - 40, transform: `scale(${0.6 + 0.4 * k})`, opacity: k * (1 - out), display: 'flex', alignItems: 'center', gap: 12,
    padding: '12px 22px', borderRadius: 40, background: 'rgba(255,255,255,0.95)', boxShadow: '0 10px 40px rgba(0,0,0,0.45)'}}>
    <svg width="34" height="34" viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" fill="none" stroke={GREEN} strokeWidth="2.4" strokeLinejoin="round" /><path d="M8.5 12l2.5 2.5 4.5-5" fill="none" stroke={GREEN} strokeWidth="2.4" strokeLinecap="round" /></svg>
    <span style={{fontFamily: HEAD, fontWeight: 800, fontSize: 32, color: GREEN}}>Vérifiée</span>
  </div>;
};

// ------------------------------------------------------------------ 4. intérieur : la vraie résidence, hologrammes ResyFlex
const HOLO: [string, string, string][] = [['Disponibilité confirmée', '10 minutes maximum', 'clock'], ['Acompte sécurisé · 30 %', 'Mobile Money · Portefeuille ResyFlex', 'lock'], ['Arrivée validée', 'par QR Code', 'qr']];
const HIcon: React.FC<{n: string}> = ({n}) => {
  const p: any = {fill: 'none', stroke: WHITE, strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round'};
  return <svg width="46" height="46" viewBox="0 0 24 24">{n === 'clock' ? <><circle {...p} cx="12" cy="12" r="8.5" /><path {...p} d="M12 7.5V12l3 2" /></> :
    n === 'lock' ? <><rect {...p} x="5" y="11" width="14" height="10" rx="2" /><path {...p} d="M8 11V8a4 4 0 0 1 8 0v3" /></> :
      <><rect {...p} x="3.5" y="3.5" width="6" height="6" rx="1" /><rect {...p} x="14.5" y="3.5" width="6" height="6" rx="1" /><rect {...p} x="3.5" y="14.5" width="6" height="6" rx="1" /><path {...p} d="M14.5 14.5h2v2M20.5 14.5v6h-6v-2" /></>}</svg>;
};
const Room: React.FC = () => {
  const t = useT(); if (!inW(t, 'room')) return null;
  const k = prog(t, WD.room[0], WD.room[1]); const s = 1.04 + 0.1 * Math.sin(k * Math.PI);
  const dust = Array.from({length: 46}, (_, i) => { const r = Math.sin(i * 91.7) * 43758.5453; const fr = r - Math.floor(r); return [fr, (i * 0.618) % 1, 2 + (i % 4) * 2.5]; });
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <Img src={staticFile('img/abidjan.jpg')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${s}) translateX(${-14 * Math.sin(k * Math.PI)}px)`}} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(10,6,3,0.55) 0%, rgba(10,6,3,0.05) 35%, rgba(10,6,3,0.15) 55%, rgba(10,6,3,0.75) 100%)'}} />
    {/* rayons de lumière chaude */}
    <AbsoluteFill style={{mixBlendMode: 'screen', opacity: 0.55, background: `conic-gradient(from ${200 + 8 * Math.sin(t * 0.7)}deg at 85% -10%, transparent 0deg, rgba(255,190,110,0.35) 8deg, transparent 16deg, rgba(255,170,90,0.25) 24deg, transparent 34deg, rgba(255,200,130,0.3) 42deg, transparent 52deg)`}} />
    {dust.map(([x, y, sz], i) => <div key={i} style={{position: 'absolute', left: `${x * 100}%`, top: `${((y + t * 0.012 * (1 + (i % 3))) % 1) * 100}%`, width: sz, height: sz, borderRadius: '50%', background: 'rgba(255,225,180,0.75)',
      boxShadow: '0 0 8px rgba(255,200,140,0.9)', opacity: 0.4 + 0.4 * Math.sin(t * 2 + i)}} />)}
    {HOLO.map(([a, b, ic], i) => {
      const t0 = E.holo[i]; if (t < t0) return null; const kk = eOut(prog(t, t0, t0 + 0.7)); const exit = prog(t, WD.room[1] - 0.8, WD.room[1] - 0.2);
      return <div key={a} style={{position: 'absolute', left: CX - 410, top: 980 + i * 158, width: 820, height: 136, borderRadius: 30, perspective: 1200, opacity: kk * (1 - exit)}}>
        <div style={{width: '100%', height: '100%', borderRadius: 30, display: 'flex', alignItems: 'center', gap: 26, padding: '0 30px', background: 'linear-gradient(120deg, rgba(255,255,255,0.22), rgba(255,255,255,0.06))',
          border: '1.5px solid rgba(255,255,255,0.45)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', boxShadow: '0 20px 60px rgba(0,0,0,0.35), inset 0 0 30px rgba(255,180,90,0.15)',
          transform: `rotateY(${(1 - kk) * -50}deg) translateX(${(1 - kk) * -120}px)`, transformOrigin: 'left center'}}>
          <div style={{width: 84, height: 84, borderRadius: 24, background: `linear-gradient(140deg, ${OR}, #ff6a00)`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 30px rgba(245,144,30,0.6)'}}><HIcon n={ic} /></div>
          <div><div style={{fontFamily: HEAD, fontWeight: 700, fontSize: 40, color: WHITE}}>{a}</div><div style={{fontFamily: SANS, fontWeight: 500, fontSize: 28, color: 'rgba(255,255,255,0.85)', marginTop: 4}}>{b}</div></div>
        </div>
      </div>;
    })}
  </AbsoluteFill>;
};

// ------------------------------------------------------------------ révélation finale
const Final: React.FC = () => {
  const t = useT(); if (t < E.wordmark - 0.1) return null;
  const w = eOut(prog(t, E.wordmark, E.wordmark + 0.8)); const u = eOut(prog(t, E.url, E.url + 0.6)); const ph = eOut(prog(t, E.phone, E.phone + 0.6));
  return <>
    <div style={{position: 'absolute', left: CX - 280, top: 1110, width: 560, opacity: w, transform: `translateY(${(1 - w) * 24}px)`, filter: `blur(${(1 - w) * 10}px)`}}>
      <div style={{background: CREAM, borderRadius: 26, padding: '14px 28px', boxShadow: '0 20px 70px rgba(255,140,40,0.35)'}}><Img src={staticFile('img/wordmark.png')} style={{width: '100%', display: 'block'}} /></div>
    </div>
    <div style={{position: 'absolute', left: CX - 260, top: 1335, width: 520, display: 'flex', justifyContent: 'center', opacity: u, transform: `scale(${0.9 + 0.1 * u})`}}>
      <div style={{padding: '18px 46px', borderRadius: 60, background: `linear-gradient(90deg, ${OR}, #ff6a00)`, boxShadow: '0 16px 50px rgba(245,144,30,0.55)', fontFamily: HEAD, fontWeight: 800, fontSize: 54, color: WHITE}}>resy-flex.com</div>
    </div>
    <div style={{position: 'absolute', left: CX - 300, top: 1455, width: 600, textAlign: 'center', opacity: ph, fontFamily: SANS, fontWeight: 600, fontSize: 34, letterSpacing: 2, color: WHITE, textShadow: '0 2px 12px rgba(0,0,0,0.9)'}}>+225 01 01 01 46 04</div>
  </>;
};

// ------------------------------------------------------------------ fondus de raccord (masquent les changements de monde)
const Glow: React.FC<{a: number; c?: string; r?: number}> = ({a, c = '255,214,160', r = 140}) => a > 0.001 ? <AbsoluteFill style={{background: `radial-gradient(circle at ${CX}px 960px, rgba(255,255,255,${a}) 0%, rgba(${c},${a}) ${r * 0.35}%, rgba(${c},${a * 0.6}) ${r}%)`}} /> : null;

const Grain: React.FC = () => { const f = useCurrentFrame();
  return <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'overlay', opacity: 0.16}}><svg width="1080" height="1920"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 24} /><feColorMatrix type="saturate" values="0" /></filter><rect width="1080" height="1920" filter="url(#g)" /></svg></AbsoluteFill>; };
const Bars: React.FC = () => <><div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 70, background: 'linear-gradient(#000, transparent)'}} /><div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 120, background: 'linear-gradient(transparent, #000)'}} /></>;

export const OnePlan: React.FC = () => {
  const t = useT();
  const flash1 = t >= E.globeFlash - 0.12 ? Math.max(0, 1 - Math.abs(t - E.globeFlash) / 0.28) : 0;
  const fill = eIn(prog(t, E.glowFill[0], E.glowFill[1])) * (t < E.glowFill[1] ? 1 : 0) + (t >= E.glowFill[1] ? 1 - eOut(prog(t, E.glowFill[1], E.glowFill[1] + 0.9)) : 0);
  const winFlash = Math.max(0, 1 - Math.abs(t - WD.room[0]) / 0.18) * 0.6 + Math.max(0, 1 - Math.abs(t - WD.room[1]) / 0.18) * 0.6;
  const revFlash = t >= E.reveal ? Math.exp(-(t - E.reveal) * 6) * 0.55 : 0;
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <Audio src={staticFile('audio/mix.wav')} />
    {t < WD.space[1] && <Space t={t} />}
    {inW(t, 'map') && t >= WD.space[1] - 0.2 && <MapWorld t={t} />}
    {inW(t, 'city1') && t >= E.glowFill[1] - 0.05 && t < WD.room[0] + 0.05 && <City t={t} part={1} />}
    <Room />
    {t >= WD.room[1] - 0.05 && <City t={t} part={2} />}
    <CityLabels /><Badge />
    {/* titres */}
    <Title text="Quelque part" t0={E.cap1} t1={4.2} y={300} size={96} />
    <Title text="en Afrique de l’Ouest…" t0={E.cap1 + 0.7} t1={4.3} y={410} size={72} />
    <Title text="CÔTE D’IVOIRE" t0={E.capCI} t1={7.2} y={1390} size={46} serif={false} italic={false} track={18} stagger={0.05} weight={600} />
    <Title text="Sept villes." t0={E.capCities} t1={17.8} y={270} size={100} />
    <Title text="RÉSIDENCES VÉRIFIÉES SUR PLACE" t0={E.capCities + 0.5} t1={17.8} y={395} size={28} serif={false} italic={false} track={10} stagger={0.02} weight={600} color={GOLD} />
    <Title text="Abidjan" t0={E.capAbidjan} t1={21.0} y={290} size={130} />
    {(() => { const k = prog(useT(), E.blueprint, E.blueprint + 0.6) * (1 - prog(useT(), 24.9, 25.6)); return k > 0 ? <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(0,0,0,${0.8 * k}) 0%, rgba(0,0,0,${0.55 * k}) 28%, transparent 45%)`}} /> : null; })()}
    <Title text="COCODY · RIVIERA · ANGRÉ" t0={E.capQuartiers} t1={24.9} y={330} size={30} serif={false} italic={false} track={12} stagger={0.025} weight={600} color={GOLD} />
    <Title text="Votre prochaine adresse" t0={E.capCity[0]} t1={30.6} y={250} size={84} />
    <Title text="vous attend." t0={E.capCity[1]} t1={30.6} y={350} size={84} color={GOLD} />
    <Title text="Bienvenue chez vous." t0={E.welcome} t1={WD.room[1] - 0.35} y={300} size={96} />
    <Title text="TROUVEZ · RÉSERVEZ · SÉJOURNEZ" t0={E.reveal + 0.4} t1={60} y={300} size={30} serif={false} italic={false} track={10} stagger={0.02} weight={600} color={GOLD} />
    <Final />
    {/* raccords lumineux */}
    <AbsoluteFill style={{background: '#dfe9ff', opacity: flash1 * 0.85}} />
    <Glow a={fill} />
    <AbsoluteFill style={{background: '#fff3e2', opacity: winFlash}} />
    <AbsoluteFill style={{background: '#ffb35c', opacity: revFlash, mixBlendMode: 'screen'}} />
    <Grain /><Bars />
    <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.5) 100%)'}} />
    <AbsoluteFill style={{background: '#000', opacity: prog(t, E.fade, TL.duration) + (1 - prog(t, 0, 0.6))}} />
  </AbsoluteFill>;
};
