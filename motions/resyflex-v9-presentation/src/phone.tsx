// Téléphone stylisé + écrans des deux parcours (HTML/CSS, 356×756).
import React from 'react';
import {Img, staticFile} from 'remotion';
import {C, HEAD, SANS, Abs, Check, Cross, clamp, prog, eOut, eInOut, pop, lerp, win} from './kit';

export const SW = 356, SH = 756;
export const Phone: React.FC<{x: number; y: number; scale?: number; rot?: number; children: React.ReactNode; glow?: string; dark?: boolean}> = ({x, y, scale = 1, rot = 0, children, glow, dark}) => (
  <div style={{position: 'absolute', left: x, top: y, width: SW + 24, height: SH + 24, transform: `scale(${scale}) rotate(${rot}deg)`, transformOrigin: '50% 50%',
    borderRadius: 54, background: dark ? '#0e0f13' : '#16181f', boxShadow: `0 30px 60px rgba(0,0,0,0.35), 0 0 0 2px rgba(255,255,255,0.08)${glow ? `, 0 0 50px ${glow}` : ''}`}}>
    <div style={{position: 'absolute', left: 12, top: 12, width: SW, height: SH, borderRadius: 42, overflow: 'hidden', background: '#fff'}}>{children}</div>
    <div style={{position: 'absolute', left: (SW + 24) / 2 - 50, top: 22, width: 100, height: 26, borderRadius: 14, background: '#0b0c10'}} />
  </div>
);
export const StatusBar: React.FC<{time: string; dark?: boolean}> = ({time, dark}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: SW, height: 52, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 26px', boxSizing: 'border-box', fontFamily: SANS, fontWeight: 600, fontSize: 16, color: dark ? '#fff' : C.ink, zIndex: 5}}>
    <span>{time}</span><span style={{display: 'flex', gap: 3, alignItems: 'flex-end'}}>{[6, 9, 12, 15].map((h) => <span key={h} style={{width: 4, height: h, background: dark ? '#fff' : C.ink, borderRadius: 1}} />)}<span style={{width: 24, height: 12, border: `2px solid ${dark ? '#fff' : C.ink}`, borderRadius: 4, marginLeft: 6}} /></span>
  </div>
);
const fmt = (min: number) => { const h = Math.floor(min / 60) % 24, m = Math.floor(min % 60); return `${h}:${m.toString().padStart(2, '0')}`; };
export const clock = (t: number, startMin: number, speed = 0) => fmt(startMin + Math.max(0, t) * speed);

