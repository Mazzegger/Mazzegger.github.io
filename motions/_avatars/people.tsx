// Personnages en illustration vectorielle (buste) : expressions interpolées, clignements, gestes.
import React from 'react';
import {clamp, lerp, prog, eInOut} from './kit';
import LOGO from './logo_mark_shapes.json';

export type Mood = 'neutral' | 'smile' | 'happy' | 'worried' | 'sad' | 'frustrated' | 'angry' | 'surprised' | 'suspicious';
type MP = {bt: number; by: number; mc: number; mo: number; mw: number; wavy: number; asym: number; blush: number};
const MOODS: Record<Mood, MP> = {
  neutral: {bt: 0, by: 0, mc: 0.12, mo: 0, mw: 24, wavy: 0, asym: 0, blush: 0},
  smile: {bt: -0.1, by: -3, mc: 0.6, mo: 0, mw: 32, wavy: 0, asym: 0, blush: 0.4},
  happy: {bt: -0.15, by: -7, mc: 0.75, mo: 0.75, mw: 36, wavy: 0, asym: 0, blush: 0.7},
  worried: {bt: -0.9, by: -6, mc: -0.1, mo: 0, mw: 20, wavy: 1, asym: 0, blush: 0},
  sad: {bt: -1, by: -3, mc: -0.6, mo: 0, mw: 24, wavy: 0, asym: 0, blush: 0},
  frustrated: {bt: 0.95, by: 4, mc: -0.45, mo: 0, mw: 26, wavy: 0, asym: 0, blush: 0},
  angry: {bt: 1.15, by: 6, mc: -0.35, mo: 0.4, mw: 26, wavy: 0, asym: 0, blush: 0},
  surprised: {bt: -0.3, by: -14, mc: 0, mo: 0.85, mw: 15, wavy: 0, asym: 0, blush: 0},
  suspicious: {bt: 0.55, by: 2, mc: -0.12, mo: 0, mw: 20, wavy: 0, asym: 1, blush: 0},
};
// une suite d'humeurs dans le temps : [[t, humeur], ...] -> paramètres lissés
export const moodAt = (keys: [number, Mood][], t: number, d = 0.28): MP => {
  let cur = MOODS[keys[0][1]];
  for (let i = 1; i < keys.length; i++) {
    const [tk, m] = keys[i]; if (t < tk) break;
    const k = eInOut(prog(t, tk, tk + d)); const nx = MOODS[m];
    cur = Object.fromEntries(Object.keys(cur).map((p) => [p, lerp((cur as any)[p], (nx as any)[p], k)])) as MP;
  }
  return cur;
};
export const blinkAt = (t: number, seed = 0) => { const per = 3.1 + (seed % 3) * 0.37; const ph = ((t + seed * 1.7) % per) / per; const k = Math.abs(ph - 0.97) / 0.03; return k < 1 ? Math.max(0.08, k) : 1; };

// gestes : épaule -> coude (contrôle) -> main
export type Pose = 'none' | 'phoneEar' | 'headHand' | 'thumb' | 'wave' | 'present' | 'give' | 'hold' | 'chin';
const POSES: Record<Pose, {c: [number, number]; h: [number, number]}> = {
  none: {c: [345, 470], h: [330, 560]},
  phoneEar: {c: [372, 300], h: [292, 206]},
  headHand: {c: [372, 250], h: [246, 118]},
  thumb: {c: [360, 360], h: [326, 286]},
  wave: {c: [372, 300], h: [336, 186]},
  present: {c: [356, 400], h: [292, 330]},
  give: {c: [360, 392], h: [352, 322]},
  hold: {c: [350, 420], h: [268, 380]},
  chin: {c: [360, 360], h: [232, 292]},
};
export const poseAt = (keys: [number, Pose][], t: number, d = 0.35) => {
  let c = POSES[keys[0][1]].c, h = POSES[keys[0][1]].h, cur: Pose = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [tk, p] = keys[i]; if (t < tk) break; const k = eInOut(prog(t, tk, tk + d));
    c = [lerp(c[0], POSES[p].c[0], k), lerp(c[1], POSES[p].c[1], k)]; h = [lerp(h[0], POSES[p].h[0], k), lerp(h[1], POSES[p].h[1], k)]; cur = k > 0.5 ? p : cur;
  }
  return {c, h, p: cur};
};

