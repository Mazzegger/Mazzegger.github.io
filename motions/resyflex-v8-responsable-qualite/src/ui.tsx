// Interface ResyFlex : tablette du Responsable Qualité, fiche résidence, badge « Vérifiée », médaille, écrans du parcours.
import React from 'react';
import {Img, staticFile} from 'remotion';
import {C, HEAD, SANS, SERIF, T, ITEMS, itemAt, Check, clamp, prog, lerp, eOut, eIn, eInOut, pop, win} from './kit';
import {StatusBar} from './phone';
import {AvatarHead} from './people';

// ------------------------------------------------------------------ icônes minimalistes (trait)
export const Icon: React.FC<{name: string; s?: number; c?: string; w?: number}> = ({name, s = 40, c = C.ink, w = 1.8}) => {
  const p: Record<string, React.ReactNode> = {
    sofa: <><path d="M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3" /><path d="M3 11h18v5H3z" /><path d="M5 16v2M19 16v2" /></>,
    bed: <><path d="M3 18V7M21 18v-5H3" /><path d="M3 13h18M7 10h4a2 2 0 0 1 2 2v1" /></>,
    pot: <><path d="M5 10h14v6a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" /><path d="M3 10h18M9 6c0-1 1-1 1-2M13 6c0-1 1-1 1-2" /></>,
    shower: <><path d="M5 20V8a4 4 0 0 1 8 0" /><path d="M10 8h6" /><path d="M11 12v1M14 12v1M17 12v1M12.5 15v1M15.5 15v1" /></>,
    snow: <><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9" /><path d="M9.5 4.5L12 6l2.5-1.5M9.5 19.5L12 18l2.5 1.5" /></>,
    wifi: <><path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.5 16a5 5 0 0 1 7 0" /><circle cx="12" cy="19" r="0.9" fill={c} /></>,
    tv: <><rect x="3" y="5" width="18" height="12" rx="2" /><path d="M8 21h8M12 17v4" /></>,
    heater: <><rect x="6" y="3" width="12" height="18" rx="3" /><path d="M12 8c-2 2.5-2 4 0 5.5 2-1.5 2-3 0-5.5z" /><path d="M9 17h6" /></>,
    pillow: <><path d="M4 9c0-2 1-3 3-3h10c2 0 3 1 3 3v6c0 2-1 3-3 3H7c-2 0-3-1-3-3z" /><path d="M8 10c1 .6 2 .6 3 0" /></>,
    plug: <><path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0z" /><path d="M12 16v5" /></>,
    lock: <><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z" /><rect x="9" y="11" width="6" height="5" rx="1" /><path d="M10 11V9.5a2 2 0 0 1 4 0V11" /></>,
    sparkle: <><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /><path d="M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z" /></>,
    compare: <><rect x="3" y="5" width="8" height="12" rx="1.5" /><rect x="13" y="5" width="8" height="12" rx="1.5" /><path d="M6 13l2-2 2 2M16 13l2-2 2 2" /></>,
    shield: <><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /><path d="M8.5 15l2.3 2.2 4.7-4.5" /></>,
    pin: <><path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z" /><circle cx="12" cy="10" r="2.3" /></>,
    search: <><circle cx="10.5" cy="10.5" r="6" /><path d="M15 15l5.5 5.5" /></>,
    star: <><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z" /></>,
  };
  return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" style={{flex: '0 0 auto'}}>{p[name]}</svg>;
};