// ------------------------------------------------------------------ écran d'accueil commun
const APPS: [string, string, string][] = [['Social', '#5b6cf0', 'S'], ['Messages', '#22c55e', '✉'], ['Appels', '#16a34a', '✆'], ['Photos', '#f59e0b', '◐'], ['Météo', '#38bdf8', '☀'], ['Mobile Money', '#7c3aed', '₣'], ['Plans', '#ef4444', '⌖'], ['ResyFlex', '#fff', 'R']];
export const HomeScreen: React.FC<{t: number; tapApp?: string; tapAt?: number; time: string}> = ({t, tapApp, tapAt = 1e9, time}) => {
  const k = tapApp ? prog(t, tapAt, tapAt + 0.18) : 0;
  return <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(160deg,#ffcf9f 0%,#f28c1b 55%,#b44f0a 100%)'}}>
    <StatusBar time={time} dark />
    <div style={{position: 'absolute', top: 92, width: SW, textAlign: 'center', color: '#fff', fontFamily: SANS, fontWeight: 300, fontSize: 70}}>{time}</div>
    <div style={{position: 'absolute', top: 290, left: 26, right: 26, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', rowGap: 26}}>
      {APPS.map(([n, c, g]) => { const tap = n === tapApp; return <div key={n} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, transform: tap ? `scale(${1 - 0.15 * Math.sin(Math.PI * k)})` : undefined}}>
        <div style={{width: 62, height: 62, borderRadius: 17, background: c, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 30, fontFamily: HEAD, fontWeight: 800, boxShadow: '0 6px 14px rgba(0,0,0,0.2)', overflow: 'hidden'}}>
          {n === 'ResyFlex' ? <Img src={staticFile('img/logo-mark.png')} style={{width: 50}} /> : g}</div>
        <span style={{fontFamily: SANS, fontSize: 12.5, color: '#fff', fontWeight: 500, textShadow: '0 1px 3px rgba(0,0,0,0.4)', whiteSpace: 'nowrap'}}>{n}</span></div>; })}
    </div>
  </div>;
};
// ouverture d'application (zoom depuis l'icône)
export const AppOpen: React.FC<{t: number; at: number; from: [number, number]; children: React.ReactNode}> = ({t, at, from, children}) => {
  const k = eOut(prog(t, at, at + 0.4)); if (k <= 0) return null;
  return <div style={{position: 'absolute', inset: 0, transformOrigin: `${from[0]}px ${from[1]}px`, transform: `scale(${lerp(0.12, 1, k)})`, opacity: clamp(k * 2), borderRadius: (1 - k) * 40, overflow: 'hidden'}}>{children}</div>;
};

// ================================================================== GAUCHE : réservation classique
const BadPhoto: React.FC<{seed: number; h?: number}> = ({seed, h = 190}) => (
  <div style={{height: h, position: 'relative', overflow: 'hidden', background: '#4b4540'}}>
    <div style={{position: 'absolute', inset: -20, filter: 'blur(7px) brightness(0.6) saturate(0.5)', transform: `rotate(${seed % 2 ? 4 : -3}deg)`}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: '62%', background: seed % 2 ? '#8a7f6a' : '#6f7b80'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: '38%', background: '#5a4a3a'}} />
      <div style={{position: 'absolute', left: '18%', bottom: '22%', width: '46%', height: '28%', background: '#c9c2b5', borderRadius: 8}} />
      <div style={{position: 'absolute', right: '12%', top: '18%', width: '18%', height: '26%', background: '#e8e0c8'}} />
    </div>
    <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.08) 0 2px, rgba(255,255,255,0.03) 2px 4px)'}} />
  </div>
);
const POSTS = [
  ['Appart meublé dispo 🔥🔥', 'Cocody · prix en inbox', 'il y a 3 sem.'],
  ['Studio à louer !!!', 'Appelez vite, ça part vite', 'il y a 2 mois'],
  ['Résidence meublée', 'Infos par message', 'il y a 5 sem.'],
  ['Villa meublée week-end', 'Contact en privé', 'il y a 1 mois'],
];
export const FeedScreen: React.FC<{t: number; t0: number; time: string}> = ({t, t0, time}) => {
  const sc = (t - t0) * 260 + Math.sin((t - t0) * 2.2) * 30;
  return <div style={{position: 'absolute', inset: 0, background: '#eef0f4'}}>
    <StatusBar time={time} />
    <div style={{position: 'absolute', top: 52, left: 0, width: SW, height: 52, background: '#fff', display: 'flex', alignItems: 'center', padding: '0 18px', boxSizing: 'border-box', fontFamily: HEAD, fontWeight: 800, fontSize: 22, color: '#5b6cf0', zIndex: 4, borderBottom: '1px solid #e5e7eb'}}>social</div>
    <div style={{position: 'absolute', top: 104 - (sc % 1200), left: 0, width: SW}}>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const p = POSTS[i % 4]; return <div key={i} style={{background: '#fff', marginBottom: 10}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px'}}><div style={{width: 36, height: 36, borderRadius: 18, background: '#c7cbd3'}} />
          <div><div style={{fontFamily: SANS, fontWeight: 700, fontSize: 14, color: C.ink}}>Annonces Abidjan {i + 1}</div><div style={{fontFamily: SANS, fontSize: 12, color: C.grey}}>{p[2]}</div></div></div>
        <div style={{padding: '0 14px 10px', fontFamily: SANS, fontSize: 15, color: C.ink}}><b>{p[0]}</b><br />{p[1]}</div>
        <BadPhoto seed={i} />
      </div>; })}
    </div>
  </div>;
};
export const CallScreen: React.FC<{t: number; t0: number; tNo: number; time: string}> = ({t, t0, tNo, time}) => {
  const no = t > tNo; const ring = ((t - t0) % 1.2) / 1.2;
  return <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#2d3340,#11141a)'}}>
    <StatusBar time={time} dark />
    <div style={{position: 'absolute', top: 120, width: SW, textAlign: 'center', fontFamily: SANS, color: '#fff'}}>
      <div style={{fontSize: 16, opacity: 0.7}}>{no ? 'Appel terminé' : 'Appel en cours…'}</div>
      <div style={{fontSize: 28, fontWeight: 700, marginTop: 8}}>Propriétaire (annonce)</div>
      <div style={{fontSize: 17, opacity: 0.7, marginTop: 6}}>+225 07 •• •• •• ••</div>
    </div>
    <div style={{position: 'absolute', top: 300, left: SW / 2 - 70, width: 140, height: 140, borderRadius: 70, background: '#4b5563', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, color: '#cbd5e1'}}>?</div>
    {!no ? <div style={{position: 'absolute', top: 300 - ring * 40, left: SW / 2 - 70 - ring * 40, width: 140 + ring * 80, height: 140 + ring * 80, borderRadius: 200, border: '3px solid rgba(255,255,255,0.5)', opacity: 1 - ring}} /> : null}
    {no ? <div style={{position: 'absolute', top: 480, left: 40, right: 40, padding: '14px 0', borderRadius: 18, background: 'rgba(239,68,68,0.18)', border: '2px solid #ef4444', color: '#fecaca', textAlign: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: 22, transform: `scale(${pop(t, tNo)})`}}>Pas de réponse</div> : null}
    <div style={{position: 'absolute', bottom: 70, left: SW / 2 - 38, width: 76, height: 76, borderRadius: 38, background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 34, transform: 'rotate(135deg)'}}>✆</div>
  </div>;
};
type Msg = {at: number; me: boolean; text: string; sep?: boolean};
export const ChatScreen: React.FC<{t: number; msgs: Msg[]; seenAt?: number; seenLabel?: string; time: string; typing?: [number, number]}> = ({t, msgs, seenAt = 1e9, seenLabel = 'Vu', time, typing}) => (
  <div style={{position: 'absolute', inset: 0, background: '#e9e4dc'}}>
    <StatusBar time={time} />
    <div style={{position: 'absolute', top: 52, width: SW, height: 64, background: '#fff', display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px', boxSizing: 'border-box', borderBottom: '1px solid #ddd'}}>
      <div style={{width: 40, height: 40, borderRadius: 20, background: '#c7cbd3'}} /><div style={{fontFamily: SANS, fontWeight: 700, fontSize: 16, color: C.ink}}>Annonce Cocody<div style={{fontWeight: 400, fontSize: 12, color: C.grey}}>vu récemment</div></div></div>
    <div style={{position: 'absolute', top: 132, left: 14, right: 14, display: 'flex', flexDirection: 'column', gap: 10}}>
      {msgs.filter((m) => t >= m.at).map((m, i) => m.sep
        ? <div key={i} style={{alignSelf: 'center', background: 'rgba(0,0,0,0.12)', borderRadius: 12, padding: '4px 12px', fontFamily: SANS, fontSize: 13, color: '#444', opacity: eOut(prog(t, m.at, m.at + 0.3))}}>{m.text}</div>
        : <div key={i} style={{alignSelf: m.me ? 'flex-end' : 'flex-start', maxWidth: '78%', background: m.me ? '#d9fdd3' : '#fff', borderRadius: 16, padding: '10px 14px', fontFamily: SANS, fontSize: 17, color: C.ink, boxShadow: '0 1px 2px rgba(0,0,0,0.12)',
          transform: `scale(${pop(t, m.at, 0.3)})`, transformOrigin: m.me ? '100% 100%' : '0% 100%'}}>{m.text}
          {m.me ? <div style={{fontSize: 12, color: t > seenAt ? '#3b82f6' : '#888', textAlign: 'right', marginTop: 4}}>{t > seenAt ? `✓✓ ${seenLabel}` : '✓'}</div> : null}</div>)}
      {typing && t > typing[0] && t < typing[1] ? <div style={{alignSelf: 'flex-start', background: '#fff', borderRadius: 16, padding: '12px 16px', display: 'flex', gap: 5}}>{[0, 1, 2].map((i) => <span key={i} style={{width: 8, height: 8, borderRadius: 4, background: '#999', opacity: 0.4 + 0.6 * Math.abs(Math.sin(t * 5 + i))}} />)}</div> : null}
    </div>
  </div>
);
export const TransferScreen: React.FC<{t: number; t0: number; time: string}> = ({t, t0, time}) => {
  const sent = t > t0 + 1.2;
  return <div style={{position: 'absolute', inset: 0, background: '#f4f2fb'}}>
    <StatusBar time={time} />
    <div style={{position: 'absolute', top: 52, width: SW, height: 64, background: '#7c3aed', display: 'flex', alignItems: 'center', padding: '0 18px', boxSizing: 'border-box', fontFamily: HEAD, fontWeight: 700, fontSize: 20, color: '#fff'}}>Transfert d’argent</div>
    <div style={{position: 'absolute', top: 140, left: 20, right: 20, background: '#fff', borderRadius: 20, padding: 20, fontFamily: SANS, boxShadow: '0 6px 18px rgba(60,30,120,0.1)'}}>
      <div style={{fontSize: 14, color: C.grey}}>Destinataire</div><div style={{fontSize: 19, fontWeight: 700, color: C.ink, marginTop: 4}}>07 •• •• •• ••</div>
      <div style={{fontSize: 14, color: C.grey, marginTop: 16}}>Motif</div><div style={{fontSize: 17, fontWeight: 600, color: C.ink, marginTop: 4}}>Avance logement</div>
    </div>
    <div style={{position: 'absolute', top: 360, left: 20, right: 20, height: 64, borderRadius: 18, background: sent ? '#a78bfa' : '#7c3aed', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: 21,
      transform: `scale(${1 - 0.06 * Math.sin(Math.PI * prog(t, t0 + 0.9, t0 + 1.2))})`}}>{sent ? 'Envoyé' : 'Envoyer'}</div>
    {sent ? <div style={{position: 'absolute', top: 460, left: 20, right: 20, fontFamily: SANS, opacity: eOut(prog(t, t0 + 1.6, t0 + 2.0))}}>
      {[['Reçu', t0 + 2.2], ['Confirmation du propriétaire', t0 + 2.6], ['Facture', t0 + 3.0]].map(([s, a]) => <div key={s as string} style={{display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', marginBottom: 8, background: '#fff', borderRadius: 14, opacity: t > (a as number) ? 1 : 0, transform: `scale(${pop(t, a as number, 0.3)})`}}>
        <span style={{width: 26, height: 26, borderRadius: 13, border: '2.5px dashed #b6b0c8', flex: '0 0 auto'}} /><span style={{fontSize: 16, color: '#8a8599'}}>{s} : <b>aucun</b></span></div>)}
    </div> : null}
  </div>;
};
export const GalleryScreen: React.FC<{t: number; t0: number; time: string}> = ({t, t0, time}) => {
  const sc = Math.max(0, t - t0) * 120;
  return <div style={{position: 'absolute', inset: 0, background: '#000'}}>
    <StatusBar time={time} dark />
    <div style={{position: 'absolute', top: 60, left: 16, fontFamily: HEAD, fontWeight: 700, fontSize: 22, color: '#fff'}}>Captures d’écran</div>
    <div style={{position: 'absolute', top: 104 - (sc % 600), left: 6, right: 6, display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 4}}>
      {Array.from({length: 30}).map((_, i) => <div key={i} style={{height: 150, background: i % 3 === 0 ? '#e9e4dc' : i % 3 === 1 ? '#f4f2fb' : '#2d3340', position: 'relative', overflow: 'hidden'}}>
        {i % 3 === 0 ? <><div style={{position: 'absolute', right: 8, top: 30, width: 60, height: 16, borderRadius: 6, background: '#d9fdd3'}} /><div style={{position: 'absolute', left: 8, top: 56, width: 70, height: 16, borderRadius: 6, background: '#fff'}} /></> : null}
        {i % 3 === 1 ? <><div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 22, background: '#7c3aed'}} /><div style={{position: 'absolute', left: 10, right: 10, top: 40, height: 40, borderRadius: 6, background: '#fff'}} /></> : null}
      </div>)}
    </div>
  </div>;
};

// ================================================================== DROITE : ResyFlex
const shot = (name: string, w = 1170) => staticFile(`img/${name}.png`);
export const RFHome: React.FC<{t: number; typeAt: number; time: string}> = ({t, typeAt, time}) => {
  const txt = 'Abidjan'; const n = Math.floor(clamp((t - typeAt) / 0.9) * txt.length);
  return <div style={{position: 'absolute', inset: 0, background: '#fff'}}>
    <Img src={shot('home')} style={{position: 'absolute', top: 0, width: SW}} />
    <div style={{position: 'absolute', top: 0, width: SW, height: 26, background: '#fff'}} />
    {t > typeAt - 0.3 ? <div style={{position: 'absolute', left: 16, top: 170, width: 324, height: 54, borderRadius: 27, background: '#fff', boxShadow: `0 0 0 3px ${C.or}, 0 8px 20px rgba(242,140,27,0.25)`, display: 'flex', alignItems: 'center', padding: '0 20px', fontFamily: SANS, fontSize: 19, color: C.ink, fontWeight: 600}}>
      📍&nbsp;{txt.slice(0, n)}<span style={{width: 2, height: 22, background: C.or, marginLeft: 2, opacity: Math.sin(t * 12) > 0 ? 1 : 0}} /></div> : null}
  </div>;
};
export const RFList: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  const sc = eInOut(prog(t, t0 + 0.2, t0 + 2.0)) * 900;
  return <div style={{position: 'absolute', inset: 0, background: '#fff', overflow: 'hidden'}}>
    <Img src={shot('list')} style={{position: 'absolute', top: -sc - 120, width: SW}} />
  </div>;
};
export const RFDetail: React.FC<{t: number; datesAt: number; askAt: number}> = ({t, datesAt, askAt}) => {
  const sheet = eOut(prog(t, datesAt, datesAt + 0.35)) * (1 - eInOut(prog(t, askAt - 0.9, askAt - 0.55)));
  const sel = prog(t, datesAt + 0.45, datesAt + 1.1); const press = t > askAt - 0.12 && t < askAt + 0.25;
  return <div style={{position: 'absolute', inset: 0, background: '#fff', overflow: 'hidden'}}>
    <Img src={shot('detail')} style={{position: 'absolute', top: 0, width: SW}} />
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 128, background: '#fff', borderTop: '1px solid #eee', fontFamily: SANS}}>
      <div style={{position: 'absolute', left: 18, top: 12, fontSize: 13, color: C.grey}}>12 → 15 déc. · 3 nuits</div>
      <div style={{position: 'absolute', left: 16, right: 16, top: 38, height: 58, borderRadius: 16, background: press ? C.orD : C.or, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: 19, transform: `scale(${press ? 0.95 : 1})`, boxShadow: '0 8px 18px rgba(242,140,27,0.35)'}}>Demander la disponibilité</div>
    </div>
    {sheet > 0 ? <div style={{position: 'absolute', inset: 0, background: `rgba(0,0,0,${0.35 * sheet})`}}>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 430, background: '#fff', borderRadius: '26px 26px 0 0', transform: `translateY(${(1 - sheet) * 430}px)`, padding: 20, boxSizing: 'border-box', fontFamily: SANS}}>
        <div style={{fontFamily: HEAD, fontWeight: 700, fontSize: 21, color: C.ink}}>Vos dates de séjour</div>
        <div style={{fontSize: 14, color: C.grey, marginTop: 4}}>Décembre 2026</div>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 6, marginTop: 14}}>
          {Array.from({length: 28}).map((_, i) => { const d = i + 1; const inR = d >= 12 && d <= 12 + Math.round(sel * 3); const edge = d === 12 || (sel > 0.95 && d === 15);
            return <div key={i} style={{height: 34, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 600, background: edge ? C.or : inR ? '#fde4c6' : 'transparent', color: edge ? '#fff' : C.ink}}>{d}</div>; })}
        </div>
        <div style={{marginTop: 16, display: 'flex', justifyContent: 'space-between', fontSize: 15, fontWeight: 600, color: C.ink}}><span>Arrivée 12 déc.</span><span>Départ 15 déc.</span></div>
      </div>
    </div> : null}
  </div>;
};
// téléphone de la gérante : notification + SMS, puis confirmation
export const OwnerNotif: React.FC<{t: number; notifAt: number; smsAt: number; confirmAt: number; time: string}> = ({t, notifAt, smsAt, confirmAt, time}) => {
  const open = eOut(prog(t, confirmAt - 1.0, confirmAt - 0.6)); const done = t > confirmAt;
  return <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(170deg,#3b2a5a,#1a1530)'}}>
    <StatusBar time={time} dark />
    <div style={{position: 'absolute', top: 80, width: SW, textAlign: 'center', color: '#fff', fontFamily: SANS, fontWeight: 300, fontSize: 64}}>{time}</div>
    {[[notifAt, 'ResyFlex', 'Nouvelle demande de disponibilité', 'Séjour Abidjan Classique · 12 → 15 déc.', true], [smsAt, 'SMS · ResyFlex', 'Nouvelle demande : répondez depuis', 'votre espace partenaire ResyFlex.', false]].map(([a, app, l1, l2, logo], i) =>
      t > (a as number) ? <div key={i} style={{position: 'absolute', left: 14, right: 14, top: 210 + i * 116, background: 'rgba(255,255,255,0.94)', borderRadius: 20, padding: '12px 14px', fontFamily: SANS, transform: `translateY(${(1 - eOut(prog(t, a as number, (a as number) + 0.35))) * -40}px)`, opacity: eOut(prog(t, a as number, (a as number) + 0.25))}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: C.grey, fontWeight: 600}}>{logo ? <Img src={staticFile('img/logo-mark.png')} style={{width: 26}} /> : <span style={{width: 22, height: 22, borderRadius: 6, background: '#22c55e', color: '#fff', fontSize: 13, display: 'inline-flex', alignItems: 'center', justifyContent: 'center'}}>✉</span>}{(app as string).toUpperCase()} · maintenant</div>
        <div style={{fontWeight: 700, fontSize: 16, color: C.ink, marginTop: 6}}>{l1}</div><div style={{fontSize: 14, color: '#374151', marginTop: 2}}>{l2}</div></div> : null)}
    {open > 0 ? <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: open, fontFamily: SANS}}>
      <StatusBar time={time} />
      <div style={{position: 'absolute', top: 60, left: 18, display: 'flex', alignItems: 'center', gap: 8, fontFamily: HEAD, fontWeight: 700, fontSize: 18, color: C.ink}}><Img src={staticFile('img/logo-mark.png')} style={{width: 40}} />Espace partenaire</div>
      <div style={{position: 'absolute', top: 120, left: 16, right: 16, borderRadius: 20, padding: 18, background: done ? C.greenL : '#fff7ee', border: `2px solid ${done ? C.green : '#fde4c6'}`}}>
        <div style={{fontFamily: HEAD, fontWeight: 700, fontSize: 21, color: C.ink}}>Nouvelle demande</div>
        <div style={{fontSize: 15, color: C.grey, marginTop: 6}}>Séjour Abidjan Classique<br />12 → 15 déc. · 3 nuits</div>
        {done ? <div style={{display: 'flex', alignItems: 'center', gap: 10, marginTop: 18, fontFamily: HEAD, fontWeight: 700, fontSize: 19, color: C.green, transform: `scale(${pop(t, confirmAt)})`, transformOrigin: '0 50%'}}><Check s={30} />Disponibilité confirmée</div>
          : <div style={{marginTop: 18, height: 54, borderRadius: 14, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: 18, transform: `scale(${t > confirmAt - 0.15 ? 0.95 : 1})`}}>Confirmer la disponibilité</div>}
      </div>
    </div> : null}
  </div>;
};
export const RFAvailable: React.FC<{t: number; t0: number; time: string}> = ({t, t0, time}) => (
  <div style={{position: 'absolute', inset: 0, background: '#fff', fontFamily: SANS}}>
    <StatusBar time={time} />
    <div style={{position: 'absolute', top: 70, left: 16, right: 16, borderRadius: 26, padding: '30px 20px', background: C.greenL, textAlign: 'center', transform: `scale(${pop(t, t0, 0.4)})`}}>
      <div style={{display: 'flex', justifyContent: 'center'}}><Check s={84} /></div>
      <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 27, color: C.green, marginTop: 16, lineHeight: 1.15}}>Votre résidence est disponible</div>
      <div style={{fontSize: 15, color: '#166534', marginTop: 10}}>Séjour Abidjan Classique · 12 → 15 déc.</div>
    </div>
    <div style={{position: 'absolute', top: 400, left: 16, right: 16, height: 60, borderRadius: 16, background: C.or, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: 20, opacity: eOut(prog(t, t0 + 0.6, t0 + 1))}}>Réserver · acompte 30 %</div>
  </div>
);
export const RFPay: React.FC<{t: number; t0: number; tap: number; docs: [number, number, number]; time: string}> = ({t, t0, tap, docs, time}) => {
  const anim = prog(t, tap + 0.25, docs[0] - 0.3); const showDocs = t > docs[0] - 0.4;
  const ring = (t - tap) * 2.2;
  return <div style={{position: 'absolute', inset: 0, background: '#fff', fontFamily: SANS}}>
    <StatusBar time={time} dark={t > tap + 0.2 && !showDocs} />
    {/* 1. choix du paiement */}
    <div style={{position: 'absolute', top: 64, left: 16, right: 16}}>
      <div style={{fontFamily: HEAD, fontWeight: 700, fontSize: 23, color: C.ink}}>Acompte 30 %</div>
      {['Mobile Money', 'Portefeuille ResyFlex'].map((s, i) => <div key={s} style={{marginTop: 12, padding: '16px 16px', borderRadius: 16, border: `2px solid ${i === 0 ? C.or : C.line}`, fontWeight: 600, fontSize: 17, color: C.ink, display: 'flex', alignItems: 'center', gap: 10}}>
        <span style={{width: 18, height: 18, borderRadius: 9, border: `2px solid ${i === 0 ? C.or : '#c9c3bb'}`, background: i === 0 ? C.or : '#fff'}} />{s}</div>)}
      <div style={{marginTop: 20, height: 58, borderRadius: 16, background: t > tap ? C.orD : C.or, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: 19}}>Payer l’acompte</div>
    </div>
    {/* 2. animation « paiement sécurisé » */}
    {t > tap + 0.2 && !showDocs ? <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 42%, #ffb35c 0%, #f28c1b 35%, #8a3d00 100%)', opacity: eOut(prog(t, tap + 0.2, tap + 0.5))}}>
      <svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}>
        {[0, 1, 2].map((i) => <circle key={i} cx={SW / 2} cy={320} r={90 + i * 34} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={3 - i * 0.7} strokeDasharray={`${60 + i * 30} ${40 + i * 20}`} transform={`rotate(${ring * (i % 2 ? -60 : 80) + i * 40} ${SW / 2} 320)`} opacity={0.9 - i * 0.25} />)}
        <g transform={`translate(${SW / 2} 320) scale(${0.6 + 0.4 * eOut(prog(t, tap + 0.4, tap + 1.0))})`}>
          <path d="M0,-74 L60,-50 L60,4 Q56,58 0,80 Q-56,58 -60,4 L-60,-50 Z" fill="rgba(255,255,255,0.18)" stroke="#fff" strokeWidth="6" strokeLinejoin="round" strokeDasharray="420" strokeDashoffset={420 * (1 - eInOut(prog(t, tap + 0.4, tap + 1.4)))} />
          {anim > 0.55 ? <path d="M-26,2 L-6,24 L30,-18" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="90" strokeDashoffset={90 * (1 - eOut(prog(anim, 0.55, 0.75)))} />
            : <g><rect x="-22" y="-8" width="44" height="34" rx="6" fill="#fff" /><path d="M-13,-8 v-10 a13,13 0 0 1 26,0 v10" fill="none" stroke="#fff" strokeWidth="6" /></g>}
        </g>
        {Array.from({length: 18}).map((_, i) => { const a = i * 0.35 + (t - tap) * 0.6, r = 120 + ((i * 37 + (t - tap) * 60) % 160); return <circle key={i} cx={SW / 2 + Math.cos(a) * r} cy={320 + Math.sin(a) * r} r={2 + (i % 3)} fill="#fff" opacity={0.5 + 0.5 * Math.sin(t * 6 + i)} />; })}
      </svg>
      <div style={{position: 'absolute', top: 470, width: SW, textAlign: 'center', color: '#fff', fontFamily: HEAD, fontWeight: 800, fontSize: 28, opacity: eOut(prog(t, tap + 0.8, tap + 1.2))}}>Paiement sécurisé</div>
      <div style={{position: 'absolute', top: 512, width: SW, textAlign: 'center', color: 'rgba(255,255,255,0.9)', fontFamily: SANS, fontSize: 16, opacity: eOut(prog(t, tap + 1.2, tap + 1.6))}}>Acompte conservé par ResyFlex<br />jusqu’à votre arrivée</div>
    </div> : null}
    {/* 3. documents reçus automatiquement */}
    {showDocs ? <div style={{position: 'absolute', inset: 0, background: '#fff7ee', paddingTop: 70, boxSizing: 'border-box'}}>
      <div style={{padding: '0 18px', fontFamily: HEAD, fontWeight: 700, fontSize: 22, color: C.ink}}>Réservation confirmée</div>
      {[['Confirmation de réservation', 'Séjour Abidjan Classique', docs[0]], ['Facture', 'Acompte 30 % · PDF', docs[1]], ['QR Code d’arrivée', 'À présenter à la résidence', docs[2]]].map(([a, b, at], i) => {
        const k = pop(t, at as number, 0.4); return <div key={i} style={{margin: '14px 16px 0', padding: 16, borderRadius: 18, background: '#fff', boxShadow: '0 8px 20px rgba(90,45,10,0.12)', display: 'flex', alignItems: 'center', gap: 14, opacity: t > (at as number) ? 1 : 0, transform: `translateX(${(1 - k) * 120}px) scale(${0.9 + 0.1 * k})`}}>
          <div style={{width: 54, height: 54, borderRadius: 14, background: i === 2 ? '#fff' : '#fde4c6', border: i === 2 ? `2px solid ${C.ink}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, flex: '0 0 auto'}}>{i === 0 ? '✓' : i === 1 ? '🧾' : <QR s={44} />}</div>
          <div style={{flex: 1}}><div style={{fontWeight: 700, fontSize: 16, color: C.ink}}>{a}</div><div style={{fontSize: 13.5, color: C.grey, marginTop: 2}}>{b}</div></div><Check s={26} /></div>; })}
    </div> : null}
  </div>;
};
export const QR: React.FC<{s: number; seed?: number}> = ({s, seed = 7}) => {
  const n = 21, m: boolean[] = []; let x = seed; for (let i = 0; i < n * n; i++) { x = (x * 1103515245 + 12345) & 0x7fffffff; m.push(x % 100 > 52); }
  const fin = (i: number, j: number) => { for (const [a, b] of [[0, 0], [n - 7, 0], [0, n - 7]]) { const di = i - a, dj = j - b; if (di >= 0 && di < 7 && dj >= 0 && dj < 7) { const d = Math.max(Math.abs(di - 3), Math.abs(dj - 3)); return d === 3 || d <= 1 ? 1 : 0; } } return -1; };
  const c = s / n;
  return <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>{Array.from({length: n * n}).map((_, k) => { const i = k % n, j = Math.floor(k / n); const f = fin(i, j); const on = f >= 0 ? f === 1 : m[k]; return on ? <rect key={k} x={i * c} y={j * c} width={c + 0.3} height={c + 0.3} fill="#1b1e27" /> : null; })}</svg>;
};
export const RFQR: React.FC<{time: string}> = ({time}) => (
  <div style={{position: 'absolute', inset: 0, background: '#fff', fontFamily: SANS}}>
    <StatusBar time={time} />
    <div style={{position: 'absolute', top: 64, width: SW, textAlign: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: 21, color: C.ink}}>Mon QR Code d’arrivée</div>
    <div style={{position: 'absolute', top: 120, left: 38, width: 280, height: 280, padding: 14, boxSizing: 'border-box', borderRadius: 20, boxShadow: '0 10px 30px rgba(0,0,0,0.12)', background: '#fff'}}><QR s={252} /></div>
    <div style={{position: 'absolute', top: 430, width: SW, textAlign: 'center', fontSize: 16, color: C.grey}}>Séjour Abidjan Classique<br />12 → 15 décembre</div>
  </div>
);
export const PartnerScan: React.FC<{t: number; t0: number; ok: number; wallet: number; balance: number; time: string}> = ({t, t0, ok, wallet, balance, time}) => {
  const scanY = ((t - t0) % 1.0) / 1.0; const isOk = t > ok;
  return <div style={{position: 'absolute', inset: 0, background: '#16181f', fontFamily: SANS}}>
    <StatusBar time={time} dark />
    <div style={{position: 'absolute', top: 58, left: 18, display: 'flex', alignItems: 'center', gap: 8, fontFamily: HEAD, fontWeight: 700, fontSize: 17, color: '#fff'}}><Img src={staticFile('img/logo-mark.png')} style={{width: 36}} />Espace partenaire · Scanner</div>
    <div style={{position: 'absolute', top: 120, left: 48, width: 260, height: 260, borderRadius: 18, overflow: 'hidden', background: '#2a2d36'}}>
      <div style={{position: 'absolute', left: 30, top: 30, padding: 10, background: '#fff', borderRadius: 10, transform: `rotate(-4deg) scale(${0.95 + 0.05 * Math.sin(t * 2)})`}}><QR s={180} /></div>
      {!isOk ? <div style={{position: 'absolute', left: 0, right: 0, top: scanY * 250, height: 4, background: '#ff5a3d', boxShadow: '0 0 18px #ff5a3d'}} /> : <div style={{position: 'absolute', inset: 0, background: 'rgba(22,163,74,0.45)', opacity: eOut(prog(t, ok, ok + 0.25))}} />}
      {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b], i) => <div key={i} style={{position: 'absolute', left: a ? undefined : 8, right: a ? 8 : undefined, top: b ? undefined : 8, bottom: b ? 8 : undefined, width: 40, height: 40, borderColor: isOk ? '#4ade80' : C.or, borderStyle: 'solid', borderWidth: `${b ? 0 : 5}px ${a ? 5 : 0}px ${b ? 5 : 0}px ${a ? 0 : 5}px`}} />)}
    </div>
    {isOk ? <div style={{position: 'absolute', top: 400, left: 16, right: 16, padding: '14px 16px', borderRadius: 18, background: C.greenL, display: 'flex', alignItems: 'center', gap: 12, transform: `scale(${pop(t, ok)})`}}><Check s={34} /><div style={{fontFamily: HEAD, fontWeight: 700, fontSize: 18, color: C.green}}>Réservation authentifiée</div></div> : null}
    {t > wallet ? <div style={{position: 'absolute', top: 490, left: 16, right: 16, padding: '16px 16px', borderRadius: 18, background: 'linear-gradient(120deg,#f6a24a,#d9700a)', color: '#fff', transform: `scale(${pop(t, wallet)})`}}>
      <div style={{fontSize: 13, opacity: 0.9}}>Portefeuille ResyFlex</div><div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 21, marginTop: 4}}>Acompte débloqué</div><div style={{fontSize: 13, opacity: 0.9, marginTop: 2}}>Retrait possible à tout moment</div></div> : null}
    {t > balance ? <div style={{position: 'absolute', top: 604, left: 16, right: 16, padding: '12px 16px', borderRadius: 16, background: '#fff', display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700, fontSize: 16, color: C.ink, transform: `scale(${pop(t, balance)})`}}><Check s={26} />Solde restant réglé</div> : null}
  </div>;
};
export const RFStay: React.FC<{time: string}> = ({time}) => (
  <div style={{position: 'absolute', inset: 0, background: '#fff', fontFamily: SANS}}>
    <StatusBar time={time} />
    <Img src={staticFile('img/stay.jpg')} style={{position: 'absolute', top: 52, width: SW, height: 300, objectFit: 'cover'}} />
    <div style={{position: 'absolute', top: 372, left: 16, right: 16}}><div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 24, color: C.ink}}>Bon séjour ! 🌴</div><div style={{fontSize: 15, color: C.grey, marginTop: 6}}>Séjour en cours · jusqu’au 15 déc.</div>
      <div style={{marginTop: 16, display: 'flex', alignItems: 'center', gap: 10, fontWeight: 600, fontSize: 16, color: C.green}}><Check s={24} />Réservation confirmée</div></div>
  </div>
);
export const OwnerDash: React.FC<{t: number; t0: number; time: string}> = ({t, t0, time}) => (
  <div style={{position: 'absolute', inset: 0, background: '#f7f5f2', fontFamily: SANS}}>
    <StatusBar time={time} />
    <div style={{position: 'absolute', top: 60, left: 16, display: 'flex', alignItems: 'center', gap: 8, fontFamily: HEAD, fontWeight: 700, fontSize: 18, color: C.ink}}><Img src={staticFile('img/logo-mark.png')} style={{width: 38}} />Tableau de bord</div>
    {[['Réservation terminée', t0], ['Paiement sécurisé', t0 + 0.6], ['Acompte sur le portefeuille', t0 + 1.2]].map(([s, a], i) => <div key={i} style={{position: 'absolute', top: 120 + i * 84, left: 16, right: 16, padding: '16px 16px', borderRadius: 18, background: '#fff', boxShadow: '0 6px 16px rgba(0,0,0,0.06)', display: 'flex', alignItems: 'center', gap: 12, fontWeight: 700, fontSize: 17, color: C.ink, opacity: t > (a as number) ? 1 : 0.0, transform: `scale(${pop(t, a as number)})`}}><Check s={30} />{s}</div>)}
  </div>
);
export {Cross};