export type Outfit = 'orange' | 'white' | 'black'; export type Top = 'polo' | 'tee';
export type Who = 'traveler' | 'owner' | 'manager' | 'partner' | 'qa';
const LOOK: Record<Who, {skin: string; skinD: string; shirt: string; shirtD: string; hair: string}> = {
  traveler: {skin: '#8a5636', skinD: '#6e4128', shirt: '#2f6fde', shirtD: '#2557b3', hair: '#1a110b'},
  owner: {skin: '#6b4029', skinD: '#55311f', shirt: '#7b8794', shirtD: '#5f6a76', hair: '#2b2b2b'},
  manager: {skin: '#9a6040', skinD: '#7c4a2f', shirt: '#f28c1b', shirtD: '#d26f06', hair: '#1a110b'},
  partner: {skin: '#6b4029', skinD: '#55311f', shirt: '#2c3e66', shirtD: '#1f2d4d', hair: '#2b2b2b'},
  qa: {skin: '#5f3a25', skinD: '#472a1a', shirt: '#1d1f24', shirtD: '#0e0f12', hair: '#0c0806'},
};

export const Person: React.FC<{who: Who; m: MP; blink?: number; look?: [number, number]; pose?: {c: [number, number]; h: [number, number]; p: Pose}; sweat?: number; size?: number; flip?: boolean; style?: React.CSSProperties; dim?: number; outfit?: Outfit; top?: Top}> =
  ({who, m, blink = 1, look = [0, 0], pose, sweat = 0, size = 400, flip = false, style, dim = 0, outfit = 'orange', top = 'polo'}) => {
    if (who === 'qa') return <QaAvatar m={m} blink={blink} look={look} pose={pose} size={size} flip={flip} style={style} outfit={outfit} top={top} />;
    const L = LOOK[who]; const id = who + (flip ? 'f' : '');
    const by = 150 + m.by, iy = by + m.bt * 9, oy = by - m.bt * 9;
    const eyeRy = 18 * blink, lx = look[0] * 6, ly = look[1] * 5;
    const mx = 200, my = 258, mw = m.mw;
    let mouth: React.ReactNode;
    if (m.mo > 0.06 && m.mc > 0.3) { // grand sourire ouvert
      const top = my + m.mc * 8, bot = my + m.mc * 14 + m.mo * 40;
      mouth = <g><path d={`M${mx - mw},${my} Q${mx},${top} ${mx + mw},${my} Q${mx},${bot} ${mx - mw},${my} Z`} fill="#3b1408" />
        <clipPath id={'mc' + id}><path d={`M${mx - mw},${my} Q${mx},${top} ${mx + mw},${my} Q${mx},${bot} ${mx - mw},${my} Z`} /></clipPath>
        <rect x={mx - mw} y={my - 4} width={mw * 2} height={12} fill="#fff" clipPath={`url(#mc${id})`} /><ellipse cx={mx} cy={bot - 6} rx={mw * 0.45} ry={8} fill="#d9534f" clipPath={`url(#mc${id})`} /></g>;
    } else if (m.mo > 0.06) { // bouche ouverte (surprise, colère)
      mouth = <ellipse cx={mx} cy={my + 6} rx={mw * 0.9} ry={4 + m.mo * 16} fill="#3b1408" />;
    } else if (m.wavy > 0.5) {
      mouth = <path d={`M${mx - mw},${my + 4} q${mw / 2},-7 ${mw},0 t${mw},0`} fill="none" stroke="#3b1408" strokeWidth="7" strokeLinecap="round" />;
    } else {
      mouth = <path d={`M${mx - mw},${my} Q${mx},${my + m.mc * 40} ${mx + mw},${my}`} fill="none" stroke="#3b1408" strokeWidth="7" strokeLinecap="round" />;
    }
    const sleeve = pose && pose.p !== 'none' ? <g>
      <path d={`M300,${380} Q${pose.c[0]},${pose.c[1]} ${pose.h[0]},${pose.h[1]}`} fill="none" stroke={L.shirt} strokeWidth="50" strokeLinecap="round" />
      <path d={`M300,${380} Q${pose.c[0]},${pose.c[1]} ${pose.h[0]},${pose.h[1]}`} fill="none" stroke={L.shirtD} strokeWidth="50" strokeLinecap="round" opacity="0.25" strokeDasharray="1 200" />
      {pose.p === 'phoneEar' ? <rect x={pose.h[0] - 18} y={pose.h[1] - 50} width="30" height="64" rx="7" fill="#20232c" transform={`rotate(-12 ${pose.h[0]} ${pose.h[1]})`} /> : null}
      {pose.p === 'present' || pose.p === 'hold' ? <g transform={`translate(${pose.h[0] - 40},${pose.h[1] - 92})`}><rect width="62" height="118" rx="10" fill="#20232c" /><rect x="5" y="6" width="52" height="104" rx="7" fill="#fff" />
        {pose.p === 'present' ? <g>{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={12 + (i % 3) * 13} y={40 + Math.floor(i / 3) * 13} width="10" height="10" fill="#1b1e27" />)}<rect x="12" y="66" width="36" height="10" fill="#1b1e27" /></g> : null}</g> : null}
      {pose.p === 'give' ? <g transform={`translate(${pose.h[0] + 4},${pose.h[1] + 6}) rotate(20)`}><circle r="16" fill="none" stroke="#f6c344" strokeWidth="6" /><rect x="10" y="-4" width="42" height="9" rx="3" fill="#f6c344" /><rect x="40" y="4" width="7" height="10" fill="#f6c344" /><rect x="30" y="4" width="6" height="8" fill="#f6c344" /></g> : null}
      {pose.p === 'thumb' ? <g>
        {/* pouce levé : poing de profil, doigts repliés, pouce vers le haut sur le côté */}
        <rect x={pose.h[0] - 30} y={pose.h[1] - 20} width="60" height="48" rx="16" fill={L.skin} />
        <rect x={pose.h[0] - 30} y={pose.h[1] - 66} width="22" height="56" rx="11" fill={L.skin} transform={`rotate(-14 ${pose.h[0] - 19} ${pose.h[1] - 14})`} />
        {[-6, 6, 18].map((dy) => <path key={dy} d={`M${pose.h[0] - 4},${pose.h[1] + dy} L${pose.h[0] + 26},${pose.h[1] + dy}`} stroke={L.skinD} strokeWidth="3.5" strokeLinecap="round" />)}
      </g> : <circle cx={pose.h[0]} cy={pose.h[1]} r="26" fill={L.skin} />}
    </g> : null;
    return <svg width={size} height={size * 1.15} viewBox="0 0 400 460" style={{overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined, filter: dim ? `brightness(${1 - dim})` : undefined, ...style}}>
      <defs>
        <radialGradient id={'sk' + id} cx="0.4" cy="0.35" r="0.75"><stop offset="0" stopColor={L.skin} /><stop offset="1" stopColor={L.skinD} /></radialGradient>
        <linearGradient id={'sh' + id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={L.shirt} /><stop offset="1" stopColor={L.shirtD} /></linearGradient>
        {who === 'manager' ? <pattern id={'pt' + id} width="26" height="26" patternUnits="userSpaceOnUse"><rect width="26" height="26" fill="#e2531b" /><circle cx="7" cy="7" r="4" fill="#ffc94a" /><circle cx="20" cy="19" r="3" fill="#2a9d8f" /></pattern> : null}
      </defs>
      {/* cou, buste */}
      <rect x="170" y="250" width="60" height="90" rx="22" fill={L.skinD} />
      <path d="M50,470 C52,368 108,322 200,320 C292,322 348,368 350,470 Z" fill={who === 'manager' ? `url(#pt${id})` : `url(#sh${id})`} />
      {who === 'traveler' ? <path d="M160,322 L200,372 L240,322 Z" fill="#f4f1ec" /> : null}
      {who === 'partner' ? <><path d="M160,322 L200,368 L240,322 Z" fill="#f4f1ec" /><path d="M193,346 L207,346 L212,420 L200,434 L188,420 Z" fill="#f28c1b" /></> : null}
      {who === 'qa' ? <><path d="M166,322 L200,372 L234,322 Z" fill={L.skinD} />
        <path d="M150,318 L200,368 L184,400 L140,342 Z" fill="#2a2c33" stroke="#3a3d45" strokeWidth="2" strokeLinejoin="round" /><path d="M250,318 L200,368 L216,400 L260,342 Z" fill="#2a2c33" stroke="#3a3d45" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="200" cy="404" r="4.5" fill="#3d4048" /><circle cx="200" cy="440" r="4.5" fill="#3d4048" />
        <rect x="236" y="386" width="64" height="42" rx="7" fill="#fff" /><rect x="243" y="393" width="17" height="17" rx="3" fill="#f28c1b" /><rect x="264" y="395" width="28" height="5" rx="2" fill="#9ca3af" /><rect x="264" y="405" width="20" height="5" rx="2" fill="#cbd5e1" /><rect x="243" y="416" width="49" height="5" rx="2" fill="#f28c1b" /></> : null}
      {who === 'owner' ? <path d="M168,322 L200,362 L232,322 Z" fill="#5f6a76" /> : null}
      {who === 'manager' ? <path d="M150,326 Q200,356 250,326" fill="none" stroke="#ffc94a" strokeWidth="8" /> : null}
      {/* oreilles, tête */}
      <ellipse cx="116" cy="192" rx="15" ry="23" fill={L.skinD} /><ellipse cx="284" cy="192" rx="15" ry="23" fill={L.skinD} />
      {who === 'manager' ? <><circle cx="116" cy="220" r="7" fill="#f6c344" /><circle cx="284" cy="220" r="7" fill="#f6c344" /></> : null}
      <ellipse cx="200" cy={who === 'qa' ? 184 : 182} rx={who === 'qa' ? 82 : 86} ry={who === 'qa' ? 104 : 98} fill={`url(#sk${id})`} />
      {/* cheveux / coiffe / barbe */}
      {who === 'qa' ? <><path d="M125,152 C120,96 156,74 200,74 C246,74 280,96 275,152 C268,128 250,114 200,112 C152,114 132,128 125,152 Z" fill={L.hair} /><path d="M124,140 C140,118 168,110 200,110 C232,110 260,118 276,140" fill="none" stroke="#2a1d15" strokeWidth="3" opacity="0.6" /></> : null}
      {who === 'traveler' ? <path d="M114,172 C108,98 150,70 200,70 C254,70 294,98 286,172 C280,140 262,116 200,114 C142,116 122,140 114,172 Z" fill={L.hair} /> : null}
      {who === 'owner' || who === 'partner' ? <><path d="M116,160 C112,104 150,82 200,82 C252,82 290,104 284,160 C274,134 258,120 200,118 C142,120 126,134 116,160 Z" fill="#3a3a3a" />
        <path d="M126,206 C130,272 168,290 200,290 C232,290 270,272 274,206 C262,246 238,258 200,258 C162,258 138,246 126,206 Z" fill="#2b2b2b" /><path d="M170,240 Q200,228 230,240 Q200,246 170,240 Z" fill="#2b2b2b" /></> : null}
      {who === 'manager' ? <><path d="M104,178 C88,82 148,36 204,40 C272,44 314,88 296,178 C282,128 250,104 200,104 C150,104 118,128 104,178 Z" fill={`url(#pt${id})`} /><ellipse cx="236" cy="44" rx="40" ry="26" fill={`url(#pt${id})`} /></> : null}
      {who === 'qa' ? <g fill="#120c08">
        <path d="M121,178 C120,240 152,296 200,300 C248,296 280,240 279,178 C276,212 266,232 250,242 C236,250 222,266 200,266 C178,266 164,250 150,242 C134,232 124,212 121,178 Z" />
        <path d="M164,247 Q182,236 200,240 Q218,236 236,247 Q220,254 200,251 Q180,254 164,247 Z" />
        <path d="M121,180 L122,154 L129,156 Z M279,180 L278,154 L271,156 Z" /></g> : null}
      {/* joues */}
      <ellipse cx="150" cy="226" rx="20" ry="11" fill="#ff7a6b" opacity={m.blush * 0.35} /><ellipse cx="250" cy="226" rx="20" ry="11" fill="#ff7a6b" opacity={m.blush * 0.35} />
      {/* yeux */}
      {[168, 232].map((x) => <g key={x}><ellipse cx={x} cy={190} rx="16" ry={eyeRy} fill="#fff" />{blink > 0.3 ? <><circle cx={x + lx} cy={191 + ly} r="8.5" fill="#24140c" /><circle cx={x + lx + 3} cy={187 + ly} r="2.8" fill="#fff" /></> : null}</g>)}
      {who === 'qa' && blink > 0.3 ? <g>{[168, 232].map((x) => <path key={x} d={`M${x - 18},${190 - 2} Q${x},${172} ${x + 18},${190 - 2} L${x + 18},${178} L${x - 18},${178} Z`} fill={L.skin} />)}
        {[168, 232].map((x) => <path key={'l' + x} d={`M${x - 17},${188} Q${x},${176} ${x + 17},${188}`} fill="none" stroke="#1a0f09" strokeWidth="3.5" strokeLinecap="round" />)}</g> : null}
      {/* sourcils */}
      <path d={`M146,${oy} Q165,${(oy + iy) / 2 - 5} 184,${iy}`} fill="none" stroke="#1a110b" strokeWidth={who === 'qa' ? 11 : 9} strokeLinecap="round" />
      <path d={`M216,${iy - m.asym * 12} Q235,${(oy + iy) / 2 - 5 - m.asym * 14} 254,${oy - m.asym * 16}`} fill="none" stroke="#1a110b" strokeWidth={who === 'qa' ? 11 : 9} strokeLinecap="round" />
      {/* nez, bouche */}
      <path d="M200,204 Q188,230 198,234 Q206,236 212,230" fill="none" stroke={L.skinD} strokeWidth="6" strokeLinecap="round" />
      {who === 'qa' && m.mo < 0.06 ? <ellipse cx={mx} cy={my + 8 + m.mc * 12} rx={Math.max(14, mw * 0.62)} ry={6} fill="#4e2a1f" /> : null}
      {mouth}
      {/* goutte de stress */}
      {sweat > 0 ? <path d="M292,118 q-12,22 0,30 q12,-8 0,-30 Z" fill="#7cc4ff" opacity={sweat} transform={`translate(0 ${(1 - sweat) * -10})`} /> : null}
      {sleeve}
    </svg>;
  };