// ------------------------------------------------------------------ badge « Vérifiée » (comme sur resy-flex.com)
export const VerifiedPill: React.FC<{s?: number; glow?: number}> = ({s = 1, glow = 0}) => (
  <span style={{display: 'inline-flex', alignItems: 'center', gap: 6 * s, padding: `${5 * s}px ${12 * s}px`, borderRadius: 30 * s, background: C.green, color: '#fff', fontFamily: SANS, fontWeight: 700, fontSize: 15 * s,
    boxShadow: glow ? `0 0 ${20 * glow}px rgba(22,163,74,${0.9 * glow}), 0 0 0 ${4 * glow * s}px rgba(22,163,74,${0.25 * glow})` : 'none'}}>
    <span style={{width: 7 * s, height: 7 * s, borderRadius: 4 * s, background: '#bbf7d0'}} />
    <svg width={15 * s} height={15 * s} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round"><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z" /></svg>Vérifiée</span>
);
export const PendingPill: React.FC<{s?: number}> = ({s = 1}) => (
  <span style={{display: 'inline-flex', alignItems: 'center', gap: 6 * s, padding: `${5 * s}px ${12 * s}px`, borderRadius: 30 * s, background: '#eef0f3', color: '#6b7280', fontFamily: SANS, fontWeight: 700, fontSize: 15 * s, border: `${1.5 * s}px dashed #c3c8d0`}}>Non vérifiée</span>
);

