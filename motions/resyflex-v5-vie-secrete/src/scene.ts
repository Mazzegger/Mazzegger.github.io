// Logique pure partagée (3D + calques 2D) : instants, trajectoires de la sphère, des téléphones, de la caméra.
import * as THREE from 'three';
import {Easing} from 'remotion';
import TL from './timeline.json';

export const W = 1080, H = 1920, FPS = TL.fps;
export const E: any = TL.ev;
export const BEAT = TL.beat, BAR0 = TL.bar0, BAR = TL.bar;
export type V3 = [number, number, number];

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const eOut = (k: number) => Easing.out(Easing.cubic)(clamp(k));
export const eIn = (k: number) => Easing.in(Easing.cubic)(clamp(k));
export const eInOut = (k: number) => Easing.inOut(Easing.cubic)(clamp(k));
export const eBack = (k: number, s = 1.6) => Easing.out(Easing.back(s))(clamp(k));
export const mulberry = (seed: number) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// oscillation amortie (rebond cartoon) déclenchée à t0
export const wobble = (t: number, t0: number, amp: number, freq = 22, damp = 7) => (t < t0 ? 0 : amp * Math.exp(-(t - t0) * damp) * Math.sin((t - t0) * freq));

// ------------------------------------------------------------------ spline de Hermite à tangentes en temps ; "s" = arrêt (vitesse nulle)
export type K = {t: number; p: V3; s?: boolean; up?: V3; l?: V3; fov?: number};
const tangent = (keys: K[], i: number, get: (k: K) => V3): V3 => {
  const k = keys[i]; if (k.s || i === 0 || i === keys.length - 1) return [0, 0, 0];
  const a = get(keys[i - 1]), b = get(keys[i + 1]), dt = keys[i + 1].t - keys[i - 1].t;
  return [(b[0] - a[0]) / dt, (b[1] - a[1]) / dt, (b[2] - a[2]) / dt];
};
export const spline = (keys: K[], t: number, get: (k: K) => V3 = (k) => k.p): V3 => {
  if (t <= keys[0].t) return get(keys[0]);
  const n = keys.length; if (t >= keys[n - 1].t) return get(keys[n - 1]);
  let i = 0; while (t > keys[i + 1].t) i++;
  const k0 = keys[i], k1 = keys[i + 1], dt = k1.t - k0.t, u = (t - k0.t) / dt;
  const p0 = get(k0), p1 = get(k1), m0 = tangent(keys, i, get), m1 = tangent(keys, i + 1, get);
  const h00 = 2 * u ** 3 - 3 * u ** 2 + 1, h10 = u ** 3 - 2 * u ** 2 + u, h01 = -2 * u ** 3 + 3 * u ** 2, h11 = u ** 3 - u ** 2;
  return [0, 1, 2].map((j) => h00 * p0[j] + h10 * dt * m0[j] + h01 * p1[j] + h11 * dt * m1[j]) as V3;
};

