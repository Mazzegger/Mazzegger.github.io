// Motion de présentation ResyFlex (v13) — 36,5 s, sans voix : typographie animée, vrais écrans du site, vraies photos.
// Tout est une fonction pure du temps t (secondes), calée sur la grille de la musique (B(n) = n-ième temps).
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, continueRender, delayRender, staticFile} from 'remotion';
import QR from './qr.json';
import {
  B, BEAT, Badge, C, DUR, HEAD, Lay, MARK_H, MARK_W, MarkSvg, Roll, UI, Underline, W,
  clamp, eIn, eInOut, eOut, eOut5, eScroll, lerp, logZ, markPath, prog, spr, useLay, useT,
} from './kit';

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

// ------------------------------------------------------------------ temps forts (secondes du film)
export const T = {
  brk: B(4), logo: B(5), tag: B(6),
  find: B(8), focus: B(8) + 0.42, type0: B(9) + 0.04, type1: B(10) - 0.06, sugg: B(10), land: B(10) + 0.3, tap: B(10) + 0.56, scroll0: B(11), scroll1: B(13) - 0.08, pop: B(13),
  book: B(16), ring1: B(18), dep: B(20), depFill: B(20) + 0.3,
  stay: B(24), scan: B(26), ok: B(27),
  lib: B(28), conf: B(30), ser: B(32), serUp: B(32) + 0.5, pre: B(33), ver: B(34),
  own: B(36), ownTap: B(38),
  end: B(40), url: B(42),
};

// ------------------------------------------------------------------ écran de téléphone (captures réelles 1290 × 2796, @3x)
const SCR_W = 1290, SCR_H = 2796, HDR_H = 288, NAV_Y = 2623;
const PAGE_CARD = {x: 48, y: 1846, w: 574, h: 933};        // 1re carte « Meilleures résidences » dans page.jpg
const SCROLL_END = 1706;                                     // la carte arrive à 140 px sous l'en-tête
const TYPED_W = [35, 60, 70, 95, 105, 129, 153];             // bord droit de chaque lettre de « Abidjan » dans typed.png
const BTN_PARTNER = {x: 645, y: 995};

const phoneGeom = (L: Lay) => {
  const sw = L.phone.sw, k = sw / SCR_W, bw = sw * 0.034;
  return {sw, k, bw, sh: sw * SCR_H / SCR_W, ow: sw + 2 * bw, oh: sw * SCR_H / SCR_W + 2 * bw, left: W / 2 - sw / 2 - bw, top: L.phone.top};
};

const Phone: React.FC<{L: Lay; children: React.ReactNode; style?: React.CSSProperties; dim?: number}> = ({L, children, style, dim = 0}) => {
  const g = phoneGeom(L);
  return (
    <div style={{position: 'absolute', left: g.left, top: g.top, width: g.ow, height: g.oh, borderRadius: g.sw * 0.12, background: C.ink,
      boxShadow: '0 50px 90px rgba(22,24,29,0.22), 0 12px 24px rgba(22,24,29,0.12)', ...style}}>
      <div style={{position: 'absolute', left: g.bw, top: g.bw, width: g.sw, height: g.sh, borderRadius: g.sw * 0.095, overflow: 'hidden', background: '#fff'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: SCR_W, height: SCR_H, transform: `scale(${g.k})`, transformOrigin: '0 0', filter: dim ? `brightness(${1 - 0.12 * dim})` : undefined}}>
          {children}
        </div>
      </div>
    </div>
  );
};

const Ripple: React.FC<{t: number; t0: number; x: number; y: number; r?: number}> = ({t, t0, x, y, r = 110}) => {
  const p = prog(t, t0, t0 + 0.5);
  if (p <= 0 || p >= 1) return null;
  const rr = r * eOut(p);
  return <div style={{position: 'absolute', left: x - rr, top: y - rr, width: 2 * rr, height: 2 * rr, borderRadius: '50%', background: `rgba(30,41,59,${0.28 * (1 - p)})`}} />;
};

const Full: React.FC<{src: string}> = ({src}) => <Img src={staticFile(`img/${src}`)} style={{position: 'absolute', left: 0, top: 0, width: SCR_W, height: SCR_H}} />;