// médaillon de l'avatar du Responsable Qualité (tête seule, dans un cercle)
export const AvatarHead: React.FC<{d: number; ring?: string; mood?: Mood}> = ({d, ring = '#f28c1b', mood = 'smile'}) => {
  const k = d / 300;
  return <div style={{position: 'relative', width: d, height: d, borderRadius: '50%', overflow: 'hidden', background: 'linear-gradient(160deg,#fff3e3,#ffd9ae)', boxShadow: `0 0 0 ${Math.max(2, d * 0.05)}px ${ring}`, flex: '0 0 auto'}}>
    <div style={{position: 'absolute', left: -50 * k, top: -30 * k}}><Person who="qa" m={moodAt([[0, mood]], 1)} size={400 * k} /></div>
  </div>;
};

// ================================================================== avatar du Responsable Qualité, style « Bitmoji » (volumes lisses, grosse tête)
const QaAvatar: React.FC<{m: MP; blink: number; look: [number, number]; pose?: {c: [number, number]; h: [number, number]; p: Pose}; size: number; flip: boolean; style?: React.CSSProperties; outfit: Outfit; top: Top}> = ({m, blink, look, pose, size, flip, style, outfit, top}) => {
  const id = 'qab' + (flip ? 'f' : '') + outfit + top;
  const SK = '#a3673f', SKL = '#c4865a', SKD = '#6e3f24', HAIR = '#15100d', BEARD = '#1b130e';
  const O = OUTFITS[outfit];
  const lx = look[0] * 7, ly = look[1] * 5;
  const by = m.by * 1.1, bt = m.bt;
  const eyeK = Math.max(0.06, blink);
  const brow = (x: number, side: number) => { // sourcil épais, arqué, effilé vers l'extérieur
    const lift = by - (side > 0 ? m.asym * 12 : 0); const tin = bt * 8, tout = -bt * 8;
    const xi = x - side * 30, xm = x + side * 2, xo = x + side * 34;
    return <path d={`M${xi},${156 + lift + tin} C${xi + side * 4},${140 + lift + tin} ${xm},${130 + lift} ${xo},${144 + lift + tout} C${xm},${140 + lift} ${xi + side * 8},${148 + lift + tin} ${xi},${160 + lift + tin} Z`} fill={HAIR} stroke={HAIR} strokeWidth="5" strokeLinejoin="round" />;
  };
  const eye = (x: number) => <g key={x}>
    <g transform={`translate(${x} 188) scale(1 ${eyeK}) translate(${-x} -188)`}>
      <path d={`M${x - 30},189 Q${x},162 ${x + 30},187 Q${x},210 ${x - 30},189 Z`} fill="#fff" />
      <clipPath id={`${id}e${x}`}><path d={`M${x - 30},189 Q${x},162 ${x + 30},187 Q${x},210 ${x - 30},189 Z`} /></clipPath>
      <g clipPath={`url(#${id}e${x})`}>
        <circle cx={x + lx} cy={188 + ly} r="15" fill={`url(#${id}ir)`} /><circle cx={x + lx} cy={188 + ly} r="7" fill="#120804" />
        <circle cx={x + lx + 5} cy={182 + ly} r="4.5" fill="#fff" opacity="0.95" /><circle cx={x + lx - 5} cy={194 + ly} r="2" fill="#fff" opacity="0.6" />
        <path d={`M${x - 32},170 L${x + 32},170 L${x + 32},184 Q${x},168 ${x - 32},186 Z`} fill="rgba(60,30,15,0.25)" />
      </g>
    </g>
    <path d={`M${x - 32},190 Q${x},${188 - 28 * eyeK} ${x + 32},187`} fill="none" stroke="#1a0d07" strokeWidth="5" strokeLinecap="round" />
    <path d={`M${x - 22},${200 + 4 * (1 - eyeK)} Q${x},${206} ${x + 22},${199}`} fill="none" stroke={SKD} strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
  </g>;
  // bouche
  const my = 290, mw = 20 + m.mw * 0.4; let mouth: React.ReactNode;
  if (m.mo > 0.06 && m.mc > 0.3) {
    const bot = my + 10 + m.mo * 30;
    mouth = <g><path d={`M${200 - mw - 6},${my} Q200,${my + 6} ${200 + mw + 6},${my} Q200,${bot + 6} ${200 - mw - 6},${my} Z`} fill="#3a120a" />
      <clipPath id={`${id}m`}><path d={`M${200 - mw - 6},${my} Q200,${my + 6} ${200 + mw + 6},${my} Q200,${bot + 6} ${200 - mw - 6},${my} Z`} /></clipPath>
      <rect x={200 - mw - 6} y={my} width={(mw + 6) * 2} height="11" fill="#fdfbf7" clipPath={`url(#${id}m)`} /><ellipse cx="200" cy={bot} rx={mw * 0.5} ry="7" fill="#c0504a" clipPath={`url(#${id}m)`} /></g>;
  } else if (m.mo > 0.06) {
    mouth = <ellipse cx="200" cy={my + 6} rx={mw * 0.55} ry={5 + m.mo * 12} fill="#3a120a" />;
  } else {
    mouth = <g><path d={`M${200 - mw},${my + 4} Q200,${my + 15 + m.mc * 8} ${200 + mw},${my + 4} Q200,${my + 9 + m.mc * 6} ${200 - mw},${my + 4} Z`} fill="#6b3524" />
      <path d={`M${200 - mw - 3},${my + 1 - m.mc * 2} Q200,${my + 6 + m.mc * 12} ${200 + mw + 3},${my + 1 - m.mc * 2}`} fill="none" stroke="#2e140b" strokeWidth="4.5" strokeLinecap="round" /></g>;
  }
  const arm = pose && pose.p !== 'none' ? <g>
    <path d={`M300,392 Q${pose.c[0]},${pose.c[1]} ${pose.h[0]},${pose.h[1]}`} fill="none" stroke={O.sleeve} strokeWidth="56" strokeLinecap="round" />
    {pose.p === 'hold' || pose.p === 'present' ? <g transform={`translate(${pose.h[0] - 42},${pose.h[1] - 96})`}><rect width="64" height="122" rx="12" fill="#1c1e24" /><rect x="5" y="6" width="54" height="108" rx="8" fill="#fff" /><rect x="12" y="16" width="40" height="8" rx="3" fill="#f28c1b" /></g> : null}
    {pose.p === 'thumb' ? <g><rect x={pose.h[0] - 32} y={pose.h[1] - 22} width="64" height="52" rx="18" fill={`url(#${id}hd)`} />
      <rect x={pose.h[0] - 32} y={pose.h[1] - 70} width="24" height="58" rx="12" fill={`url(#${id}hd)`} transform={`rotate(-14 ${pose.h[0] - 20} ${pose.h[1] - 16})`} />
      {[-6, 7, 20].map((d) => <path key={d} d={`M${pose.h[0] - 4},${pose.h[1] + d} L${pose.h[0] + 26},${pose.h[1] + d}`} stroke={SKD} strokeWidth="3.5" strokeLinecap="round" />)}</g>
      : <ellipse cx={pose.h[0]} cy={pose.h[1]} rx="30" ry="28" fill={`url(#${id}hd)`} />}
  </g> : null;
  return <svg width={size} height={size * 1.15} viewBox="0 0 400 460" style={{overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined, ...style}}>
    <defs>
      <radialGradient id={`${id}sk`} cx="0.42" cy="0.36" r="0.72"><stop offset="0" stopColor={SKL} /><stop offset="0.55" stopColor={SK} /><stop offset="1" stopColor={SKD} /></radialGradient>
      <radialGradient id={`${id}hd`} cx="0.4" cy="0.35" r="0.8"><stop offset="0" stopColor={SKL} /><stop offset="1" stopColor={SK} /></radialGradient>
      <radialGradient id={`${id}ir`} cx="0.45" cy="0.4" r="0.6"><stop offset="0" stopColor="#9a5a2a" /><stop offset="0.7" stopColor="#5a2e14" /><stop offset="1" stopColor="#2c1408" /></radialGradient>
      <linearGradient id={`${id}sh`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={O.top} /><stop offset="1" stopColor={O.bottom} /></linearGradient>
      <linearGradient id={`${id}sl`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#30323a" /><stop offset="1" stopColor="#16171b" /></linearGradient>
      <linearGradient id={`${id}fd`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a1411" /><stop offset="1" stopColor="#3a2a22" stopOpacity="0.5" /></linearGradient>
      <pattern id={`${id}cu`} width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill={HAIR} /><circle cx="3" cy="3" r="1.7" fill="#2b221d" /><circle cx="7.5" cy="7" r="1.4" fill="#2b221d" /></pattern>
      <filter id={`${id}soft`}><feGaussianBlur stdDeviation="6" /></filter>
    </defs>
    {/* buste : polo ou t-shirt (orange, blanc ou noir) avec le logo ResyFlex sur la poitrine */}
    <rect x="158" y="270" width="84" height="92" rx="30" fill={SKD} />
    <path d="M36,470 C40,384 98,344 200,342 C302,344 360,384 364,470 Z" fill={`url(#${id}sh)`} />
    {top === 'polo' ? <>
      <path d="M170,340 L200,378 L230,340 Z" fill={SKD} />
      <path d="M146,332 L200,378 L182,408 L132,354 Z" fill={O.collar} stroke={O.edge} strokeWidth="2" strokeLinejoin="round" /><path d="M254,332 L200,378 L218,408 L268,354 Z" fill={O.collar} stroke={O.edge} strokeWidth="2" strokeLinejoin="round" />
      <path d="M200,378 L200,420" stroke={O.edge} strokeWidth="3" /><circle cx="200" cy="392" r="4" fill={O.edge} /><circle cx="200" cy="410" r="4" fill={O.edge} />
    </> : <path d="M160,342 Q200,372 240,342" fill="none" stroke={O.collar} strokeWidth="12" strokeLinecap="round" />}
    <path d="M70,420 Q120,380 160,372" fill="none" stroke="#fff" strokeWidth="6" opacity="0.07" strokeLinecap="round" />
    <g transform={`translate(${top === 'polo' ? 118 : 200} ${top === 'polo' ? 408 : 404}) scale(${flip ? -1 : 1} 1)`}>
      {(LOGO as any).pieces.map((pc: [number, number][], i: number) => <path key={i} d={pc.map(([px, py], j) => `${j ? 'L' : 'M'}${(px * (top === 'polo' ? 11 : 13)).toFixed(1)},${(-py * (top === 'polo' ? 11 : 13)).toFixed(1)}`).join(' ') + 'Z'} fill={O.mark} />)}
      <text x="0" y={top === 'polo' ? 40 : 44} textAnchor="middle" fontFamily="Poppins" fontWeight="800" fontSize={top === 'polo' ? 21 : 24}><tspan fill={O.resy}>Resy</tspan><tspan fill={O.flex}>Flex</tspan></text>
    </g>
    {/* oreilles */}
    {[[80, 1], [320, -1]].map(([x, s]) => <g key={x}><ellipse cx={x} cy="206" rx="22" ry="32" fill={`url(#${id}hd)`} /><path d={`M${x + s * 6},188 Q${x - s * 8},206 ${x + s * 4},226`} fill="none" stroke={SKD} strokeWidth="5" strokeLinecap="round" opacity="0.7" /></g>)}
    {/* tête */}
    <path d="M200,46 C270,46 320,88 323,160 C326,218 318,264 296,296 C274,326 240,342 200,342 C160,342 126,326 104,296 C82,264 74,218 77,160 C80,88 130,46 200,46 Z" fill={`url(#${id}sk)`} />
    <ellipse cx="200" cy="120" rx="70" ry="30" fill="#fff" opacity="0.08" />
    <ellipse cx="130" cy="236" rx="26" ry="16" fill="#fff" opacity="0.07" /><ellipse cx="270" cy="236" rx="26" ry="16" fill="#fff" opacity="0.07" />
    <ellipse cx="135" cy="246" rx="24" ry="14" fill="#e07a5f" opacity={m.blush * 0.12} /><ellipse cx="265" cy="246" rx="24" ry="14" fill="#e07a5f" opacity={m.blush * 0.12} />
    {/* cheveux : dessus court bouclé, contour net, côtés dégradés */}
    <path d="M82,160 C80,122 86,96 98,82 L100,150 Z M318,160 C320,122 314,96 302,82 L300,150 Z" fill={`url(#${id}fd)`} opacity="0.9" />
    <path d="M90,128 C90,64 136,30 200,30 C264,30 310,64 310,128 L298,120 C296,112 290,108 282,106 L118,106 C110,108 104,112 102,120 Z" fill={`url(#${id}cu)`} />
    <path d="M118,106 L282,106" stroke="#0b0807" strokeWidth="3" />
    <path d="M102,120 L96,152 L104,150 Z M298,120 L304,152 L296,150 Z" fill={HAIR} />
    {/* barbe : liseré le long de la mâchoire */}
    <path d="M84,196 C86,258 108,300 140,322 C162,336 182,342 200,342 C218,342 238,336 260,322 C292,300 314,258 316,196" fill="none" stroke={BEARD} strokeWidth="8" strokeLinecap="round" opacity="0.85" />
    <path d="M84,196 C86,258 108,300 140,322 C162,336 182,342 200,342 C218,342 238,336 260,322 C292,300 314,258 316,196" fill="none" stroke={BEARD} strokeWidth="18" strokeLinecap="round" opacity="0.12" />
    {/* nez */}
    <path d="M190,206 Q186,234 172,250 Q186,264 200,260 Q214,264 228,250 Q214,234 210,206" fill={SKD} opacity="0.35" />
    <path d="M196,210 Q194,236 190,248" fill="none" stroke="#fff" strokeWidth="4" opacity="0.12" strokeLinecap="round" />
    <ellipse cx="187" cy="252" rx="6" ry="3.5" fill="#3a1d10" opacity="0.7" /><ellipse cx="213" cy="252" rx="6" ry="3.5" fill="#3a1d10" opacity="0.7" />
    {/* yeux, sourcils */}
    {eye(152)}{eye(248)}
    {brow(152, -1)}{brow(248, 1)}
    {/* moustache fine + bouc */}
    {mouth}
    <path d="M166,281 Q200,266 234,281 Q236,287 230,287 Q200,276 170,287 Q164,287 166,281 Z" fill={BEARD} />
    <path d="M166,281 Q160,290 162,298 L168,296 Q166,290 170,286 Z M234,281 Q240,290 238,298 L232,296 Q234,290 230,286 Z" fill={BEARD} />
    <path d={`M188,${306 + m.mo * 26} Q200,${312 + m.mo * 26} 212,${306 + m.mo * 26} L216,334 Q200,342 184,334 Z`} fill={BEARD} />
    {arm}
  </svg>;
};

// tenues du Responsable Qualité : la couleur du logo s'adapte au vêtement
const OUTFITS: Record<Outfit, {top: string; bottom: string; sleeve: string; collar: string; edge: string; mark: string; resy: string; flex: string}> = {
  orange: {top: '#f79a35', bottom: '#d8700a', sleeve: '#e98420', collar: '#f6a54e', edge: '#c96a08', mark: '#ffffff', resy: '#ffffff', flex: '#fff3e0'},
  white: {top: '#ffffff', bottom: '#dcd6cd', sleeve: '#efebe5', collar: '#f7f4ef', edge: '#cfc8bd', mark: '#f28c1b', resy: '#1b1e27', flex: '#f28c1b'},
  black: {top: '#30323a', bottom: '#0d0e11', sleeve: '#23252b', collar: '#2c2e35', edge: '#454851', mark: '#f28c1b', resy: '#ffffff', flex: '#f28c1b'},
};