// ------------------------------------------------------------------ le monde
export const T_PHONE: V3 = [0, 0, 0];           // téléphone du voyageur (départ)
export const PH_W = 1.1, PH_H = 2.3, PH_Y = 1.19;  // taille et hauteur du centre
export const SCR_W = 1.0, SCR_H = 2.16;
export const BUTTON: V3 = [0, 0.352, 0.13];     // bouton « Demander la disponibilité » à l'écran
export const HOUSE_O: V3 = [-6.6, 0, -6.2];     // maison du propriétaire
export const O_PHONE: V3 = [-5.15, 0, -4.55];   // téléphone du propriétaire chez lui
export const O_YAW = 0.35;
export const QR_PAD: V3 = [2.75, 0, -1.7];      // forge du QR Code
export const RES: V3 = [12.9, 0, -0.4];         // la résidence
export const O_PHONE2: V3 = [13.55, 0, 2.55];   // le propriétaire à la porte
export const ROAD: V3[] = [[0.1, 0, 0.35], [1.7, 0, 1.75], [4.1, 0, 2.55], [6.6, 0, 1.75], [9.0, 0, 2.45], [11.3, 0, 3.05]];
export const ROAD_EXT: V3[] = [[-1.2, 0, -0.6], ...ROAD, [12.6, 0, 3.4], [15, 0, 3.6]];
export const roadCurve = new THREE.CatmullRomCurve3(ROAD.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
export const roadAt = (s: number): V3 => { const v = roadCurve.getPointAt(clamp(s)); return [v.x, v.y, v.z]; };

// ------------------------------------------------------------------ le téléphone du voyageur : il « marche » par bonds sur les temps
const J0 = E.journey[0], J1 = E.journey[1], HOPS = 8;
export const phoneT = (t: number) => {
  // renvoie position, lacet, bond (0..1) et écrasement
  if (t < J0) return {p: T_PHONE as V3, yaw: 0, hop: 0, sq: wobble(t, E.tap, 0.025, 30, 9)};
  const k = clamp((t - J0) / (J1 - J0)) * HOPS, i = Math.min(HOPS - 1, Math.floor(k)), f = t >= J1 ? 1 : k - i;
  const s0 = i / HOPS, s1 = (i + 1) / HOPS, s = lerp(s0, s1, eInOut(f));
  const p = roadAt(s); const hy = Math.sin(Math.PI * clamp(f)) * 0.42 * (t >= J1 ? 0 : 1);
  const a = roadAt(Math.max(0, s - 0.01)), b = roadAt(Math.min(1, s + 0.01));
  let yaw = Math.atan2(b[0] - a[0], b[2] - a[2]) * 0.0; // reste face caméra, léger dandinement
  yaw += Math.sin(Math.PI * f) * 0.18 * (i % 2 ? 1 : -1) * (t >= J1 ? 0 : 1);
  // à l'arrivée : se tourne vers le propriétaire pour le scan, puis revient
  const turn = eInOut(prog(t, J1 + 0.1, E.scan - 0.05)) * (1 - eInOut(prog(t, E.scanOK + 0.5, E.scanOK + 1.0)));
  yaw += turn * 0.85;
  // écrasement à chaque atterrissage
  let sq = 0; for (let j = 0; j <= HOPS; j++) sq += wobble(t, J0 + (j * (J1 - J0)) / HOPS, 0.12, 26, 9);
  return {p: [p[0], hy, p[2]] as V3, yaw, hop: f, sq};
};
export const phoneTCenter = (t: number): V3 => { const q = phoneT(t); return [q.p[0], q.p[1] + PH_Y, q.p[2]]; };
// position lisse (sans bonds), pour la caméra
export const phoneTSmooth = (t: number): V3 => roadAt(clamp((t - J0) / (J1 - J0)));

// ------------------------------------------------------------------ la sphère
export const S_HOME: V3 = [0.86, 0.44, 0.92];
export const S_WAIT: V3 = [-3.95, 0.92, -3.75];
export const S_QR: V3 = [QR_PAD[0], 1.15, QR_PAD[2] + 1.15];
export const S_SCAN: V3 = [12.45, 1.32, 2.95];
export const KEYS_AT: V3 = [RES[0] + 0.05, 0.95, RES[2] + 1.75];
export const KEYS_DROP: V3 = [12.15, 0.06, 3.55];
const journeyKeys = (): K[] => {
  const ks: K[] = [];
  for (let i = 1; i <= 7; i++) { const t = J0 + (i * (J1 - J0)) / 8; const s = Math.min(1, i / 8 + 0.07); const r = roadAt(s); ks.push({t, p: [r[0], 1.15 + 0.12 * (i % 2), r[2] + 0.15]}); }
  return ks;
};
export const SPH_KEYS: K[] = [
  {t: E.seed, p: BUTTON, s: true},
  {t: 3.55, p: [0.45, 0.62, 0.7]},
  {t: E.born, p: S_HOME, s: true},
  {t: E.go1, p: S_HOME, s: true},
  {t: 6.85, p: [1.3, 0.95, -0.75]},
  {t: 7.4, p: [-1.9, 2.4, -2.7]},
  {t: E.arrive1, p: S_WAIT, s: true},
  {t: 8.28, p: S_WAIT, s: true},
  {t: E.deliver, p: [O_PHONE[0] + 0.45, 1.2, O_PHONE[2] + 0.5], s: true},
  {t: 8.85, p: S_WAIT, s: true},
  {t: 12.75, p: S_WAIT, s: true},
  {t: 13.02, p: [S_WAIT[0], 1.85, S_WAIT[2]]},
  {t: 13.3, p: S_WAIT, s: true},
  {t: E.go2, p: S_WAIT, s: true},
  {t: 13.95, p: [-1.9, 2.3, -2.6]},
  {t: 14.32, p: [1.35, 1.0, -0.75]},
  {t: E.arrive2, p: S_HOME, s: true},
  {t: E.goQR, p: S_HOME, s: true},
  {t: E.atQR, p: S_QR, s: true},
  {t: E.jump, p: S_QR, s: true},
  {t: 22.76, p: [QR_PAD[0], 2.45, QR_PAD[2] + 0.2]},
  {t: E.stamp, p: [QR_PAD[0], 0.42, QR_PAD[2]], s: true},
  {t: 23.55, p: [2.1, 1.35, -0.4]},
  {t: 24.35, p: [1.25, 1.15, 0.95], s: true},
  {t: J0, p: [1.4, 1.15, 1.25], s: true},
  ...journeyKeys(),
  {t: J1, p: S_SCAN, s: true},
  {t: E.keys, p: S_SCAN, s: true},
  {t: E.carry[0], p: KEYS_AT, s: true},
  {t: 34.35, p: [12.75, 1.5, 2.6]},
  {t: E.carry[1], p: [KEYS_DROP[0] + 0.1, 0.9, KEYS_DROP[2] - 0.05], s: true},
  {t: 40, p: [KEYS_DROP[0] + 0.1, 0.9, KEYS_DROP[2] - 0.05], s: true},
];
export const sphereBase = (t: number): V3 => spline(SPH_KEYS, t);
export const GREEN_WIN: [number, number][] = [[E.accept, 15.7], [E.scanOK, 31.15]];
export const greenAt = (t: number) => Math.max(...GREEN_WIN.map(([a, b]) => eOut(prog(t, a, a + 0.25)) * (1 - eInOut(prog(t, b - 0.5, b)))));
export const sphereScale = (t: number) => {
  if (t < E.seed) return 0;
  let s = t < E.born ? lerp(0.12, 0.45, eInOut(prog(t, E.seed, E.born - 0.15))) * (1 + 0.15 * Math.sin(t * 30) * prog(t, 3.6, E.born)) : 1 - wobble(t, E.born, 0.5, 18, 6) * 0 + 0;
  if (t >= E.born) s = eBack(prog(t, E.born, E.born + 0.32), 2.4);
  if (t >= E.dissolve[0]) s *= 1 - eIn(prog(t, E.dissolve[0], E.dissolve[0] + 0.55));
  if (t >= E.converge[0]) s = t < E.rebirth ? 0.15 * prog(t, E.converge[0], E.rebirth) : eBack(prog(t, E.rebirth, E.rebirth + 0.35), 2.4) * 1.25;
  return s;
};
// écrasements (squash) aux impacts
const SQ: [number, number][] = [[E.born, 0.3], [E.deliver, 0.18], [13.3, 0.25], [E.arrive2, 0.18], [E.atQR, 0.12], [E.stamp, 0.42], [24.35, 0.12], [J1, 0.15], [E.carry[0], 0.12], [E.carry[1], 0.14], [E.rebirth, 0.3]];
export const squashAt = (t: number) => {
  let s = 0; for (const [t0, a] of SQ) s += wobble(t, t0, a, 24, 7);
  // impatience : petits rebonds sur chaque temps pendant l'attente
  if (t > E.wait[0] && t < E.wait[1] + 0.2) { const b = (t - BAR0) / BEAT; s += 0.07 * Math.exp(-(b - Math.floor(b)) * 6) * (1 - 2 * ((b - Math.floor(b)) > 0.3 ? 0 : 0)); }
  return s;
};
export const bobAt = (t: number) => {
  let y = Math.sin(t * 2.4) * 0.04;
  if (t > E.wait[0] && t < E.wait[1] + 0.2) { const b = (t - BAR0) / BEAT; y += 0.12 * Math.abs(Math.sin(Math.PI * b)); }
  return y;
};
export const spherePos = (t: number): V3 => { const b = sphereBase(t); return [b[0], b[1] + bobAt(t), b[2]]; };

// ------------------------------------------------------------------ caméra
const jCam = (): K[] => {
  const ks: K[] = [];
  for (let i = 0; i <= 8; i++) { const t = J0 + (i * (J1 - J0)) / 8; const r = phoneTSmooth(t); const l: V3 = [r[0] + 0.45, 1.0, r[2] - 0.1]; ks.push({t, p: [l[0] - 0.9, 2.0, l[2] + 6.4], l, fov: 40}); }
  return ks;
};
const TOP: V3 = [3.1, 37, -1.6];
export const CAM_KEYS: K[] = [
  {t: 0, p: [2.6, 2.9, 11.5], l: [0.2, 1.75, 0], fov: 38, s: true},
  {t: 1.9, p: [0.45, 1.3, 3.7], l: [0.05, 1.05, 0], fov: 38, s: true},
  {t: 4.6, p: [0.75, 1.55, 5.3], l: [0.3, 1.05, 0.3], fov: 38},
  {t: E.go1, p: [0.7, 1.6, 5.5], l: [0.2, 1.05, 0.25], fov: 38, s: true},
  {t: 7.6, p: [-2.1, 2.5, 2.3], l: [-4.4, 1.05, -4.3], fov: 40},
  {t: 9.0, p: [-2.25, 2.1, 1.7], l: [-4.6, 1.1, -4.2], fov: 40},
  {t: 12.5, p: [-2.6, 1.95, 1.05], l: [-4.6, 1.1, -4.15], fov: 40, s: true},
  {t: 13.6, p: [-2.9, 2.3, 0.9], l: [-4.0, 1.2, -3.6], fov: 40},
  {t: 14.75, p: [0.85, 1.6, 5.4], l: [0.25, 1.1, 0.25], fov: 38},
  {t: 16.7, p: [0.9, 1.75, 5.3], l: [0.25, 1.2, 0.25], fov: 38},
  {t: 18.9, p: [1.2, 2.1, 5.6], l: [0.25, 1.35, 0.2], fov: 38},
  {t: 20.7, p: [3.9, 3.6, 3.2], l: [2.65, 0.55, -1.25], fov: 40},
  {t: 22.6, p: [3.7, 3.3, 2.6], l: [2.7, 0.6, -1.4], fov: 40, s: true},
  {t: 23.9, p: [1.3, 1.9, 5.6], l: [0.45, 1.15, 0.3], fov: 38},
  {t: 24.7, p: [0.9, 1.9, 6.0], l: [0.5, 1.05, 0.4], fov: 40},
  ...jCam(),
  {t: 30.0, p: [12.3, 2.7, 11.0], l: [12.4, 1.25, 2.6], fov: 40},
  {t: 33.2, p: [12.35, 2.6, 10.6], l: [12.4, 1.2, 2.6], fov: 40},
  {t: 35.6, p: [12.25, 2.2, 9.4], l: [12.2, 0.95, 3.0], fov: 40},
  {t: E.pull[0], p: [12.2, 2.25, 9.6], l: [12.15, 0.95, 3.0], fov: 40, s: true, up: [0, 1, 0]},
  {t: 39.2, p: [8.5, 13, 9], l: [5, 0, 0], fov: 40, up: [0.5, 1, 0]},
  {t: E.pull[1], p: TOP, l: [TOP[0], 0, TOP[2]], fov: 40, s: true, up: [1, 0, 0]},
  {t: 49, p: [TOP[0], TOP[1] - 1.2, TOP[2]], l: [TOP[0], 0, TOP[2]], fov: 40, up: [1, 0, 0]},
];
export const camAt = (t: number) => {
  const p = spline(CAM_KEYS, t), l = spline(CAM_KEYS, t, (k) => k.l!);
  const f = spline(CAM_KEYS, t, (k) => [k.fov ?? 40, 0, 0])[0];
  const u = spline(CAM_KEYS, t, (k) => k.up ?? [0, 1, 0]); const n = Math.hypot(...u) || 1;
  return {p, l, fov: f, up: [u[0] / n, u[1] / n, u[2] / n] as V3};
};
export const makeCam = (t: number) => {
  const {p, l, fov, up} = camAt(t);
  const c = new THREE.PerspectiveCamera(fov, W / H, 0.05, 400); c.up.set(...up); c.position.set(...p); c.lookAt(...l); c.updateMatrixWorld(); c.updateProjectionMatrix();
  return c;
};
export const project = (pt: V3, t: number): V3 => { const v = new THREE.Vector3(...pt).project(makeCam(t)); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z]; };
// position finale de la sphère (signature) : devant la caméra du plan final, au tiers haut de l'image
export const finalSphere = (t: number): V3 => {
  const c = makeCam(t); const v = new THREE.Vector3(0, 0.36, 0.5).unproject(c); const dir = v.sub(c.position).normalize();
  const p = c.position.clone().add(dir.multiplyScalar(6.5)); return [p.x, p.y, p.z];
};

// ------------------------------------------------------------------ QR Code (motif décoratif 25×25, repères de position réels)
export const QR_N = 25;
export const QR: boolean[][] = (() => {
  const r = mulberry(466), m: boolean[][] = [];
  for (let y = 0; y < QR_N; y++) { m.push([]); for (let x = 0; x < QR_N; x++) m[y].push(r() > 0.52); }
  const finder = (ox: number, oy: number) => { for (let y = -1; y < 8; y++) for (let x = -1; x < 8; x++) { const X = ox + x, Y = oy + y; if (X < 0 || Y < 0 || X >= QR_N || Y >= QR_N) continue;
    const d = Math.max(Math.abs(x - 3), Math.abs(y - 3)); m[Y][X] = d === 3 || d <= 1; } };
  finder(0, 0); finder(QR_N - 7, 0); finder(0, QR_N - 7);
  for (let i = 8; i < QR_N - 8; i++) { m[6][i] = i % 2 === 0; m[i][6] = i % 2 === 0; }
  for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) { const d = Math.max(Math.abs(x), Math.abs(y)); m[18 + y][18 + x] = d !== 1; }
  return m;
})();