// ------------------------------------------------------------------ 1. accroche : photos réelles coupées sur les temps
const HOOK_PH: [string, string][] = [['p01', '38% 50%'], ['p05', '50% 50%'], ['p10', '42% 62%'], ['p02', '50% 34%']];
const Hook: React.FC<{t: number; L: Lay}> = ({t, L}) => {
  if (t >= T.brk) return null;
  const h = L.hook, fs = L.H === 1350 ? 104 : 112;
  const i = Math.min(3, Math.floor(t / BEAT)), t0 = i * BEAT;
  const kick = 1 + 0.07 * (1 - eOut5(prog(t, t0, t0 + 0.55)));
  const drift = logZ(1.0, 1.05, prog(t, 0, T.brk));
  const cardS = lerp(0.95, 1, eOut5(prog(t, -0.06, 0.6)));
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: h.x, top: h.y, width: h.w, height: h.h, borderRadius: 44, overflow: 'hidden', transform: `scale(${cardS})`,
        boxShadow: '0 30px 70px rgba(22,24,29,0.16)'}}>
        <Img src={staticFile(`img/${HOOK_PH[i][0]}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: HOOK_PH[i][1], transform: `scale(${kick * drift})`}} />
      </div>
      <div style={{position: 'absolute', left: h.x, top: h.ty}}>
        <Roll text="Un séjour en" t={t} a={-0.1} fs={fs} />
        <Roll text={'Côte d’Ivoire ?'} t={t} a={BEAT - 0.1} fs={fs} />
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 2. pause musicale : le symbole s'assemble, puis le logo se révèle
const LogoOpen: React.FC<{t: number; L: Lay}> = ({t, L}) => {
  if (t < T.brk || t > T.find + 0.4) return null;
  const lw = L.logo.w, lh = lw * 330 / 1400, mw = lw * 539 / 1400;
  const lx = W / 2 - lw / 2, ly = L.logo.cy - lh / 2;
  // assemblage : 4 pièces venues de 4 directions (unités du symbole)
  const FROM = [[-150, 18, -30], [-70, 80, 18], [10, -110, 30], [150, -10, -24]];
  const xf = (i: number) => {
    const s = spr(t, T.brk - 0.09 + i * 0.075, 2.3, 0.72);
    const [dx, dy, r] = FROM[i];
    return {dx: dx * (1 - s), dy: dy * (1 - s), r: r * (1 - s), o: 1};
  };
  // sur le temps fort : le symbole glisse à sa place dans le logo, le nom se dévoile
  const m = eInOut(prog(t, T.logo - 0.02, T.logo + 0.42));
  const bump = 1 + 0.07 * (1 - eOut5(prog(t, T.logo, T.logo + 0.35))) * (t >= T.logo ? 1 : 0);
  const w0 = L.mark.w, cx0 = W / 2, cy0 = L.mark.cy;
  const cx1 = lx + mw / 2, cy1 = L.logo.cy;
  const mwNow = lerp(w0, mw, m) * bump, cx = lerp(cx0, cx1, m), cy = lerp(cy0, cy1, m);
  const rev = eOut5(prog(t, T.logo + 0.08, T.logo + 0.62));
  const exit = eInOut(prog(t, T.find - 0.15, T.find + 0.35)) * L.H * 0.72;
  return (
    <AbsoluteFill style={{transform: `translateY(${-exit}px)`}}>
      <div style={{position: 'absolute', left: lx, top: ly, width: lw, height: lh, clipPath: `inset(0 ${100 - lerp(38.5, 100, rev)}% 0 40%)`,
        transform: `translateX(${-60 * (1 - rev)}px)`}}>
        <Img src={staticFile('img/logo-full.png')} style={{width: lw, height: lh}} />
      </div>
      <div style={{position: 'absolute', left: cx - mwNow / 2, top: cy - (mwNow * MARK_H / MARK_W) / 2}}>
        <MarkSvg w={mwNow} xf={xf} />
      </div>
      <div style={{position: 'absolute', left: 0, width: W, top: L.logo.tag, display: 'flex', justifyContent: 'center'}}>
        <Roll text="Réservez en toute flexibilité." t={t} a={T.tag} fs={L.H === 1350 ? 46 : 52} weight={700} stagger={0.012} color={C.ink} />
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ titres de chapitre (restent en place, les lettres roulent)
const CHAPS = [
  {text: 'Trouvez.', sub: 'votre résidence meublée', a: T.find - 0.05, b: T.book - 0.2},
  {text: 'Réservez.', sub: 'en toute sécurité', a: T.book + 0.1, b: T.stay - 0.2},
  {text: 'Séjournez.', sub: 'l’esprit tranquille', a: T.stay + 0.1, b: T.lib - 0.16},
  {text: 'Propriétaire ?', sub: 'Inscription gratuite, en quelques minutes', a: T.own + 0.1, b: T.end + 5},
];
const Chapters: React.FC<{t: number; L: Lay}> = ({t, L}) => {
  const push = (1 - eInOut(prog(t, T.find - 0.15, T.find + 0.35))) * L.H * 0.72;
  return (
    <AbsoluteFill style={{transform: `translateY(${push}px)`}}>
      {CHAPS.map((c, i) => (t > c.a - 0.05 && t < c.b + 0.6 && t < T.end) ? (
        <React.Fragment key={i}>
          <div style={{position: 'absolute', left: L.chap.x, top: L.chap.y}}>
            <Roll text={c.text} t={t} a={c.a} b={c.b} fs={L.chap.fs} />
          </div>
          <div style={{position: 'absolute', left: L.chap.x + 4, top: L.chap.sub}}>
            <Roll text={c.sub} t={t} a={c.a + 0.28} b={c.b - 0.05} fs={L.chap.subFs} font={UI} weight={600} color={C.grey} stagger={0.007} lh={1.25} />
          </div>
        </React.Fragment>
      ) : null)}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 3. TROUVEZ : recherche réelle, défilement, une annonce sort de l'écran
const Find: React.FC<{t: number; L: Lay}> = ({t, L}) => {
  if (t < T.find - 0.2 || t > T.book + 0.35) return null;
  const g = phoneGeom(L);
  const enter = (1 - eInOut(prog(t, T.find - 0.15, T.find + 0.35))) * L.H * 0.72;
  const exit = eInOut(prog(t, T.book - 0.12, T.book + 0.3)) * W * 1.15;
  const s = SCROLL_END * eScroll(prog(t, T.scroll0, T.scroll1)) + 260 * eInOut(prog(t, T.pop + 0.2, T.book + 0.3));
  const nTyped = t < T.type0 ? 0 : Math.min(7, 1 + Math.floor((t - T.type0) / ((T.type1 - T.type0) / 7)));
  const cursorOn = t > T.focus && t < T.land && (t < T.type0 ? Math.floor((t - T.focus) / 0.3) % 2 === 0 : true);
  // la carte se soulève hors de l'écran
  const pop = spr(t, T.pop, 1.7, 0.7), popOn = t >= T.pop;
  const is45 = L.H === 1350;
  const slot = {x: g.left + g.bw + PAGE_CARD.x * g.k, y: g.top + g.bw + (HDR_H + PAGE_CARD.y - SCROLL_END) * g.k, w: PAGE_CARD.w * g.k};
  const bob = popOn ? Math.sin((t - T.pop) * 2.6) * 10 * clamp((t - T.pop - 0.4) / 0.6) : 0;
  const tgtW = is45 ? 320 : 400, tgtCx = is45 ? 700 : 690, tgtCy = is45 ? 770 : 1010;
  const cw = lerp(slot.w, tgtW, pop), chh = cw * PAGE_CARD.h / PAGE_CARD.w;
  const ccx = lerp(slot.x + slot.w / 2, tgtCx, pop), ccy = lerp(slot.y + slot.w * PAGE_CARD.h / PAGE_CARD.w / 2, tgtCy, pop);
  const phoneShift = -70 * eInOut(prog(t, T.pop, T.pop + 0.6));
  const drift = logZ(1, 1.025, prog(t, T.find, T.book));
  const typedOverlay = (y: number) => (
    <>
      <div style={{position: 'absolute', left: 186, top: y + 2, width: 330, height: 60, background: '#fff'}} />
      <div style={{position: 'absolute', left: 190, top: y, width: TYPED_W[nTyped - 1] ?? 0, height: 64, overflow: 'hidden'}}>
        <Img src={staticFile('img/typed.png')} style={{width: 160, height: 64}} />
      </div>
    </>
  );
  return (
    <AbsoluteFill style={{transform: `translate(${-exit}px, ${enter}px)`}}>
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${phoneShift}px) scale(${drift})`, transformOrigin: `${W / 2}px ${g.top + g.oh * 0.4}px`}}>
        <Phone L={L} dim={popOn ? eOut(prog(t, T.pop, T.pop + 0.5)) : 0}>
          {t < T.land && (
            <>
              <Full src="scr_top.jpg" />
              {nTyped > 0 && typedOverlay(628)}
              {cursorOn && <div style={{position: 'absolute', left: nTyped ? 196 + (TYPED_W[nTyped - 1] ?? 0) : 186, top: 634, width: 5, height: 52, background: C.slate}} />}
              <Ripple t={t} t0={T.focus - 0.12} x={420} y={655} />
            </>
          )}
          {t >= T.land && t < T.scroll0 && (
            <>
              <Full src="scr_search.jpg" />
              <Ripple t={t} t0={T.tap} x={300} y={850} />
            </>
          )}
          {t >= T.scroll0 && (
            <>
              <div style={{position: 'absolute', left: 0, top: HDR_H, width: SCR_W, height: NAV_Y - HDR_H, overflow: 'hidden', background: '#F8FAFC'}}>
                <div style={{position: 'absolute', left: 0, top: -s, width: SCR_W}}>
                  <Img src={staticFile('img/page.jpg')} style={{width: SCR_W, display: 'block'}} />
                  {typedOverlay(628 - HDR_H)}
                  {popOn && <div style={{position: 'absolute', left: PAGE_CARD.x, top: PAGE_CARD.y, width: PAGE_CARD.w, height: PAGE_CARD.h, borderRadius: 44,
                    background: '#F1F3F6', border: '4px dashed #D9DEE5', boxSizing: 'border-box'}} />}
                </div>
              </div>
              <Img src={staticFile('img/hdr.png')} style={{position: 'absolute', left: 0, top: 0, width: SCR_W}} />
              <Img src={staticFile('img/nav.png')} style={{position: 'absolute', left: 0, top: NAV_Y, width: SCR_W}} />
            </>
          )}
        </Phone>
      </div>
      <SearchCallout t={t} L={L} nTyped={nTyped} cursorOn={cursorOn} />
      {popOn && (
        <div style={{position: 'absolute', left: ccx - cw / 2, top: ccy - chh / 2 + bob, width: cw, height: chh, transform: `rotate(${-3.5 * pop + 1.5 * eInOut(prog(t, T.pop + 0.5, T.book))}deg)`,
          borderRadius: 44 * cw / PAGE_CARD.w, boxShadow: `0 ${40 * pop}px ${80 * pop}px rgba(22,24,29,${0.28 * pop})`}}>
          <Img src={staticFile('img/card.png')} style={{width: cw, height: chh, display: 'block'}} />
        </div>
      )}
    </AbsoluteFill>
  );
};

