// Les deux moitiés : à gauche la réservation classique, à droite ResyFlex.
import React from 'react';
import {Img, staticFile} from 'remotion';
import {C, HEAD, SANS, T, Abs, Check, clamp, prog, lerp, eOut, eIn, eInOut, pop, win, wobble} from './kit';
import {Person, moodAt, poseAt, blinkAt, Mood, Pose} from './people';
import {Phone, SW, SH, HomeScreen, AppOpen, FeedScreen, CallScreen, ChatScreen, TransferScreen, GalleryScreen, RFHome, RFList, RFDetail, OwnerNotif, RFAvailable, RFPay, RFQR, PartnerScan, RFStay, OwnerDash, clock} from './phone';

// ------------------------------------------------------------------ enchaînement d'écrans (glissé latéral)
type Item = {at: number; r: (t: number) => React.ReactNode};
const Seq: React.FC<{t: number; items: Item[]; d?: number}> = ({t, items, d = 0.32}) => {
  let i = 0; while (i < items.length - 1 && t >= items[i + 1].at) i++;
  const cur = items[i], k = i > 0 ? eInOut(prog(t, cur.at, cur.at + d)) : 1;
  return <>
    {k < 1 && i > 0 ? <div style={{position: 'absolute', inset: 0, transform: `translateX(${-k * 40}%)`, opacity: 1 - k}}>{items[i - 1].r(t)}</div> : null}
    <div style={{position: 'absolute', inset: 0, transform: `translateX(${(1 - k) * 100}%)`}}>{cur.r(t)}</div>
  </>;
};
const Bubble: React.FC<{t: number; a: number; b: number; x: number; y: number; text: string; tail?: 'l' | 'r' | 'b'; color?: string; bg?: string; size?: number; w?: number}> = ({t, a, b, x, y, text, tail = 'b', color = C.ink, bg = '#fff', size = 25, w}) => {
  const k = win(t, a, b, 0.3, 0.3); if (k <= 0) return null; const s = pop(t, a, 0.35, 2);
  return <div style={{position: 'absolute', left: x, top: y, width: w, transform: `scale(${s})`, transformOrigin: tail === 'l' ? '0% 100%' : tail === 'r' ? '100% 100%' : '50% 100%', opacity: k,
    background: bg, color, borderRadius: 22, padding: '12px 18px', fontFamily: HEAD, fontWeight: 700, fontSize: size, lineHeight: 1.2, boxShadow: '0 10px 24px rgba(0,0,0,0.25)', textAlign: 'center'}}>
    {text}
    <div style={{position: 'absolute', bottom: -12, left: tail === 'l' ? 24 : tail === 'r' ? undefined : '50%', right: tail === 'r' ? 24 : undefined, marginLeft: tail === 'b' ? -12 : 0, width: 0, height: 0, borderLeft: '12px solid transparent', borderRight: '12px solid transparent', borderTop: `14px solid ${bg}`}} />
  </div>;
};
const Chip: React.FC<{t: number; a: number; text: string; ok?: boolean; y: number; x: number}> = ({t, a, text, ok = true, x, y}) => {
  if (t < a) return null; const k = pop(t, a, 0.35, 2);
  return <div style={{position: 'absolute', left: x, top: y, transform: `translateX(${(1 - k) * 40}px) scale(${0.8 + 0.2 * k})`, opacity: clamp(k * 1.4), display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', borderRadius: 30,
    background: '#fff', boxShadow: '0 8px 20px rgba(90,45,10,0.18)', fontFamily: HEAD, fontWeight: 700, fontSize: 21, color: C.ink, whiteSpace: 'nowrap'}}>{ok ? <Check s={26} /> : null}{text}</div>;
};
const Stamp: React.FC<{t: number; a: number; b: number; text: string; color: string; y: number}> = ({t, a, b, text, color, y}) => {
  const k = win(t, a, b, 0.15, 0.4); if (k <= 0) return null; const s = 1 + 0.8 * (1 - eOut(prog(t, a, a + 0.22)));
  return <div style={{position: 'absolute', left: 0, width: 540, top: y, display: 'flex', justifyContent: 'center', opacity: k}}>
    <div style={{transform: `rotate(-7deg) scale(${s})`, border: `6px solid ${color}`, color, borderRadius: 16, padding: '10px 20px', fontFamily: HEAD, fontWeight: 900, fontSize: 36, letterSpacing: 2, background: 'rgba(255,255,255,0.08)', textAlign: 'center', lineHeight: 1.05, whiteSpace: 'pre-line', maxWidth: 420}}>{text}</div>
  </div>;
};
const CHAR_Y = 210, PH_X = 80, PH_Y = 712;
export const LEFT_BG = 'linear-gradient(180deg,#3d424e 0%,#272a32 55%,#1b1d23 100%)', RIGHT_BG = 'linear-gradient(180deg,#fff4e6 0%,#ffe3c4 55%,#ffd2a6 100%)';
export const TENSION_BG = 'radial-gradient(circle at 50% 110%, rgba(239,68,68,0.55), rgba(239,68,68,0) 65%)';
export const tensionAt = (t: number) => Math.max(win(t, 47, 55.2, 0.8, 0.6), win(t, 68, 97.5, 1.0, 0.5)) * (0.55 + 0.45 * Math.sin(t * 3.4));
export const darkAt = (t: number) => eInOut(prog(t, T.dark, 96.5));

