// Personnages en illustration vectorielle (buste) : expressions interpolées, clignements, gestes.
import React from 'react';
import {clamp, lerp, prog, eInOut} from './kit';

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

export type Who = 'traveler' | 'owner' | 'manager' | 'partner' | 'qa';
const LOOK: Record<Who, {skin: string; skinD: string; shirt: string; shirtD: string; hair: string}> = {
  traveler: {skin: '#8a5636', skinD: '#6e4128', shirt: '#2f6fde', shirtD: '#2557b3', hair: '#1a110b'},
  owner: {skin: '#6b4029', skinD: '#55311f', shirt: '#7b8794', shirtD: '#5f6a76', hair: '#2b2b2b'},
  manager: {skin: '#9a6040', skinD: '#7c4a2f', shirt: '#f28c1b', shirtD: '#d26f06', hair: '#1a110b'},
  partner: {skin: '#6b4029', skinD: '#55311f', shirt: '#2c3e66', shirtD: '#1f2d4d', hair: '#2b2b2b'},
  qa: {skin: '#7a4a2e', skinD: '#5f3720', shirt: '#f28c1b', shirtD: '#d26f06', hair: '#1a110b'},
};

export const Person: React.FC<{who: Who; m: MP; blink?: number; look?: [number, number]; pose?: {c: [number, number]; h: [number, number]; p: Pose}; sweat?: number; size?: number; flip?: boolean; style?: React.CSSProperties; dim?: number}> =
  ({who, m, blink = 1, look = [0, 0], pose, sweat = 0, size = 400, flip = false, style, dim = 0}) => {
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
      <circle cx={pose.h[0]} cy={pose.h[1]} r="26" fill={L.skin} />
      {pose.p === 'thumb' ? <rect x={pose.h[0] - 9} y={pose.h[1] - 54} width="18" height="38" rx="9" fill={L.skin} /> : null}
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
      {who === 'qa' ? <><path d="M168,320 L200,350 L176,368 Z M232,320 L200,350 L224,368 Z" fill="#fff" /><rect x="228" y="382" width="62" height="40" rx="7" fill="#fff" /><rect x="236" y="390" width="16" height="16" rx="3" fill="#f28c1b" /><rect x="256" y="392" width="26" height="5" rx="2" fill="#9ca3af" /><rect x="256" y="402" width="20" height="5" rx="2" fill="#cbd5e1" /></> : null}
      {who === 'owner' ? <path d="M168,322 L200,362 L232,322 Z" fill="#5f6a76" /> : null}
      {who === 'manager' ? <path d="M150,326 Q200,356 250,326" fill="none" stroke="#ffc94a" strokeWidth="8" /> : null}
      {/* oreilles, tête */}
      <ellipse cx="116" cy="192" rx="15" ry="23" fill={L.skinD} /><ellipse cx="284" cy="192" rx="15" ry="23" fill={L.skinD} />
      {who === 'manager' ? <><circle cx="116" cy="220" r="7" fill="#f6c344" /><circle cx="284" cy="220" r="7" fill="#f6c344" /></> : null}
      <ellipse cx="200" cy="182" rx="86" ry="98" fill={`url(#sk${id})`} />
      {/* cheveux / coiffe / barbe */}
      {who === 'traveler' || who === 'qa' ? <path d="M114,172 C108,98 150,70 200,70 C254,70 294,98 286,172 C280,140 262,116 200,114 C142,116 122,140 114,172 Z" fill={L.hair} /> : null}
      {who === 'owner' || who === 'partner' ? <><path d="M116,160 C112,104 150,82 200,82 C252,82 290,104 284,160 C274,134 258,120 200,118 C142,120 126,134 116,160 Z" fill="#3a3a3a" />
        <path d="M126,206 C130,272 168,290 200,290 C232,290 270,272 274,206 C262,246 238,258 200,258 C162,258 138,246 126,206 Z" fill="#2b2b2b" /><path d="M170,240 Q200,228 230,240 Q200,246 170,240 Z" fill="#2b2b2b" /></> : null}
      {who === 'manager' ? <><path d="M104,178 C88,82 148,36 204,40 C272,44 314,88 296,178 C282,128 250,104 200,104 C150,104 118,128 104,178 Z" fill={`url(#pt${id})`} /><ellipse cx="236" cy="44" rx="40" ry="26" fill={`url(#pt${id})`} /></> : null}
      {/* joues */}
      <ellipse cx="150" cy="226" rx="20" ry="11" fill="#ff7a6b" opacity={m.blush * 0.35} /><ellipse cx="250" cy="226" rx="20" ry="11" fill="#ff7a6b" opacity={m.blush * 0.35} />
      {/* yeux */}
      {[168, 232].map((x) => <g key={x}><ellipse cx={x} cy={190} rx="16" ry={eyeRy} fill="#fff" />{blink > 0.3 ? <><circle cx={x + lx} cy={191 + ly} r="8.5" fill="#24140c" /><circle cx={x + lx + 3} cy={187 + ly} r="2.8" fill="#fff" /></> : null}</g>)}
      {who === 'qa' ? <g fill="none" stroke="#2b2b2b" strokeWidth="5"><circle cx="168" cy="190" r="25" /><circle cx="232" cy="190" r="25" /><path d="M193,188 Q200,182 207,188" /></g> : null}
      {/* sourcils */}
      <path d={`M146,${oy} Q165,${(oy + iy) / 2 - 5} 184,${iy}`} fill="none" stroke="#1a110b" strokeWidth="9" strokeLinecap="round" />
      <path d={`M216,${iy - m.asym * 12} Q235,${(oy + iy) / 2 - 5 - m.asym * 14} 254,${oy - m.asym * 16}`} fill="none" stroke="#1a110b" strokeWidth="9" strokeLinecap="round" />
      {/* nez, bouche */}
      <path d="M200,204 Q188,230 198,234 Q206,236 212,230" fill="none" stroke={L.skinD} strokeWidth="6" strokeLinecap="round" />
      {mouth}
      {/* goutte de stress */}
      {sweat > 0 ? <path d="M292,118 q-12,22 0,30 q12,-8 0,-30 Z" fill="#7cc4ff" opacity={sweat} transform={`translate(0 ${(1 - sweat) * -10})`} /> : null}
      {sleeve}
    </svg>;
  };