// la barre de recherche (capture réelle) sort de l'écran, agrandie, le temps de taper « Abidjan »
const BAR = {x: 40, y: 556, w: 1210, h: 204};
const SearchCallout: React.FC<{t: number; L: Lay; nTyped: number; cursorOn: boolean}> = ({t, L, nTyped, cursorOn}) => {
  const g = phoneGeom(L);
  const lift = spr(t, T.focus - 0.12, 2.0, 0.72) * (1 - eInOut(prog(t, T.sugg - 0.06, T.land)));
  if (lift <= 0.002) return null;
  const tw = L.H === 1350 ? 840 : 880;
  const w = lerp(BAR.w * g.k, tw, lift), kb = w / BAR.w;
  const x = lerp(g.left + g.bw + BAR.x * g.k, W / 2 - tw / 2, lift);
  const y = lerp(g.top + g.bw + BAR.y * g.k, g.top + (L.H === 1350 ? 30 : 60), lift);
  const tw0 = TYPED_W[nTyped - 1] ?? 0;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: BAR.h * kb, filter: `drop-shadow(0 ${30 * lift}px ${40 * lift}px rgba(22,24,29,${0.25 * lift}))`}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: BAR.w, height: BAR.h, transform: `scale(${kb})`, transformOrigin: '0 0'}}>
        <Img src={staticFile('img/bar.png')} style={{position: 'absolute', left: 0, top: 0, width: BAR.w, height: BAR.h}} />
        {nTyped > 0 && (
          <>
            <div style={{position: 'absolute', left: 146, top: 74, width: 330, height: 60, background: '#fff'}} />
            <div style={{position: 'absolute', left: 150, top: 72, width: tw0, height: 64, overflow: 'hidden'}}>
              <Img src={staticFile('img/typed.png')} style={{width: 160, height: 64}} />
            </div>
          </>
        )}
        {cursorOn && <div style={{position: 'absolute', left: nTyped ? 156 + tw0 : 146, top: 78, width: 5, height: 52, background: C.slate}} />}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ étapes « Comment ça marche » (page À propos du site)