// ================================================================== GAUCHE
export const Left: React.FC<{t: number; bare?: boolean}> = ({t, bare}) => {
  const tMood: [number, Mood][] = [[0, 'neutral'], [9.4, 'neutral'], [13.6, 'worried'], [15.0, 'neutral'], [16.3, 'worried'], [37.0, 'sad'], [41.2, 'frustrated'], [45.0, 'neutral'], [47.3, 'worried'], [53.7, 'surprised'], [54.4, 'worried'], [65.2, 'smile'], [68.4, 'surprised'], [70.8, 'angry'], [73.4, 'worried'], [81.2, 'sad'], [87.8, 'frustrated']];
  const tPose: [number, Pose][] = [[0, 'hold'], [12.3, 'phoneEar'], [14.5, 'hold'], [17.5, 'headHand'], [19.2, 'hold'], [37.1, 'headHand'], [38.8, 'hold'], [53.8, 'headHand'], [55.2, 'hold'], [65.2, 'none'], [70.8, 'present'], [72.6, 'hold'], [87.8, 'none']];
  const oMood: [number, Mood][] = [[0, 'neutral'], [68.2, 'suspicious'], [73.0, 'frustrated'], [81.0, 'angry'], [87.8, 'suspicious']];
  const oPose: [number, Pose][] = [[0, 'none'], [73.0, 'thumb'], [74.2, 'none'], [81.0, 'chin'], [87.8, 'none']];
  const duo = eInOut(prog(t, T.day, T.day + 0.6));
  const sweat = Math.max(win(t, 17.3, 34, 0.4, 0.5), win(t, 49.5, 60, 0.4, 0.5), win(t, 75.5, 97, 0.4, 0.5)) * (0.7 + 0.3 * Math.sin(t * 3));
  const time = t < T.wait ? clock(t, 21 * 60 + 14, 0.3 / 60) : t < 41.2 ? clock(t - T.wait, 21 * 60 + 16, 9) : clock(t, 9 * 60 + 2, 1 / 60);
  // tension rouge : doutes et arrivée
  const tension = Math.max(win(t, 47, 55.2, 0.8, 0.6), win(t, 68, 97.5, 1.0, 0.5)) * (0.55 + 0.45 * Math.sin(t * 3.4));
  const dark = eInOut(prog(t, T.dark, 96.5));
  const tv = <Person who="traveler" m={moodAt(tMood, t)} blink={blinkAt(t, 1)} look={t > 65 && t < 87.8 ? [0.8, 0] : [0, 0.6]} pose={poseAt(tPose, t)} sweat={sweat} size={400} />;
  const ow = <Person who="owner" m={moodAt(oMood, t)} blink={blinkAt(t, 4)} look={[0.8, 0]} pose={poseAt(oPose, t)} size={400} flip />;
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: bare ? 'transparent' : LEFT_BG}}>
    {bare ? null : <div style={{position: 'absolute', inset: 0, background: TENSION_BG, opacity: tension}} />}
    {/* personnages */}
    <Abs x={lerp(70, -40, duo)} y={CHAR_Y + lerp(0, 90, duo)} style={{transform: `scale(${lerp(1, 0.62, duo)})`, transformOrigin: '0 0'}}>{tv}</Abs>
    {duo > 0 ? <Abs x={lerp(560, 250, duo)} y={CHAR_Y + 90} style={{transform: 'scale(0.62)', transformOrigin: '0 0'}}>{ow}</Abs> : null}
    {/* questions qui assaillent le voyageur */}
    <Bubble t={t} a={T.q1} b={55.6} x={18} y={178} text="Paiement reçu ?" tail="r" size={22} bg="#fee2e2" color={C.redD} />
    <Bubble t={t} a={T.q2} b={55.6} x={250} y={252} text="Réservation confirmée ?" tail="l" size={22} w={250} bg="#fee2e2" color={C.redD} />
    <Bubble t={t} a={T.q3} b={55.6} x={40} y={420} text="Arnaque ?" tail="r" size={30} bg={C.red} color="#fff" />
    <Bubble t={t} a={16.4} b={18.9} x={300} y={200} text="…" tail="l" size={34} />
    {/* dialogue tendu à l'arrivée */}
    <Bubble t={t} a={T.lNoPay} b={72.7} x={230} y={190} w={290} text="Je ne vois pas votre paiement…" tail="r" size={22} />
    <Bubble t={t} a={T.lPaid} b={74.6} x={14} y={196} w={230} text="Mais j’ai payé !" tail="l" size={24} bg="#fee2e2" color={C.redD} />
    <Bubble t={t} a={T.lProof} b={77.0} x={250} y={196} w={270} text="Montrez-moi une preuve." tail="r" size={22} />
    <Bubble t={t} a={T.lNot} b={86.0} x={240} y={196} w={280} text="Ce n’est pas suffisant." tail="r" size={22} />
    {/* étiquettes du résultat */}
    {t > 88.4 ? <Abs x={36} y={560} style={{opacity: win(t, 88.4, 99, 0.3, 0.3), transform: `scale(${pop(t, 88.4)})`}}><span style={{background: C.red, color: '#fff', fontFamily: HEAD, fontWeight: 800, fontSize: 24, padding: '8px 16px', borderRadius: 20}}>Frustré</span></Abs> : null}
    {t > 89.3 ? <Abs x={330} y={560} style={{opacity: win(t, 89.3, 99, 0.3, 0.3), transform: `scale(${pop(t, 89.3)})`}}><span style={{background: C.red, color: '#fff', fontFamily: HEAD, fontWeight: 800, fontSize: 24, padding: '8px 16px', borderRadius: 20}}>Méfiant</span></Abs> : null}
    {/* le téléphone */}
    <Phone x={PH_X} y={PH_Y + wobble(t, T.noAnswer, 6, 30, 5)} rot={wobble(t, T.occupied, 2, 25, 4)}>
      <Seq t={t} items={[
        {at: 0, r: (tt) => <HomeScreen t={tt} tapApp="Social" tapAt={8.95} time={time} />},
        {at: T.feed, r: (tt) => <FeedScreen t={tt} t0={T.feed} time={time} />},
        {at: T.call, r: (tt) => <CallScreen t={tt} t0={T.call} tNo={T.noAnswer} time={time} />},
        {at: T.msg, r: (tt) => <ChatScreen t={tt} time={time} seenAt={T.seen} seenLabel="Vu" msgs={[{at: 14.95, me: true, text: 'Bonsoir, c’est disponible du 12 au 15 décembre ?'}, {at: T.later, me: false, sep: true, text: '3 heures plus tard'}, {at: T.occupied, me: false, text: 'Désolé, c’est déjà occupé.'}]} typing={[35.6, 37.0]} />},
        {at: T.again, r: (tt) => <FeedScreen t={tt} t0={T.again} time={time} />},
        {at: T.transfer - 0.6, r: (tt) => <TransferScreen t={tt} t0={T.transfer} time={time} />},
        {at: T.day + 0.6, r: (tt) => <ChatScreen t={tt} time={time} seenAt={1e9} msgs={[{at: 66.0, me: true, text: 'Bonjour, je suis devant la résidence 🙂'}, {at: 69.5, me: true, text: 'Voici la preuve du transfert'}]} />},
        {at: T.lShots, r: (tt) => <GalleryScreen t={tt} t0={T.lShots} time={time} />},
        {at: 88.0, r: (tt) => <ChatScreen t={tt} time={time} seenAt={90.4} seenLabel="Vu" msgs={[{at: 88.6, me: true, text: 'Et mon argent ?'}]} />},
      ]} />
    </Phone>
    <Stamp t={t} a={T.classic} b={10.2} text={'RÉSERVATION\nCLASSIQUE'} color={C.red} y={530} />
    {/* l'écran devient sombre */}
    {bare ? null : <div style={{position: 'absolute', inset: 0, background: '#07080b', opacity: dark * 0.82}} />}
  </div>;
};