// ------------------------------------------------------------------ fiche résidence
export const ListingCard: React.FC<{w: number; verified: number; premium?: number; sweep?: number; notice?: number; button?: 'request' | 'none'; press?: boolean; badgeGlow?: number}> =
  ({w, verified, premium = 0, sweep = -1, notice = 0, button = 'none', press = false, badgeGlow = 0}) => {
    const s = w / 340;
    return <div style={{position: 'relative', width: w, borderRadius: 26 * s, background: '#fff', overflow: 'hidden', fontFamily: SANS,
      boxShadow: `0 ${20 * s}px ${50 * s}px rgba(90,45,10,0.18)${premium ? `, 0 0 0 ${3 * s * premium}px ${C.gold}, 0 0 ${60 * s * premium}px rgba(233,185,73,${0.55 * premium})` : ''}`}}>
      <div style={{position: 'relative', height: 200 * s, overflow: 'hidden'}}>
        <Img src={staticFile('img/sejour.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        <div style={{position: 'absolute', left: 12 * s, top: 12 * s, padding: `${4 * s}px ${10 * s}px`, borderRadius: 14 * s, background: 'rgba(0,0,0,0.55)', color: '#fff', fontSize: 12 * s, fontWeight: 600}}>1/21</div>
      </div>
      <div style={{padding: `${14 * s}px ${16 * s}px ${16 * s}px`}}>
        <div style={{fontSize: 12.5 * s, color: C.grey}}>Cocody, Abidjan, Côte d’Ivoire</div>
        <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 24 * s, color: C.or, lineHeight: 1.1, marginTop: 6 * s, letterSpacing: 0.3 * s}}>SÉJOUR ABIDJAN CLASSIQUE</div>
        <div style={{marginTop: 10 * s, position: 'relative', height: 30 * s}}>
          <div style={{position: 'absolute', left: 0, top: 0, opacity: 1 - verified}}><PendingPill s={s} /></div>
          <div style={{position: 'absolute', left: 0, top: 0, opacity: verified, transform: `scale(${0.6 + 0.4 * eOut(verified)})`, transformOrigin: '0 50%'}}><VerifiedPill s={s} glow={badgeGlow} /></div>
        </div>
        <div style={{marginTop: 10 * s, fontSize: 14 * s, color: C.ink}}>À partir de <b>40 000 FCFA</b> / nuit</div>
        {notice > 0 ? <div style={{marginTop: 12 * s, padding: `${10 * s}px ${12 * s}px`, borderRadius: 14 * s, background: '#fff6e5', border: `${1.5 * s}px solid #fcd9a4`, color: '#92530a', fontSize: 14 * s, fontWeight: 600, display: 'flex', gap: 8 * s, alignItems: 'center',
          opacity: notice, transform: `translateY(${(1 - notice) * 10 * s}px)`}}><span style={{width: 20 * s, height: 20 * s, borderRadius: 10 * s, background: '#f59e0b', color: '#fff', fontSize: 13 * s, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto'}}>i</span>Cette résidence n’est pas encore vérifiée.</div> : null}
        {button === 'request' ? <div style={{marginTop: 14 * s, height: 50 * s, borderRadius: 14 * s, background: press ? C.orD : C.or, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: 17 * s,
          transform: `scale(${press ? 0.96 : 1})`, boxShadow: `0 ${8 * s}px ${18 * s}px rgba(242,140,27,0.35)`}}>Demander une vérification</div> : null}
      </div>
      {sweep > -0.5 && sweep < 1.5 ? <div style={{position: 'absolute', inset: 0, background: `linear-gradient(110deg, rgba(255,255,255,0) ${sweep * 140 - 40}%, rgba(255,246,214,0.85) ${sweep * 140 - 20}%, rgba(255,255,255,0) ${sweep * 140}%)`, mixBlendMode: 'screen'}} /> : null}
    </div>;
  };

// ------------------------------------------------------------------ médaille « Vérifiée » (la récompense)
export const Medal: React.FC<{t: number; t0: number; size: number}> = ({t, t0, size}) => {
  const k = eOut(prog(t, t0, t0 + 0.7)), rays = (t - t0) * 18;
  return <svg width={size} height={size} viewBox="-150 -150 300 300" style={{overflow: 'visible'}}>
    <defs>
      <radialGradient id="mg" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#fff3c4" /><stop offset="0.45" stopColor="#f2c94c" /><stop offset="1" stopColor="#b8860b" /></radialGradient>
      <linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#22c55e" /><stop offset="1" stopColor="#15803d" /></linearGradient>
      <filter id="mgl"><feGaussianBlur stdDeviation="8" /></filter>
    </defs>
    <g opacity={0.55 * k} transform={`rotate(${rays})`}>{Array.from({length: 16}).map((_, i) => <path key={i} d="M0,0 L-9,-210 L9,-210 Z" fill="#f6d77a" opacity={0.5} transform={`rotate(${i * 22.5})`} />)}</g>
    <circle r={150 * k} fill="none" stroke="#f6d77a" strokeWidth="3" opacity={1 - prog(t, t0, t0 + 1.2)} transform={`scale(${1 + prog(t, t0, t0 + 1.2) * 0.6})`} />
    {/* rubans */}
    <g transform={`scale(${k})`}>
      <path d="M-40,60 L-64,138 L-38,126 L-24,150 L-6,72 Z" fill="#15803d" /><path d="M40,60 L64,138 L38,126 L24,150 L6,72 Z" fill="#16a34a" />
      <circle r="102" fill="url(#mg)" /><circle r="102" fill="none" stroke="#fff6d0" strokeWidth="3" opacity="0.8" />
      {Array.from({length: 36}).map((_, i) => <circle key={i} cx={Math.cos(i * Math.PI / 18) * 90} cy={Math.sin(i * Math.PI / 18) * 90} r="3" fill="#fff4c9" opacity="0.8" />)}
      <circle r="76" fill="url(#gg)" />
      <path d="M0,-44 L32,-31 L32,0 C32,24 18,40 0,48 C-18,40 -32,24 -32,0 L-32,-31 Z" fill="none" stroke="#fff" strokeWidth="6" strokeLinejoin="round" />
      <path d="M-14,2 L-3,13 L17,-9" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="50" strokeDashoffset={50 * (1 - eOut(prog(t, t0 + 0.4, t0 + 0.8)))} />
      <path id="arc" d="M-62,8 A62,62 0 0 0 62,8" fill="none" />
      <text fontFamily="Poppins" fontWeight="800" fontSize="17" fill="#fff" letterSpacing="3"><textPath href="#arc" startOffset="50%" textAnchor="middle">VÉRIFIÉE</textPath></text>
      {/* reflet qui passe */}
      <clipPath id="mc"><circle r="102" /></clipPath>
      <rect x={-260 + prog(t, t0 + 0.6, t0 + 1.4) * 420} y="-130" width="44" height="260" fill="#fff" opacity="0.45" transform="rotate(22)" clipPath="url(#mc)" />
    </g>
  </svg>;
};

// ------------------------------------------------------------------ tablette du Responsable Qualité
export const Tablet: React.FC<{children: React.ReactNode; w?: number; h?: number}> = ({children, w = 600, h = 820}) => (
  <div style={{position: 'relative', width: w, height: h, borderRadius: 46, background: '#16181f', boxShadow: '0 30px 70px rgba(60,30,5,0.3), 0 0 0 2px rgba(255,255,255,0.08)'}}>
    <div style={{position: 'absolute', left: 16, top: 16, right: 16, bottom: 16, borderRadius: 32, overflow: 'hidden', background: '#fff'}}>{children}</div>
    <div style={{position: 'absolute', left: w / 2 - 5, top: 5, width: 10, height: 10, borderRadius: 5, background: '#2a2d36'}} />
  </div>
);
const Gauge: React.FC<{p: number; size: number; done: number}> = ({p, size, done}) => {
  const r = size / 2 - 10, L = 2 * Math.PI * r;
  return <svg width={size} height={size}><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#f1ece5" strokeWidth="12" />
    <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={done > 0 ? C.green : C.or} strokeWidth="12" strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
    <text x={size / 2} y={size / 2 + 9} textAnchor="middle" fontFamily="Poppins" fontWeight="800" fontSize={size * 0.24} fill={done > 0 ? C.green : C.ink}>{Math.round(p * 100)} %</text></svg>;
};
// application de vérification : check-list (13 points), jauge, bouton « Valider la vérification »
export const ChecklistApp: React.FC<{t: number}> = ({t}) => {
  const splash = 1 - eOut(prog(t, T.list - 0.3, T.list + 0.1));
  const nDone = ITEMS.filter((_, i) => t >= itemAt(i) + 0.15).length;
  const p = clamp(ITEMS.reduce((a, _, i) => a + eOut(prog(t, itemAt(i), itemAt(i) + 0.5)), 0) / ITEMS.length);
  const done = t > T.full ? 1 : 0; const pressBtn = t > T.validate - 0.2 && t < T.validate + 0.25;
  return <div style={{position: 'absolute', inset: 0, background: '#fbf8f4', fontFamily: SANS}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 128, background: '#fff', borderBottom: `1px solid ${C.line}`, display: 'flex', alignItems: 'center', gap: 18, padding: '0 24px'}}>
      <Gauge p={p} size={104} done={done} />
      <div><div style={{display: 'flex', alignItems: 'center', gap: 8, fontFamily: HEAD, fontWeight: 700, fontSize: 21, color: C.ink}}><Img src={staticFile('img/logo-mark.png')} style={{width: 34}} />Vérification ResyFlex</div>
        <div style={{fontSize: 15, color: C.grey, marginTop: 4}}>Séjour Abidjan Classique · {nDone}/13 points</div></div>
      <div style={{marginLeft: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}><AvatarHead d={60} /><span style={{fontSize: 11.5, fontWeight: 700, color: C.orD}}>R. Qualité</span></div>
    </div>
    <div style={{position: 'absolute', left: 16, right: 16, top: 140}}>
      {ITEMS.map(([name, ic], i) => {
        const a = itemAt(i), k = eOut(prog(t, a, a + 0.35)), cur = t > a - T.istep * 0.6 && t < a + 0.3;
        const appear = eOut(prog(t, T.list + i * 0.05, T.list + i * 0.05 + 0.3));
        return <div key={i} style={{height: 44, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 14, padding: '0 14px', borderRadius: 12, background: cur ? '#fff3e3' : k > 0 ? '#fff' : 'transparent',
          boxShadow: cur ? `0 0 0 2px ${C.or}` : 'none', opacity: appear, transform: `translateX(${(1 - appear) * 30}px)`}}>
          <Icon name={ic} s={24} c={k > 0 ? C.green : '#9aa0a8'} />
          <span style={{flex: 1, fontSize: 17, fontWeight: 600, color: k > 0 ? C.ink : '#7b818a'}}>{name}</span>
          {k > 0 ? <span style={{transform: `scale(${pop(t, a, 0.35, 2.2)})`}}><Check s={26} k={k} /></span> : <span style={{width: 24, height: 24, borderRadius: 12, border: '2px solid #d6d1ca'}} />}
        </div>;
      })}
    </div>
    <div style={{position: 'absolute', left: 20, right: 20, bottom: 18, height: 58, borderRadius: 16, background: done ? (pressBtn ? '#12813b' : C.green) : '#e5e1db', color: done ? '#fff' : '#a19a90', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
      fontFamily: HEAD, fontWeight: 700, fontSize: 19, transform: `scale(${pressBtn ? 0.96 : 1 + 0.03 * done * Math.max(0, Math.sin((t - T.full) * 5)) * (t < T.validate ? 1 : 0)})`, boxShadow: done ? '0 10px 24px rgba(22,163,74,0.35)' : 'none'}}>Valider la vérification</div>
    {splash > 0 ? <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(160deg,#ffb35c,#f28c1b)', opacity: splash, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16}}>
      <div style={{width: 120, height: 120, borderRadius: 30, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(t, T.app, 0.4)})`}}><Img src={staticFile('img/logo-mark.png')} style={{width: 96}} /></div>
      <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 30, color: '#fff'}}>Vérification</div><div style={{fontFamily: SANS, fontSize: 17, color: 'rgba(255,255,255,0.9)'}}>Espace Responsable Qualité</div></div> : null}
  </div>;
};

// ------------------------------------------------------------------ écrans téléphone
export const OwnerHome: React.FC<{t: number}> = ({t}) => {
  const sent = t > T.drop; const press = t > T.tap - 0.05 && t < T.drop + 0.1;
  return <div style={{position: 'absolute', inset: 0, background: '#fbf8f4', fontFamily: SANS}}>
    <StatusBar time="10:24" />
    <div style={{position: 'absolute', top: 56, left: 18, display: 'flex', alignItems: 'center', gap: 8, fontFamily: HEAD, fontWeight: 700, fontSize: 19, color: C.ink}}><Img src={staticFile('img/logo-mark.png')} style={{width: 38}} />Mes résidences</div>
    <div style={{position: 'absolute', top: 108, left: 8, opacity: 1 - eOut(prog(t, T.drop + 0.1, T.drop + 0.5))}}><ListingCard w={340} verified={0} notice={eOut(prog(t, T.notVerified, T.notVerified + 0.4))} button="request" press={press} /></div>
    {sent ? <div style={{position: 'absolute', inset: 0, background: '#fbf8f4', opacity: eOut(prog(t, T.drop + 0.15, T.drop + 0.5)), display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 150}}>
      <div style={{transform: `scale(${pop(t, T.drop + 0.2, 0.45, 2)})`}}><svg width="130" height="130" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill={C.or} /><path d="M6.5 12.4l3.6 3.4 7.4-7.6" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
      <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 26, color: C.ink, marginTop: 22, textAlign: 'center', lineHeight: 1.15}}>Demande de vérification<br />envoyée</div>
      <div style={{fontSize: 16, color: C.grey, marginTop: 12, textAlign: 'center', padding: '0 28px', lineHeight: 1.4}}>Un Responsable Qualité ResyFlex vous contacte pour planifier la visite.</div>
      <div style={{marginTop: 26, padding: '12px 18px', borderRadius: 16, background: '#fff', boxShadow: '0 6px 18px rgba(0,0,0,0.06)', display: 'flex', alignItems: 'center', gap: 10, fontWeight: 600, fontSize: 16, color: C.ink, opacity: eOut(prog(t, T.drop + 1.2, T.drop + 1.6))}}><Icon name="calendar" s={26} c={C.or} />Visite planifiée · jeudi 10 h</div>
    </div> : null}
  </div>;
};
const LIST: [string, string, string, boolean][] = [['r1', 'Résidence Riviera', 'Riviera, Abidjan', false], ['sejour', 'Séjour Abidjan Classique', 'Cocody, Abidjan', true], ['r2', 'Studio Marcory', 'Marcory, Abidjan', false]];
export const TravelerSearch: React.FC<{t: number}> = ({t}) => {
  const open = eInOut(prog(t, T.openCard, T.openCard + 0.45)); const ring = prog(t, T.attract, T.attract + 1.2);
  const gal = Math.floor(clamp((t - T.openCard - 0.6) / 0.85) * 3.99); const sheet = eOut(prog(t, T.badgeTap + 0.15, T.badgeTap + 0.5)) * (1 - eInOut(prog(t, T.askTap - 0.9, T.askTap - 0.5)));
  const press = t > T.askTap - 0.12 && t < T.askTap + 0.25; const sentK = eOut(prog(t, T.askTap + 0.25, T.askTap + 0.6));
  const photos = ['sejour', 'salon', 'chambre', 'salle'];
  return <div style={{position: 'absolute', inset: 0, background: '#fbf8f4', fontFamily: SANS, overflow: 'hidden'}}>
    <StatusBar time="18:40" />
    {/* liste des résultats */}
    <div style={{position: 'absolute', inset: 0, opacity: 1 - open}}>
      <div style={{position: 'absolute', top: 56, left: 14, right: 14, height: 48, borderRadius: 24, background: '#fff', boxShadow: `0 0 0 2px ${C.or}`, display: 'flex', alignItems: 'center', padding: '0 18px', fontWeight: 600, fontSize: 16, color: C.ink}}>📍 Abidjan · 12 → 15 déc.</div>
      {LIST.map(([img, name, loc, ver], i) => <div key={i} style={{position: 'absolute', left: 14, right: 14, top: 120 + i * 214, height: 200, borderRadius: 20, background: '#fff', overflow: 'hidden', boxShadow: ver ? `0 0 0 ${3 * ring > 0 && ring < 1 ? 3 : 0}px ${C.green}, 0 12px 30px rgba(22,163,74,${ver ? 0.25 : 0})` : '0 6px 16px rgba(0,0,0,0.06)', transform: ver ? `scale(${1 + 0.03 * Math.sin(Math.PI * ring)})` : undefined, opacity: ver ? 1 : 1 - 0.4 * prog(t, T.attract, T.attract + 0.4)}}>
        <Img src={staticFile(`img/${img}.jpg`)} style={{width: '100%', height: 128, objectFit: 'cover'}} />
        <div style={{padding: '8px 12px'}}><div style={{fontFamily: HEAD, fontWeight: 700, fontSize: 15, color: C.ink}}>{name}</div><div style={{fontSize: 12.5, color: C.grey, marginTop: 2}}>{loc}</div></div>
        {ver ? <div style={{position: 'absolute', left: 10, top: 10}}><VerifiedPill s={1} glow={Math.sin(Math.PI * ring)} /></div> : null}
      </div>)}
      {ring > 0 && ring < 1 ? <div style={{position: 'absolute', left: 14 + 50 - 60 * (1 + ring), top: 334 + 13 - 60 * (1 + ring) / 2 - 10, width: 120 * (1 + ring), height: 60 * (1 + ring), borderRadius: 60, border: `3px solid ${C.green}`, opacity: 1 - ring}} /> : null}
    </div>
    {/* fiche : photos, badge, demande */}
    {open > 0 ? <div style={{position: 'absolute', inset: 0, opacity: open, transform: `scale(${0.9 + 0.1 * open})`}}>
      <div style={{position: 'absolute', top: 52, left: 0, right: 0, height: 300, overflow: 'hidden'}}>
        {photos.map((p, i) => <Img key={p} src={staticFile(`img/${p}.jpg`)} style={{position: 'absolute', left: (i - gal) * 356 + (i === gal ? 0 : 0), top: 0, width: 356, height: 300, objectFit: 'cover', transition: 'none', opacity: Math.abs(i - gal) < 1 ? 1 : 0}} />)}
        <div style={{position: 'absolute', bottom: 10, width: '100%', display: 'flex', justifyContent: 'center', gap: 6}}>{photos.map((_, i) => <span key={i} style={{width: i === gal ? 20 : 7, height: 7, borderRadius: 4, background: i === gal ? '#fff' : 'rgba(255,255,255,0.6)'}} />)}</div>
      </div>
      <div style={{position: 'absolute', top: 366, left: 16, right: 16}}>
        <div style={{fontSize: 12.5, color: C.grey}}>Cocody, Abidjan, Côte d’Ivoire</div>
        <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 23, color: C.or, marginTop: 4}}>SÉJOUR ABIDJAN CLASSIQUE</div>
        <div style={{marginTop: 10, transform: `scale(${t > T.badgeTap - 0.1 && t < T.badgeTap + 0.15 ? 0.94 : 1})`, transformOrigin: '0 50%'}}><VerifiedPill s={1.15} glow={0.6 + 0.4 * Math.sin(t * 4)} /></div>
        <div style={{marginTop: 14, fontSize: 14, color: C.ink}}>3 pièces · Wi-Fi · Climatisation · TV</div>
      </div>
      <div style={{position: 'absolute', left: 16, right: 16, bottom: 22, height: 56, borderRadius: 16, background: press ? C.orD : C.or, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: 18, transform: `scale(${press ? 0.95 : 1})`, boxShadow: '0 8px 18px rgba(242,140,27,0.35)'}}>
        {sentK > 0 ? <span style={{display: 'flex', alignItems: 'center', gap: 8, opacity: sentK}}><Check s={24} bg="#fff" c={C.or} />Demande envoyée</span> : 'Demander la disponibilité'}</div>
      {/* fiche explicative du badge */}
      {sheet > 0 ? <div style={{position: 'absolute', inset: 0, background: `rgba(0,0,0,${0.35 * sheet})`}}>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 360, background: '#fff', borderRadius: '26px 26px 0 0', transform: `translateY(${(1 - sheet) * 360}px)`, padding: 22, boxSizing: 'border-box'}}>
          <VerifiedPill s={1.2} />
          <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 21, color: C.ink, marginTop: 14, lineHeight: 1.2}}>Contrôlée sur place par un Responsable Qualité ResyFlex</div>
          <div style={{fontSize: 15, color: C.grey, marginTop: 8, lineHeight: 1.4}}>Selon nos standards de qualité : équipements, propreté, sécurité et conformité des photos.</div>
          <div style={{marginTop: 14, display: 'flex', alignItems: 'center', gap: 12}}><AvatarHead d={52} /><div><div style={{fontWeight: 700, fontSize: 15, color: C.ink}}>Votre Responsable Qualité</div><div style={{display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 15, color: C.green, marginTop: 3}}><Check s={20} />13 points contrôlés</div></div></div>
        </div>
      </div> : null}
    </div> : null}
  </div>;
};
export const OwnerNotifScreen: React.FC<{t: number}> = ({t}) => (
  <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(170deg,#2c3e66,#141c30)', fontFamily: SANS}}>
    <StatusBar time="18:41" dark />
    <div style={{position: 'absolute', top: 80, width: '100%', textAlign: 'center', color: '#fff', fontWeight: 300, fontSize: 64}}>18:41</div>
    <div style={{position: 'absolute', left: 14, right: 14, top: 220, background: 'rgba(255,255,255,0.95)', borderRadius: 20, padding: '12px 14px', transform: `translateY(${(1 - eOut(prog(t, T.notif, T.notif + 0.35))) * -40}px)`, opacity: eOut(prog(t, T.notif, T.notif + 0.25))}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: C.grey, fontWeight: 600}}><Img src={staticFile('img/logo-mark.png')} style={{width: 26}} />RESYFLEX · maintenant</div>
      <div style={{fontWeight: 700, fontSize: 16, color: C.ink, marginTop: 6}}>Nouvelle demande de disponibilité</div><div style={{fontSize: 14, color: '#374151', marginTop: 2}}>Séjour Abidjan Classique · 12 → 15 déc.</div>
    </div>
  </div>
);