const StepHead: React.FC<{n: number; label: string; t: number; a: number; L: Lay}> = ({n, label, t, a, L}) => {
  const k = L.info.k, s = spr(t, a, 2.4, 0.6);
  return (
    <div style={{position: 'absolute', left: L.chap.x, top: L.info.head, display: 'flex', alignItems: 'center', gap: 22 * k}}>
      <div style={{width: 72 * k, height: 72 * k, borderRadius: 20 * k, background: C.or, color: '#fff', fontFamily: HEAD, fontWeight: 800, fontSize: 40 * k,
        display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`}}>{n}</div>
      <Roll text={label} t={t} a={a + 0.08} fs={46 * k} weight={700} stagger={0.01} />
    </div>
  );
};

const Caption: React.FC<{t: number; a: number; y: number; k: number; children: React.ReactNode; size?: number; color?: string; weight?: number}> = ({t, a, y, k, children, size = 40, color = C.grey, weight = 600}) => {
  const p = eOut5(prog(t, a, a + 0.5));
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: y, textAlign: 'center', fontFamily: UI, fontWeight: weight, fontSize: size * k, color,
      opacity: p, transform: `translateY(${(1 - p) * 30}px)`, lineHeight: 1.3}}>{children}</div>
  );
};

const Book: React.FC<{t: number; L: Lay}> = ({t, L}) => {
  if (t < T.book - 0.2 || t > T.stay + 0.05) return null;
  const k = L.info.k, cy = L.info.cy;
  const enter = (1 - eInOut(prog(t, T.book - 0.12, T.book + 0.3))) * W * 1.15;
  const push = eInOut(prog(t, T.dep - 0.12, T.dep + 0.3));
  const out = eIn(prog(t, T.stay - 0.16, T.stay + 0.04));
  // étape 1 : le propriétaire confirme en 10 min maximum
  const rp = eInOut(prog(t, T.book + 0.25, T.ring1));
  const lock = t >= T.ring1 ? 1 + 0.06 * (1 - eOut5(prog(t, T.ring1, T.ring1 + 0.45))) : 1;
  const R = 205 * k, SW = 26 * k, circ = 2 * Math.PI * R;
  // étape 2 : acompte de 30 %
  const dp = eOut(prog(t, T.depFill, T.depFill + 0.75));
  return (
    <AbsoluteFill style={{transform: `translateX(${enter}px)`}}>
      <div style={{position: 'absolute', left: 0, top: L.info.head - 40, width: W, height: L.H - L.info.head + 40, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: -(L.info.head - 40), width: W, height: L.H}}>
          {/* étape 1 */}
          <div style={{position: 'absolute', inset: 0, transform: `translateY(${-push * L.H * 0.8}px)`, opacity: 1 - push}}>
            <StepHead n={1} label="Demande de disponibilité" t={t} a={T.book + 0.1} L={L} />
            <div style={{position: 'absolute', left: W / 2 - R - SW, top: cy - R - SW, width: 2 * (R + SW), height: 2 * (R + SW), transform: `scale(${lock})`}}>
              <svg width={2 * (R + SW)} height={2 * (R + SW)} style={{position: 'absolute', inset: 0}}>
                <circle cx={R + SW} cy={R + SW} r={R} fill="#fff" stroke="#EFE6DA" strokeWidth={SW} />
                <circle cx={R + SW} cy={R + SW} r={R} fill="none" stroke={C.or} strokeWidth={SW} strokeLinecap="round"
                  strokeDasharray={`${circ * rp} ${circ}`} transform={`rotate(-90 ${R + SW} ${R + SW})`} opacity={rp > 0.002 ? 1 : 0} />
              </svg>
              <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
                <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 176 * k, lineHeight: 1, color: C.ink, letterSpacing: -4 * k}}>{Math.max(1, Math.round(rp * 10))}</div>
                <div style={{fontFamily: HEAD, fontWeight: 700, fontSize: 52 * k, color: C.grey, marginTop: 4 * k}}>min</div>
              </div>
            </div>
            <Caption t={t} a={T.book + 0.45} y={L.info.cap} k={k}>
              Le propriétaire confirme en{' '}
              <span style={{position: 'relative', color: C.ink, whiteSpace: 'nowrap'}}>10&nbsp;min max.<Underline p={eOut(prog(t, T.ring1, T.ring1 + 0.4))} th={9} y={-10} /></span>
            </Caption>
          </div>
          {/* étape 2 */}
          <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - push) * L.H * 0.8}px) scale(${1 + 0.18 * out})`, opacity: 1 - out,
            transformOrigin: `${W / 2}px ${cy}px`}}>
            {t > T.dep - 0.2 && (
              <>
                <StepHead n={2} label="Acompte sécurisé" t={t} a={T.dep + 0.06} L={L} />
                <div style={{position: 'absolute', left: 0, width: W, top: cy - 250 * k, textAlign: 'center', fontFamily: HEAD, fontWeight: 800, fontSize: 230 * k,
                  lineHeight: 1, color: C.or, letterSpacing: -6 * k}}>
                  {Math.round(dp * 30)}<span style={{fontSize: 150 * k}}>{' '}%</span>
                </div>
                <div style={{position: 'absolute', left: W / 2 - 410 * k, top: cy + 40 * k, width: 820 * k, height: 34 * k, borderRadius: 17 * k, background: '#EFE6DA', overflow: 'hidden'}}>
                  <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${30 * dp}%`, background: C.or, borderRadius: 17 * k}} />
                </div>
                <div style={{position: 'absolute', left: W / 2 - 410 * k, width: 820 * k, top: cy + 94 * k, display: 'flex', justifyContent: 'space-between',
                  fontFamily: UI, fontWeight: 600, fontSize: 34 * k, opacity: eOut(prog(t, T.depFill + 0.3, T.depFill + 0.7))}}>
                  <span style={{color: C.orD}}>à la réservation</span><span style={{color: C.grey}}>le reste à l’arrivée</span>
                </div>
                <Caption t={t} a={T.depFill + 0.55} y={L.info.cap} k={k} color={C.ink}>Mobile Money ou portefeuille ResyFlex</Caption>
                <Caption t={t} a={T.depFill + 0.85} y={L.info.cap + 62 * k} k={k} size={34} weight={500}>
                  <svg width={30 * k} height={30 * k} viewBox="0 0 24 24" fill="none" stroke={C.grey} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"
                    style={{verticalAlign: '-4px', marginRight: 10 * k}}><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
                  conservé par ResyFlex jusqu’à votre arrivée
                </Caption>
              </>
            )}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 4. SÉJOURNEZ : le QR code de réservation scanné à l'arrivée
const QR_N = (QR as number[][]).length;
const qrCenter = (L: Lay) => ({x: W / 2, y: L.info.cy});
const Stay: React.FC<{t: number; L: Lay}> = ({t, L}) => {
  if (t < T.stay - 0.2 || t > T.lib + 0.7) return null;
  const k = L.info.k, c = qrCenter(L), Q = 500 * k, pad = 40 * k, cell = (Q - 2 * pad) / QR_N;
  const inS = spr(t, T.stay + 0.02, 2.0, 0.6);
  const sc = prog(t, T.scan - 0.05, T.scan + 0.62);
  const ok = spr(t, T.ok, 2.4, 0.55);
  const br = eOut5(prog(t, T.scan - 0.25, T.scan + 0.05));
  const BR = Q / 2 + 26 * k + 18 * k * (1 - br);
  return (
    <AbsoluteFill>
      <StepHead n={3} label="Arrivée validée par QR code" t={t} a={T.stay + 0.1} L={L} />
      <div style={{position: 'absolute', left: c.x - Q / 2, top: c.y - Q / 2, width: Q, height: Q, borderRadius: 40 * k, background: '#fff',
        boxShadow: '0 30px 70px rgba(22,24,29,0.14)', transform: `scale(${lerp(0.55, 1, inS)})`, opacity: clamp(inS * 6)}}>
        <svg width={Q} height={Q} style={{position: 'absolute', inset: 0}}>
          {(QR as number[][]).map((row, r) => row.map((v, col) => {
            if (!v) return null;
            const p = eOut(prog(t, T.stay - 0.04 + (r + col) * 0.008, T.stay + 0.08 + (r + col) * 0.008));
            if (p <= 0) return null;
            const s = cell * p;
            return <rect key={`${r}-${col}`} x={pad + col * cell + (cell - s) / 2} y={pad + r * cell + (cell - s) / 2} width={s + 0.6} height={s + 0.6} rx={s * 0.18} fill={C.ink} />;
          }))}
        </svg>
        {sc > 0 && sc < 1 && (
          <div style={{position: 'absolute', left: pad * 0.6, right: pad * 0.6, top: pad + (Q - 2 * pad) * eInOut(sc) - 70 * k, height: 70 * k,
            background: 'linear-gradient(to bottom, rgba(245,144,30,0), rgba(245,144,30,0.28))', borderBottom: `${6 * k}px solid ${C.or}`}} />
        )}
        {t >= T.ok && <div style={{position: 'absolute', inset: 0, borderRadius: 40 * k, background: `rgba(255,255,255,${0.55 * clamp(ok)})`}} />}
        {t >= T.ok && (
          <div style={{position: 'absolute', left: Q / 2 - 80 * k, top: Q / 2 - 80 * k, width: 160 * k, height: 160 * k, borderRadius: '50%', background: '#16A34A',
            transform: `scale(${ok})`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 16px 40px rgba(22,163,74,0.35)'}}>
            <svg width={86 * k} height={86 * k} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12.5l4.5 4.5L19 7.5" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - eOut(prog(t, T.ok + 0.08, T.ok + 0.35))} />
            </svg>
          </div>
        )}
      </div>
      {/* viseur du scan */}
      {br > 0 && t < T.ok + 0.4 && [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], i) => (
        <div key={i} style={{position: 'absolute', left: c.x + sx * BR - (sx > 0 ? 70 * k : 0), top: c.y + sy * BR - (sy > 0 ? 70 * k : 0), width: 70 * k, height: 70 * k,
          opacity: br * (1 - prog(t, T.ok, T.ok + 0.4)),
          borderLeft: sx < 0 ? `${8 * k}px solid ${C.or}` : undefined, borderRight: sx > 0 ? `${8 * k}px solid ${C.or}` : undefined,
          borderTop: sy < 0 ? `${8 * k}px solid ${C.or}` : undefined, borderBottom: sy > 0 ? `${8 * k}px solid ${C.or}` : undefined,
          borderRadius: `${sx < 0 && sy < 0 ? 22 * k : 0}px ${sx > 0 && sy < 0 ? 22 * k : 0}px ${sx > 0 && sy > 0 ? 22 * k : 0}px ${sx < 0 && sy > 0 ? 22 * k : 0}px`}} />
      ))}
      <Caption t={t} a={T.stay + 0.5} y={L.info.cap + (L.H === 1350 ? 10 : 30)} k={k}>Le propriétaire le scanne à votre arrivée</Caption>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 5. Liberté / Confort : le symbole ouvre une photo plein cadre
const Bleed: React.FC<{t: number; L: Lay}> = ({t, L}) => {
  if (t < T.lib - 0.1 || t >= T.ser) return null;
  const c = qrCenter(L);
  const zp = prog(t, T.lib - 0.1, T.lib + 0.5);
  const s = logZ(0.7, 105, eIn(zp) * 0.55 + eInOut(zp) * 0.45);
  const clip = zp < 1 ? `path('${markPath(c.x - 53 * s, c.y - 33 * s, s)}')` : undefined;
  const whip = eInOut(prog(t, T.conf - 0.12, T.conf + 0.26));
  const fs = L.bleed.fs;
  return (
    <AbsoluteFill style={{clipPath: clip}}>
      <AbsoluteFill style={{transform: `translateX(${-whip * W}px)`}}>
        <Img src={staticFile('img/p03.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 55%',
          transform: `scale(${logZ(1.18, 1.0, eOut(prog(t, T.lib - 0.1, T.conf + 0.2)))})`}} />
      </AbsoluteFill>
      {t > T.conf - 0.15 && (
        <AbsoluteFill style={{transform: `translateX(${(1 - whip) * W}px)`}}>
          <Img src={staticFile('img/p02.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 40%',
            transform: `scale(${logZ(1.0, 1.08, prog(t, T.conf, T.ser))})`}} />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: 'linear-gradient(to top, rgba(12,12,14,0.62) 0%, rgba(12,12,14,0.18) 38%, rgba(12,12,14,0) 55%)'}} />
      <div style={{position: 'absolute', left: L.chap.x, top: L.bleed.y}}>
        <Roll text="Liberté." t={t} a={T.lib + 0.28} b={T.conf - 0.1} fs={fs} color="#fff" />
      </div>
      <div style={{position: 'absolute', left: L.chap.x, top: L.bleed.y}}>
        <Roll text="Confort." t={t} a={T.conf + 0.08} fs={fs} color="#fff" />
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 6. Sérénité : les badges de vérification du site
const Serenity: React.FC<{t: number; L: Lay}> = ({t, L}) => {
  if (t < T.ser || t > T.own + 0.4) return null;
  const k = L.info.k, cy = L.info.cy;
  const up = eInOut(prog(t, T.serUp, T.serUp + 0.45));
  const settle = 1 + 0.035 * (1 - eOut5(prog(t, T.ser, T.ser + 0.4)));
  const sc = lerp(1, L.chap.fs / L.bleed.fs, up) * settle;
  const x = lerp(L.chap.x, L.chap.x, up), y = lerp(L.bleed.y, L.chap.y, up);
  const exit = eInOut(prog(t, T.own - 0.12, T.own + 0.3)) * W * 1.15;
  const p1 = spr(t, T.pre, 2.2, 0.55), p2 = spr(t, T.ver, 2.2, 0.55);
  const line = eInOut(prog(t, T.pre + 0.3, T.ver));
  const yPre = cy - 190 * k, yVer = cy + 210 * k, bk = 4.6 * k;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: x, top: y, transform: `scale(${sc})`, transformOrigin: '0 0'}}>
        <Roll text="Sérénité." t={t} a={-10} b={T.own - 0.2} fs={L.bleed.fs} />
      </div>
      <div style={{position: 'absolute', left: L.chap.x + 4, top: L.chap.sub}}>
        <Roll text="Des résidences vérifiées" t={t} a={T.serUp + 0.3} b={T.own - 0.25} fs={L.chap.subFs} font={UI} weight={600} color={C.grey} stagger={0.007} lh={1.25} />
      </div>
      <AbsoluteFill style={{transform: `translateX(${-exit}px)`}}>
        {/* fil qui relie les deux niveaux */}
        <svg width={W} height={L.H} style={{position: 'absolute', inset: 0}}>
          <line x1={W / 2} y1={yPre + 120 * k} x2={W / 2} y2={lerp(yPre + 120 * k, yVer - 70 * k, line)} stroke="#D8CDBF" strokeWidth={5 * k} strokeDasharray={`${2 * k} ${14 * k}`} strokeLinecap="round" />
        </svg>
        {t >= T.pre && (
          <div style={{position: 'absolute', left: 0, width: W, top: yPre - 40 * k, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 * k}}>
            <div style={{transform: `scale(${lerp(0.5, 1, p1)})`, opacity: clamp(p1 * 3)}}><Badge kind="pre" k={bk} style={{boxShadow: '0 14px 30px rgba(234,179,8,0.25)'}} /></div>
            <div style={{fontFamily: UI, fontWeight: 600, fontSize: 42 * k, color: C.grey, opacity: eOut(prog(t, T.pre + 0.15, T.pre + 0.5))}}>vérification en ligne</div>
          </div>
        )}
        {t >= T.ver && (
          <div style={{position: 'absolute', left: 0, width: W, top: yVer - 40 * k, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 * k}}>
            <div style={{transform: `scale(${lerp(0.5, 1, p2)})`, opacity: clamp(p2 * 3)}}><Badge kind="ver" k={bk} style={{boxShadow: '0 14px 30px rgba(22,163,74,0.28)'}} /></div>
            <div style={{fontFamily: UI, fontWeight: 600, fontSize: 42 * k, color: C.grey, opacity: eOut(prog(t, T.ver + 0.15, T.ver + 0.5))}}>contrôle sur place</div>
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 7. PROPRIÉTAIRES : page partenaire du site
const Owners: React.FC<{t: number; L: Lay}> = ({t, L}) => {
  if (t < T.own - 0.2 || t >= T.end) return null;
  const g = phoneGeom(L);
  const enter = (1 - eInOut(prog(t, T.own - 0.12, T.own + 0.3))) * W * 1.15;
  const press = t >= T.ownTap ? 1 - 0.035 * Math.sin(Math.PI * prog(t, T.ownTap, T.ownTap + 0.3)) : 1;
  const drift = logZ(1, 1.16, eInOut(prog(t, T.own + 0.4, T.ownTap + 0.05)));
  return (
    <AbsoluteFill style={{transform: `translateX(${enter}px)`}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${drift * press})`, transformOrigin: `${W / 2}px ${g.top}px`}}>
        <Phone L={L}>
          <Full src="scr_partner.jpg" />
          <Ripple t={t} t0={T.ownTap} x={BTN_PARTNER.x} y={BTN_PARTNER.y} r={160} />
        </Phone>
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 8. fin : logo, adresse du site
const URL_TXT = 'resy-flex.com';
const End: React.FC<{t: number; L: Lay}> = ({t, L}) => {
  if (t < T.end) return null;
  const lw = L.end.w, lh = lw * 330 / 1400, mw = lw * 539 / 1400;
  const lx = W / 2 - lw / 2, ly = L.end.cy - lh / 2;
  const xf = (i: number) => {
    const s = spr(t, T.end - 0.04 + [0.06, 0, 0.1, 0.04][i], 2.6, 0.75);
    const d = [-26, 18, -34, 30][i] * (1 - s);
    return {dx: d, dy: -d, o: 1};
  };
  const rev = eOut5(prog(t, T.end + 0.12, T.end + 0.6));
  const push = logZ(1, 1.045, prog(t, T.end, DUR));
  const pill = spr(t, T.url - 0.35, 2.0, 0.65);
  const n = clamp(Math.floor((t - T.url) / 0.055) + 1, 0, URL_TXT.length);
  const fsU = L.H === 1350 ? 52 : 58;
  const arrow = spr(t, T.url + URL_TXT.length * 0.055 + 0.1, 2.4, 0.55);
  return (
    <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: `${W / 2}px ${L.end.cy + 120}px`}}>
      <div style={{position: 'absolute', left: lx, top: ly, width: lw, height: lh, clipPath: `inset(0 ${100 - lerp(38.5, 100, rev)}% 0 40%)`, transform: `translateX(${-50 * (1 - rev)}px)`}}>
        <Img src={staticFile('img/logo-full.png')} style={{width: lw, height: lh}} />
      </div>
      <div style={{position: 'absolute', left: lx, top: ly}}><MarkSvg w={mw} xf={xf} /></div>
      {t > T.url - 0.35 && (
        <div style={{position: 'absolute', left: 0, width: W, top: L.end.url, display: 'flex', justifyContent: 'center'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 22, padding: '22px 22px 22px 40px', borderRadius: 999, background: '#fff', minWidth: 600,
            boxShadow: '0 24px 60px rgba(22,24,29,0.14)', transform: `scale(${lerp(0.7, 1, pill)})`, opacity: clamp(pill * 3)}}>
            <svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke={C.grey} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9.5" /><path d="M2.5 12h19M12 2.5c2.8 3 2.8 16 0 19M12 2.5c-2.8 3-2.8 16 0 19" />
            </svg>
            <div style={{fontFamily: HEAD, fontWeight: 700, fontSize: fsU, color: C.ink, flex: 1, letterSpacing: -0.5, whiteSpace: 'pre'}}>
              {URL_TXT.slice(0, n)}
              <span style={{display: 'inline-block', width: 4, height: fsU * 0.9, background: C.ink, marginLeft: 3, verticalAlign: '-6px',
                opacity: n < URL_TXT.length || Math.floor(t / 0.4) % 2 === 0 ? 1 : 0}} />
              <span style={{opacity: 0}}>{URL_TXT.slice(n)}</span>
            </div>
            <div style={{width: 84, height: 84, borderRadius: '50%', background: C.or, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${arrow})`}}>
              <svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

export const Film: React.FC<{audio?: boolean}> = ({audio = true}) => {
  useFonts();
  const t = useT();
  const L = useLay();
  return (
    <AbsoluteFill style={{background: C.cream, overflow: 'hidden'}}>
      <Hook t={t} L={L} />
      <LogoOpen t={t} L={L} />
      <Find t={t} L={L} />
      <Book t={t} L={L} />
      <Stay t={t} L={L} />
      <Chapters t={t} L={L} />
      <Bleed t={t} L={L} />
      <Serenity t={t} L={L} />
      <Owners t={t} L={L} />
      <End t={t} L={L} />
      {audio && <Audio src={staticFile('audio/mix.wav')} />}
    </AbsoluteFill>
  );
};
