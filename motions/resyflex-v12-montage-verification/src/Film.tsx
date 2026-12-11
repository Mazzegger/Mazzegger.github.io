// Montage « Comment ResyFlex vérifie ses annonces » : vidéo face caméra fournie, habillée.
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, delayRender, continueRender} from 'remotion';
import {FPS, W, SRC_H, useLay, Lay, useT, clamp, prog, lerp, eOut, eOut5, eIn, eInOut, spr, logZ, C, HEAD, UI, SHOTS, Shot, FACE, T, Badge, BADGES, Underline, Check} from './kit';
import CAPS from './captions.json';

type Word = {w: string; s: number; e: number; key: boolean};
type Page = {s: number; e: number; words: Word[]; tag: string | null};
const PAGES = CAPS as Page[];

// ------------------------------------------------------------------ polices (Poppins = titres, Inter = interface du site)
const useFonts = () => {
  const [h] = useState(() => delayRender('polices'));
  useEffect(() => {
    const faces: [string, string, string][] = [
      ['Poppins', '700', 'poppins-latin-700-normal.woff2'], ['Poppins', '800', 'poppins-latin-800-normal.woff2'],
      ['Inter', '500', 'inter-latin-500-normal.woff2'], ['Inter', '600', 'inter-latin-600-normal.woff2'], ['Inter', '700', 'inter-latin-700-normal.woff2'],
    ];
    Promise.all(faces.map(([f, w, file]) => new FontFace(f, `url(${staticFile('fonts/' + file)})`, {weight: w}).load().then((ff) => (document as any).fonts.add(ff))))
      .then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
};

// ------------------------------------------------------------------ cadrage de chaque plan
// coups de zoom sur des mots forts (plans face caméra uniquement)
const PUNCH = [7.08, 20.84];
const punch = (t: number) => PUNCH.reduce((m, p) => m * (1 + 0.055 * eOut5(prog(t, p, p + 0.22)) * (1 - eInOut(prog(t, p + 0.9, p + 1.6)))), 1);
const shotStyle = (s: Shot, t: number, lay: Lay): React.CSSProperties => {
  const p = prog(t, s.a, s.b);
  const [z0, z1] = s.z ?? [1, 1];
  let z = logZ(z0, z1, s.kind === 'T' ? eInOut(p) : p), ox = FACE.x, oy = FACE.y, ty = 0, tx = 0;
  if (s.a === 0) z = t < 0.9 ? logZ(1.2, z0, eOut5(t / 0.9)) : logZ(z0, z1, prog(t, 0.9, s.b)); // ouverture : léger recul
  if (s.kind === 'M') ty = lay.mTy;
  if (s.kind === 'T') {
    ty = -40 * eInOut(p);
    const k = prog(t, T.trouvez, T.trouvez + 0.35); // impact sur « trouvez »
    if (k > 0 && k < 1) { tx = Math.sin(k * 40) * 7 * (1 - k); ty += Math.cos(k * 33) * 5 * (1 - k); }
    ty -= 260 * eInOut(prog(t, T.out, T.out + 0.45)); // la fin glisse par-dessus
  }
  if (s.kind === 'B') { ox = W / 2; oy = SRC_H; } // ancré en bas : le filigrane CapCut (en haut à gauche) sort du cadre
  else z *= punch(t);
  const top = s.kind === 'B' ? lay.vidY.broll : lay.vidY.face;
  return {position: 'absolute', left: 0, top, width: W, height: SRC_H, transformOrigin: `${ox}px ${oy}px`, transform: `translate(${tx}px, ${ty}px) scale(${z})`};
};

const Shots: React.FC<{t: number}> = ({t}) => {
  const lay = useLay();
  return (
  <AbsoluteFill style={{background: '#000'}}>
    {SHOTS.map((s, i) => {
      const from = Math.round(s.a * FPS), dur = Math.round((s.b - s.a) * FPS);
      return (
        <Sequence key={i} from={from} durationInFrames={dur}>
          <AbsoluteFill style={{overflow: 'hidden'}}>
            <OffthreadVideo src={staticFile('source.mp4')} startFrom={Math.round(s.src * FPS)} playbackRate={s.rate ?? 1} muted style={shotStyle(s, t, lay)} />
          </AbsoluteFill>
        </Sequence>
      );
    })}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 70% at 50% 46%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.30) 100%)'}} />
  </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ sous-titres mot à mot
const UNDERLINED = new Set(['conformité@1.52']);
const Captions: React.FC<{t: number}> = ({t}) => {
  const lay = useLay();
  if (t > T.tag - 0.05) return null;
  const idx = PAGES.findIndex((p, i) => {
    const next = PAGES[i + 1];
    const end = next && next.s - p.e < 0.7 ? next.s - 0.04 : p.e + 0.45;
    return t >= p.s - 0.06 && t < end;
  });
  if (idx < 0) return null;
  const pg = PAGES[idx];
  const k = eOut(prog(t, pg.s - 0.06, pg.s + 0.14));
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', paddingTop: lay.cap}}>
      <div style={{maxWidth: 940, padding: '14px 30px 20px', borderRadius: 28, background: 'rgba(14,14,16,0.72)', backdropFilter: 'blur(12px)', textWrap: 'balance' as any,
        transform: `translateY(${(1 - k) * 22}px) scale(${0.96 + 0.04 * k})`, opacity: k, textAlign: 'center',
        fontFamily: HEAD, fontWeight: 800, fontSize: 60, lineHeight: 1.2, letterSpacing: -0.6, color: '#fff'}}>
        {pg.words.map((w, i) => {
          const said = t >= w.s - 0.02;
          const bump = w.key ? Math.sin(Math.PI * prog(t, w.s, w.s + 0.28)) : 0;
          const ul = UNDERLINED.has(`${w.w}@${w.s}`);
          return (
            <span key={i} style={{display: 'inline-block', position: 'relative', marginRight: i < pg.words.length - 1 ? 17 : 0, 
              color: said ? (w.key ? C.or : '#fff') : '#8D8D93', transform: `translateY(${-7 * bump}px)`}}>
              {w.w}
              {ul && <Underline p={eOut(prog(t, w.s + 0.08, w.e + 0.12))} th={8} y={-6} />}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ étapes : « 1 Vérification en ligne », « 2 Vérification physique »
const Chip: React.FC<{n: number; label: string; x: number; y: number; on?: number}> = ({n, label, x, y, on = 1}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', transform: `translateX(${x}px)`}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 20, height: 96, padding: '0 38px 0 16px', borderRadius: 999, background: 'rgba(255,255,255,0.97)',
      boxShadow: '0 22px 50px rgba(0,0,0,0.22)'}}>
      <div style={{width: 66, height: 66, borderRadius: 999, background: on ? C.or : '#fff', border: `4px solid ${C.or}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: HEAD, fontWeight: 800, fontSize: 34, color: on ? '#fff' : C.or}}>{n}</div>
      <div style={{fontFamily: HEAD, fontWeight: 700, fontSize: 40, color: C.ink, letterSpacing: -0.4}}>{label}</div>
    </div>
  </div>
);
const Chapters: React.FC<{t: number}> = ({t}) => {
  const lay = useLay();
  const [Y1, Y2] = lay.chipY;
  // puce 1 : entre par la gauche (« deux »), reste comme titre de la partie 1, sort par la gauche à la partie 2
  const x1 = t < T.ch2 ? -900 * (1 - spr(t, T.chip1, 1.5, 0.72)) : -1000 * eIn(prog(t, T.ch2, T.ch2 + 0.32));
  // puce 2 : entre par la droite (« types »), ressort, puis revient comme titre de la partie 2
  let x2 = 1000, y2 = Y2;
  if (t < T.ch1) x2 = 900 * (1 - spr(t, T.chip2, 1.5, 0.72));
  else if (t < T.ch2) x2 = 1000 * eIn(prog(t, T.ch1, T.ch1 + 0.3));
  else { y2 = Y1; x2 = t < T.ckOut ? 900 * (1 - spr(t, T.ch2 + 0.1, 1.5, 0.72)) : 1000 * eIn(prog(t, T.ckOut, T.ckOut + 0.26)); }
  if (lay.ckReplacesChip && t >= T.ck[0][0] - 0.25) x2 = 1000 * eIn(prog(t, T.ck[0][0] - 0.25, T.ck[0][0] + 0.05)); // 4:5 : la liste prend sa place
  if (t < T.chip1 - 0.05 || t > T.ckOut + 0.4) return null;
  return (
    <AbsoluteFill>
      {x1 > -990 && <Chip n={1} label="Vérification en ligne" x={x1} y={Y1} />}
      {x2 < 990 && <Chip n={2} label="Vérification physique" x={x2} y={y2} />}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ contrôle sur place : état général, environnement immédiat, équipements
const ITEMS = ['État général', 'Environnement immédiat', 'Équipements'];
const Checklist: React.FC<{t: number}> = ({t}) => {
  const lay = useLay();
  if (t < T.ck[0][0] - 0.05 || t > T.ckOut + 0.45) return null;
  const out = eIn(prog(t, T.ckOut, T.ckOut + 0.26));
  return (
    <div style={{position: 'absolute', left: 150, width: 780, top: lay.ckTop, borderRadius: 34, background: 'rgba(255,255,255,0.97)', boxShadow: '0 26px 60px rgba(0,0,0,0.24)',
      padding: '14px 34px', transform: `translateX(${1100 * out}px) scale(${lay.ckScale})`, transformOrigin: '50% 0%',
      opacity: eOut(prog(t, T.ck[0][0] - 0.05, T.ck[0][0] + 0.15))}}>
      {ITEMS.map((label, i) => {
        const [a, b] = T.ck[i];
        const inK = eOut5(prog(t, a, a + 0.32));
        if (inK <= 0) return null;
        const ck = prog(t, b, b + 0.28);
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 24, height: 92 * inK, overflow: 'hidden', opacity: inK,
            transform: `translateY(${(1 - inK) * 24}px)`, borderTop: i ? '2px solid #F1ECE6' : 'none'}}>
            <div style={{transform: `scale(${1 + 0.14 * Math.sin(Math.PI * prog(t, b + 0.1, b + 0.4))})`}}><Check s={58} p={eOut(ck)} fill={eOut(prog(t, b + 0.12, b + 0.3))} /></div>
            <div style={{fontFamily: HEAD, fontWeight: 700, fontSize: 42, color: C.ink, letterSpacing: -0.4}}>{label}</div>
          </div>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------ téléphone : vraie fiche resy-flex.com, puis le badge sort de l'écran
// cadres mesurés sur les captures (px CSS, fenêtre 430 × 932)
const BB = {pre: {x: 16, y: 498.125, w: 116.89, h: 24}, ver: {x: 16, y: 522.125, w: 93.19, h: 24}};
const PhoneInsert: React.FC<{t: number; kind: 'pre' | 'ver'; win: [number, number, number]}> = ({t, kind, win}) => {
  const lay = useLay();
  const [t0, t1, tb] = win;
  if (t < t0 || t >= t1) return null;
  const {PW, Y0, TY, liftY, lab: labTop} = lay.phone;
  const BZ = 14, SW = PW - 2 * BZ, sc = SW / 430, SB = 40, PH = 932 * sc + 2 * BZ, X0 = (W - PW) / 2;
  const bb = BB[kind];
  const bx = X0 + BZ + (bb.x + bb.w / 2) * sc, by = Y0 + BZ + (SB + bb.y + bb.h / 2) * sc;
  // entrée : par le bas (pré-vérifiée) ou par la droite (vérifiée), avec une inclinaison qui se redresse
  const e = spr(t, t0, 1.35, 0.78);
  const fl = eInOut(prog(t, t0 + 0.4, tb - 0.3));                       // flottement lent avant le travelling
  const enter = (kind === 'pre'
    ? `translateY(${(1 - e) * 950}px) rotateX(${(1 - e) * 24 + 4 - 3 * fl}deg)`
    : `translateX(${(1 - e) * 470}px) rotateY(${-(1 - e) * 20 - 4 + 3 * fl}deg)`) + ` translateY(${-22 * fl}px)`;
  // travelling avant vers le badge
  const d = eInOut(prog(t, tb - 0.55, tb + 0.05));
  const Z = logZ(1, 2.1, d), TX = 540;
  const cam = `translate(${(TX - bx) * d}px, ${(TY - by) * d}px) scale(${Z})`;
  // le badge sort de l'écran et vient au premier plan
  const L = spr(t, tb, 1.7, 0.7), Lk = clamp(L, 0, 1.2);
  const kEnd = kind === 'pre' ? 4.5 : 5.2;
  const s0 = (Z * sc) / kEnd;
  const bxs = lerp(bx, TX, d), bys = lerp(by, TY, d);
  const bigX = lerp(bxs, 540, clamp(L)), bigY = lerp(bys, liftY, Lk);
  const bigS = t < tb ? 0 : lerp(s0, 1, Lk);
  const lab = eOut5(prog(t, tb + 0.3, tb + 0.7));
  const dim = clamp(L);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#111'}}>
      <Img src={staticFile(kind === 'pre' ? 'img/bg_p1.jpg' : 'img/bg_p2.jpg')} style={{width: W, height: lay.H, objectFit: 'cover', transform: `scale(${1.08 + 0.05 * prog(t, t0, t1)})`}} />
      <AbsoluteFill style={{background: 'rgba(12,12,14,0.28)'}} />
      <AbsoluteFill style={{perspective: 2200, transform: cam, transformOrigin: `${bx}px ${by}px`}}>
        <div style={{position: 'absolute', left: X0, top: Y0, width: PW, height: PH, borderRadius: 76, background: '#0B0B0C', transform: enter,
          boxShadow: '0 50px 110px rgba(0,0,0,0.45), inset 0 0 0 2px #3A3A3D', filter: `brightness(${1 - 0.6 * dim}) blur(${4.5 * dim}px)`}}>
          <div style={{position: 'absolute', left: BZ, top: BZ, width: SW, height: PH - 2 * BZ, borderRadius: 62, overflow: 'hidden', background: '#1E293B'}}>
            <div style={{height: SB * sc, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `0 ${30}px`, color: '#fff', fontFamily: UI, fontWeight: 600, fontSize: 17}}>
              <span>17:14</span>
              <span style={{display: 'flex', gap: 6, alignItems: 'center'}}>
                <span style={{width: 18, height: 10, borderRadius: 2, background: '#fff', opacity: 0.9}} />
                <span style={{width: 26, height: 12, borderRadius: 3, border: '1.5px solid #fff', opacity: 0.9}} />
              </span>
            </div>
            <Img src={staticFile(kind === 'pre' ? 'img/listing_pre.png' : 'img/listing_ver.png')} style={{width: SW, display: 'block'}} />
            <div style={{position: 'absolute', top: 11, left: SW / 2 - 58, width: 116, height: 34, borderRadius: 20, background: '#000'}} />
            {t >= tb && <div style={{position: 'absolute', left: (bb.x - 3) * sc, top: (SB + bb.y - 3) * sc, width: (bb.w + 6) * sc, height: (bb.h + 6) * sc, background: '#fff'}} />}
          </div>
        </div>
      </AbsoluteFill>
      {t >= tb && (
        <div style={{position: 'absolute', left: bigX, top: bigY, transform: `translate(-50%, -50%) scale(${bigS})`, transformOrigin: '50% 50%'}}>
          <Badge kind={kind} k={kEnd} style={{boxShadow: `0 ${26 * Lk}px ${60 * Lk}px rgba(0,0,0,${0.35 * clamp(L)})`}} />
        </div>
      )}
      {lab > 0 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: labTop, display: 'flex', justifyContent: 'center', opacity: lab, transform: `translateY(${(1 - lab) * 26}px)`}}>
          <div style={{padding: '12px 30px 14px', borderRadius: 999, background: 'rgba(14,14,16,0.72)', backdropFilter: 'blur(12px)',
            fontFamily: HEAD, fontWeight: 700, fontSize: 40, color: '#fff', letterSpacing: -0.3}}>{BADGES[kind].long}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ phrase finale : « Avec ResyFlex, ce que vous voyez est ce que vous trouvez. »
const Tagline: React.FC<{t: number}> = ({t}) => {
  const lay = useLay();
  if (t < T.tagIn || t > T.out + 0.5) return null;
  const pages = PAGES.filter((p) => p.tag === 'tagline');
  const scrim = eOut(prog(t, T.tagIn, T.tagIn + 0.3));
  const word = (w: Word, size: number, i: number, last: boolean) => {
    const k = spr(t, Math.max(w.s - 0.04, T.tagIn + 0.04 * i), 2.0, 0.65);
    const isT = w.w === 'trouvez';
    return (
      <span key={i} style={{display: 'inline-block', position: 'relative', marginRight: last ? 0 : size * 0.24, color: w.key ? C.or : '#fff',
        opacity: clamp(k * 1.6), transform: `translateY(${(1 - clamp(k, 0, 1.3)) * 60}px)`}}>
        {w.w}
        {isT && <Underline p={eOut(prog(t, w.s + 0.05, w.e + 0.25))} th={10} y={-8} />}
      </span>
    );
  };
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(to top, rgba(8,8,10,0.72) 0%, rgba(8,8,10,0.45) 30%, rgba(8,8,10,0) 52%)', opacity: scrim}} />
      <div style={{position: 'absolute', left: 60, right: 60, top: lay.tag, textAlign: 'center', textShadow: '0 6px 28px rgba(0,0,0,0.45)'}}>
        <div style={{fontFamily: HEAD, fontWeight: 700, fontSize: 44, letterSpacing: -0.2, marginBottom: 10}}>{pages[0].words.map((w, i, a) => word({...w, key: false}, 44, i, i === a.length - 1))}</div>
        <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 74, lineHeight: 1.12, letterSpacing: -1.2}}>{pages[1].words.map((w, i, a) => word(w, 74, i, i === a.length - 1))}</div>
        <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 74, lineHeight: 1.12, letterSpacing: -1.2}}>{pages[2].words.map((w, i, a) => word(w, 74, i, i === a.length - 1))}</div>
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ fin : logo officiel, les deux badges, adresse du site
const Outro: React.FC<{t: number}> = ({t}) => {
  const lay = useLay();
  if (t < T.out) return null;
  const up = eInOut(prog(t, T.out, T.out + 0.45));
  const r = eOut5(prog(t, T.logo, T.land - 0.12));
  const settle = t > T.land ? 1 - 0.018 * Math.sin(Math.min(1, (t - T.land) / 0.5) * Math.PI) : 1;
  const b1 = spr(t, T.b1, 1.8, 0.62), b2 = spr(t, T.b2, 1.8, 0.62), u = spr(t, T.url, 1.7, 0.66);
  return (
    <AbsoluteFill style={{transform: `translateY(${(1 - up) * lay.H}px)`, background: C.cream, boxShadow: '0 -30px 80px rgba(0,0,0,0.35)'}}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, rgba(245,144,30,0.16) 0%, rgba(245,144,30,0) 55%)'}} />
      <AbsoluteFill style={{transform: `scale(${logZ(1, 1.045, eInOut(prog(t, T.land, 40)))})`, transformOrigin: '50% 47%'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: lay.out.logo, display: 'flex', justifyContent: 'center'}}>
        <Img src={staticFile('img/logo-full.png')} style={{width: 800, clipPath: `inset(-10% ${100 * (1 - r)}% -10% 0)`, transform: `translateX(${(1 - r) * -36}px) scale(${settle})`}} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: lay.out.badges, display: 'flex', justifyContent: 'center', gap: 30}}>
        <div style={{opacity: clamp(b1 * 2), transform: `translateY(${(1 - clamp(b1, 0, 1.2)) * 60}px) scale(${0.85 + 0.15 * b1})`}}><Badge kind="pre" k={3.3} style={{boxShadow: '0 14px 30px rgba(0,0,0,0.12)'}} /></div>
        <div style={{opacity: clamp(b2 * 2), transform: `translateY(${(1 - clamp(b2, 0, 1.2)) * 60}px) scale(${0.85 + 0.15 * b2})`}}><Badge kind="ver" k={3.3} style={{boxShadow: '0 14px 30px rgba(0,0,0,0.12)'}} /></div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: lay.out.url, display: 'flex', justifyContent: 'center'}}>
        <div style={{opacity: clamp(u * 2), transform: `translateY(${(1 - clamp(u, 0, 1.2)) * 70}px)`, padding: '20px 50px 22px', borderRadius: 999, background: C.or,
          fontFamily: HEAD, fontWeight: 700, fontSize: 54, color: '#fff', letterSpacing: -0.4, boxShadow: '0 20px 44px rgba(217,118,10,0.32)'}}>resy-flex.com</div>
      </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Film: React.FC = () => {
  useFonts();
  const t = useT();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Shots t={t} />
      <PhoneInsert t={t} kind="pre" win={T.p1} />
      <PhoneInsert t={t} kind="ver" win={T.p2} />
      <Chapters t={t} />
      <Checklist t={t} />
      <Tagline t={t} />
      <Captions t={t} />
      <Outro t={t} />
      <Audio src={staticFile('audio/mix.wav')} />
    </AbsoluteFill>
  );
};