// ================================================================== DROITE
const LINK_PHONES: [number, number][] = [[18, 700], [282, 700]];
export const Right: React.FC<{t: number; bare?: boolean}> = ({t, bare}) => {
  const tMood: [number, Mood][] = [[0, 'neutral'], [21.4, 'smile'], [40.6, 'happy'], [44.8, 'smile'], [56.4, 'happy'], [60.5, 'smile'], [65.2, 'smile'], [68.8, 'happy'], [70.6, 'smile'], [74.7, 'happy'], [76.0, 'smile'], [83.6, 'happy'], [87.8, 'happy']];
  const tPose: [number, Pose][] = [[0, 'hold'], [42.6, 'thumb'], [44.6, 'hold'], [65.2, 'none'], [70.64, 'present'], [74.8, 'none'], [84.0, 'thumb'], [86.6, 'none'], [87.8, 'none'], [92.5, 'thumb']];
  const gMood: [number, Mood][] = [[0, 'smile'], [33.0, 'neutral'], [36.0, 'smile'], [38.3, 'happy'], [40, 'smile'], [68.66, 'happy'], [71, 'smile'], [74.7, 'happy'], [76.5, 'smile'], [83.4, 'happy']];
  const gPose: [number, Pose][] = [[0, 'hold'], [39.6, 'hold'], [65.2, 'none'], [68.66, 'wave'], [70.4, 'none'], [72.78, 'hold'], [76.9, 'none'], [83.2, 'give'], [84.6, 'none']];
  const time = clock(t, 21 * 60 + 14, 1 / 60);
  // qui occupe la zone personnage
  const owner = win(t, T.notif - 0.2, T.informed, 0.45, 0.45);       // la gérante reçoit la demande
  const chips = win(t, T.chips - 0.2, 28.7, 0.35, 0.35);
  const duo = eInOut(prog(t, T.day, T.day + 0.6)) * (1 - eInOut(prog(t, 87.4, 88.0)));
  const stay = eInOut(prog(t, 87.4, 88.0));
  const solo = 1 - Math.max(owner, duo, stay);
  const tv = (look: [number, number]) => <Person who="traveler" m={moodAt(tMood, t)} blink={blinkAt(t, 2)} look={look} pose={poseAt(tPose, t)} size={400} />;
  const ge = (flip: boolean) => <Person who="manager" m={moodAt(gMood, t)} blink={blinkAt(t, 5)} look={[flip ? 0.8 : 0, flip ? 0 : 0.6]} pose={poseAt(gPose, t)} size={400} flip={flip} />;
  const keysK = eInOut(prog(t, T.keys + 0.1, T.keys + 0.9));
  const two = eOut(prog(t, 88.0, 88.6));
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: bare ? 'transparent' : RIGHT_BG}}>
    <div style={{position: 'absolute', left: -120, top: 80, width: 520, height: 520, borderRadius: 400, background: 'radial-gradient(circle, rgba(255,255,255,0.75), rgba(255,255,255,0))'}} />
    {/* décor de l'arrivée : l'entrée de la résidence */}
    {duo > 0 ? <div style={{position: 'absolute', left: 0, top: 150, width: 540, height: 500, opacity: duo}}>
      <div style={{position: 'absolute', left: 170, top: 20, width: 200, height: 440, borderRadius: '100px 100px 0 0', background: 'linear-gradient(180deg,#fff7e8,#ffd89e)', boxShadow: 'inset 0 0 0 14px #c9824a'}} />
      <div style={{position: 'absolute', left: 30, top: 300, width: 70, height: 160, borderRadius: 40, background: '#7fbd69'}} /><div style={{position: 'absolute', left: 440, top: 290, width: 74, height: 170, borderRadius: 40, background: '#6fae5e'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 452, height: 60, background: '#e9c79f'}} />
    </div> : null}
    {stay > 0 ? <div style={{position: 'absolute', left: 0, top: 120, width: 540, height: 560, opacity: stay, overflow: 'hidden'}}>
      <Img src={staticFile('img/stay.jpg')} style={{position: 'absolute', left: -200, top: 0, height: 560, transform: `scale(${1 + (t - 88) * 0.01})`}} />
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,rgba(255,244,230,0.1),rgba(255,227,196,0.85) 92%)'}} />
    </div> : null}
    {/* personnages */}
    {solo > 0.01 ? <Abs x={70 - chips * 95} y={CHAR_Y + chips * 60} style={{opacity: solo, transform: `scale(${1 - chips * 0.42})`, transformOrigin: '0 0'}}>{tv([0, 0.6])}</Abs> : null}
    {owner > 0.01 ? <Abs x={70 + (1 - owner) * 300} y={CHAR_Y} style={{opacity: owner}}>{ge(false)}</Abs> : null}
    {owner > 0.01 ? <Abs x={0} y={CHAR_Y + 440} w={540} style={{textAlign: 'center', opacity: owner}}><span style={{background: '#fff', color: C.orD, fontFamily: HEAD, fontWeight: 800, fontSize: 22, padding: '8px 18px', borderRadius: 20, boxShadow: '0 6px 16px rgba(0,0,0,0.12)'}}>La propriétaire</span></Abs> : null}
    {duo > 0.01 ? <>
      <Abs x={lerp(-300, -40, eOut(prog(t, T.arrive - 0.3, T.arrive + 0.6)))} y={CHAR_Y + 90} style={{transform: 'scale(0.62)', transformOrigin: '0 0', opacity: duo}}>{tv([0.8, 0])}</Abs>
      <Abs x={250} y={CHAR_Y + 90} style={{transform: 'scale(0.62)', transformOrigin: '0 0', opacity: duo}}>{ge(true)}</Abs>
    </> : null}
    {stay > 0.01 ? <Abs x={70} y={CHAR_Y + 30} style={{opacity: stay}}>{tv([0, 0])}</Abs> : null}
    <Bubble t={t} a={T.welcome} b={72.5} x={300} y={190} text="Bienvenue !" tail="r" size={26} bg={C.or} color="#fff" />
    <Bubble t={t} a={T.serene} b={87.3} x={150} y={170} w={240} text="Bon séjour !" tail="b" size={26} bg={C.green} color="#fff" />
    {/* les clés passent de la gérante au voyageur */}
    {t > T.keys + 0.1 && t < 87.6 ? <div style={{position: 'absolute', left: lerp(400, 150, keysK), top: lerp(420, 440, keysK) - Math.sin(Math.PI * keysK) * 90, transform: `rotate(${keysK * 340}deg)`, fontSize: 54, opacity: 1 - prog(t, 86.8, 87.4)}}>🔑</div> : null}
    {/* atouts ResyFlex */}
    {chips > 0 ? <div style={{position: 'absolute', left: 0, top: 0, opacity: chips}}>
      {['Photos professionnelles', 'Informations claires', 'Équipements', 'Localisation', 'Résidences vérifiées'].map((s, i) => <Chip key={s} t={t} a={T.chips + i * 0.32} text={s} x={i === 4 ? 150 : 200} y={190 + i * 74} />)}
    </div> : null}
    {/* le téléphone (ou les deux téléphones à la fin) */}
    <div style={{position: 'absolute', inset: 0, opacity: 1 - two}}>
      <Phone x={PH_X} y={PH_Y} glow={t > T.informed && t < T.informed + 1 ? 'rgba(22,163,74,0.6)' : undefined}>
        <Seq t={t} items={[
          {at: 0, r: (tt) => <><HomeScreen t={tt} tapApp="ResyFlex" tapAt={T.openApp - 0.25} time={time} /><AppOpen t={tt} at={T.openApp} from={[302, 390]}><RFHome t={tt} typeAt={T.search + 0.1} time={time} /></AppOpen></>},
          {at: T.list, r: (tt) => <RFList t={tt} t0={T.list} />},
          {at: T.dates - 0.1, r: (tt) => <RFDetail t={tt} datesAt={T.dates + 0.05} askAt={T.ask} />},
          {at: T.notif - 0.1, r: (tt) => <OwnerNotif t={tt} notifAt={T.notifCard} smsAt={T.sms} confirmAt={T.confirm} time={time} />},
          {at: T.informed - 0.1, r: (tt) => <RFAvailable t={tt} t0={T.informed + 0.1} time={time} />},
          {at: T.secure - 0.15, r: (tt) => <RFPay t={tt} t0={T.secure} tap={T.payTap} docs={[T.doc1, T.doc2, T.doc3]} time={time} />},
          {at: T.present - 0.1, r: () => <RFQR time={time} />},
          {at: T.scan, r: (tt) => <PartnerScan t={tt} t0={T.scan} ok={T.scanOK} wallet={T.wallet} balance={T.balance} time={time} />},
        ]} />
      </Phone>
    </div>
    {two > 0 ? <div style={{position: 'absolute', inset: 0, opacity: two}}>
      {LINK_PHONES.map(([x, y], i) => <div key={i} style={{position: 'absolute', left: x, top: y, width: 380, height: 780, transform: 'scale(0.6)', transformOrigin: '0 0'}}>
        <Phone x={0} y={0}>{i === 0 ? <RFStay time={time} /> : <OwnerDash t={t} t0={89.2} time={time} />}</Phone></div>)}
      <Abs x={18} y={1180} w={228} style={{textAlign: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: 20, color: C.ink}}>Voyageur</Abs>
      <Abs x={282} y={1180} w={228} style={{textAlign: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: 20, color: C.ink}}>Propriétaire</Abs>
      <svg width={540} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <defs><filter id="gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter></defs>
        {(() => { const p = 'M246,930 C300,860 300,1000 282,930'; const d = 'M132,1010 C170,700 370,700 408,1010'; const k = eInOut(prog(t, T.link, T.link + 1.2)); const L = 420;
          return <g opacity={k > 0 ? 1 : 0}><path d={d} fill="none" stroke="#22c55e" strokeWidth="22" strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - k)} filter="url(#gl)" opacity="0.9" />
            <path d={d} fill="none" stroke="#dcfce7" strokeWidth="8" strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - k)} />
            {k >= 1 ? <circle cx={270} cy={778} r={14 + 4 * Math.sin(t * 6)} fill="#4ade80" filter="url(#gl)" /> : null}</g>; })()}
      </svg>
    </div> : null}
    <Stamp t={t} a={T.right} b={21.3} text="AVEC RESYFLEX" color={C.green} y={560} />
  </div>;
};
