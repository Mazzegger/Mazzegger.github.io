import React, {useMemo, useState, useEffect} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {staticFile, delayRender, continueRender, Easing} from 'remotion';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {useThree} from '@react-three/fiber';
import GEO from './geo.json';
import SHAPES from './logo_mark_shapes.json';
import TL from './timeline.json';

export const W = 1080, H = 1920;
const E: any = TL.ev;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const eOut = (k: number) => Easing.out(Easing.cubic)(clamp(k));
export const eIn = (k: number) => Easing.in(Easing.cubic)(clamp(k));
export const eInOut = (k: number) => Easing.inOut(Easing.cubic)(clamp(k));
const eBack = (k: number) => Easing.out(Easing.back(1.4))(clamp(k));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const rad = (d: number) => (d * Math.PI) / 180;
const mulberry = (seed: number) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// ================================================================== caméra, environnement, utilitaires
type V3 = [number, number, number];
export type Key = {t: number; p: V3; l: V3; fov?: number};
export const camAt = (keys: Key[], t: number) => {
  if (t <= keys[0].t) return {p: keys[0].p, l: keys[0].l, fov: keys[0].fov ?? 34};
  const n = keys.length; if (t >= keys[n - 1].t) return {p: keys[n - 1].p, l: keys[n - 1].l, fov: keys[n - 1].fov ?? 34};
  let i = 0; while (t > keys[i + 1].t) i++;
  const u = (i + (t - keys[i].t) / (keys[i + 1].t - keys[i].t)) / (n - 1);
  const cp = new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...k.p)), false, 'centripetal').getPoint(u);
  const cl = new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...k.l)), false, 'centripetal').getPoint(u);
  const f0 = keys[i].fov ?? 34, f1 = keys[i + 1].fov ?? 34; const k = (t - keys[i].t) / (keys[i + 1].t - keys[i].t);
  return {p: [cp.x, cp.y, cp.z] as V3, l: [cl.x, cl.y, cl.z] as V3, fov: lerp(f0, f1, k)};
};
const Cam: React.FC<{p: V3; l: V3; fov: number; up?: V3}> = ({p, l, fov, up = [0, 1, 0]}) => {
  const {camera} = useThree(); const c = camera as THREE.PerspectiveCamera;
  c.up.set(...up); c.position.set(...p); c.fov = fov; c.aspect = W / H; c.near = 0.005; c.far = 600; c.updateProjectionMatrix(); c.lookAt(...l);
  return null;
};
export const project = (pt: V3, p: V3, l: V3, fov: number, up: V3 = [0, 1, 0]) => {
  const c = new THREE.PerspectiveCamera(fov, W / H, 0.005, 600); c.up.set(...up); c.position.set(...p); c.lookAt(...l); c.updateMatrixWorld(); c.updateProjectionMatrix();
  const v = new THREE.Vector3(...pt).project(c); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z] as V3;
};
const Env: React.FC<{intensity?: number}> = ({intensity = 1}) => {
  const {gl, scene} = useThree();
  useMemo(() => { const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; }, [gl, scene]);
  (scene as any).environmentIntensity = intensity;
  return null;
};
const useGlowTex = () => useMemo(() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
}, []);
const useBeamTex = () => useMemo(() => {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d')!;
  const gx = g.createLinearGradient(0, 0, 64, 0); gx.addColorStop(0, 'rgba(255,255,255,0)'); gx.addColorStop(0.5, 'rgba(255,255,255,1)'); gx.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gx; g.fillRect(0, 0, 64, 256);
  const gy = g.createLinearGradient(0, 0, 0, 256); gy.addColorStop(0, 'rgba(0,0,0,0)'); gy.addColorStop(0.6, 'rgba(0,0,0,1)'); gy.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-in'; g.fillStyle = gy; g.fillRect(0, 0, 64, 256); return new THREE.CanvasTexture(c);
}, []);
const useTexture = (url: string) => {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const [h] = useState(() => delayRender('tex ' + url));
  useEffect(() => { new THREE.TextureLoader().load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; setTex(t); continueRender(h); }, undefined, () => continueRender(h)); }, []);
  return tex;
};
const GL = {antialias: true, alpha: false, toneMapping: THREE.ACESFilmicToneMapping, logarithmicDepthBuffer: true} as any;

// ================================================================== 1. ESPACE : Terre en points lumineux
const sph = (lat: number, lon: number, r: number): V3 => [r * Math.cos(rad(lat)) * Math.sin(rad(lon)), r * Math.sin(rad(lat)), r * Math.cos(rad(lat)) * Math.cos(rad(lon))];
const R = 3;
export const SPACE_KEYS: Key[] = [
  {t: 0, p: [0.8, 1.2, 34], l: [0, 0, 0], fov: 32}, {t: 4.6, p: [0.3, 0.6, 21], l: [0, 0, 0], fov: 32},
  {t: 7.4, p: [0, 0.15, 14.5], l: [0, 0, 0], fov: 32}, {t: 9.45, p: [0, 0, R + 1.07], l: [0, 0, 0], fov: 32},
];
const fresnelMat = (color: string, power: number, intensity: number, side: THREE.Side) => new THREE.ShaderMaterial({
  uniforms: {c: {value: new THREE.Color(color)}, p: {value: power}, k: {value: intensity}}, transparent: true, depthWrite: false, side, blending: THREE.AdditiveBlending,
  vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
  fragmentShader: 'uniform vec3 c; uniform float p; uniform float k; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), p); gl_FragColor = vec4(c*f*k, f*k); }',
});
const GL_SPACE = {antialias: true, alpha: false, toneMapping: THREE.ACESFilmicToneMapping} as any;
export const Space: React.FC<{t: number}> = ({t}) => {
  const glow = useGlowTex();
  const {land, ci, stars} = useMemo(() => {
    const lp: number[] = [], cp: number[] = [];
    GEO.globe.forEach(([lon, lat, isCI]: number[]) => { if (!isCI) lp.push(...sph(lat, lon, R * 1.002)); });
    GEO.civDots.forEach(([, , lon, lat]: number[]) => cp.push(...sph(lat, lon, R * 1.003)));
    const r = mulberry(4); const sp: number[] = [];
    for (let i = 0; i < 2600; i++) { const u = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u); sp.push(s * Math.cos(a) * 140, u * 140, s * Math.sin(a) * 140); }
    const mk = (a: number[]) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); return g; };
    return {land: mk(lp), ci: mk(cp), stars: mk(sp)};
  }, []);
  const atm = useMemo(() => fresnelMat('#6aa8ff', 2.6, 1.1, THREE.BackSide), []);
  const rim = useMemo(() => fresnelMat('#ff9a3c', 3.2, 0.7, THREE.FrontSide), []);
  const {p, l, fov} = camAt(SPACE_KEYS, t);
  const ry = rad(5.5) - (1 - eOut(prog(t, 0, 7.2))) * rad(115);
  const rx = rad(7.5) * eOut(prog(t, 0, 7.2));
  const ciK = eOut(prog(t, E.ciGlow, E.ciGlow + 1.2)); const pulse = 1 + 0.25 * Math.sin((t - E.ciGlow) * 5) * ciK * (1 - prog(t, 7.4, 9));
  const close = prog(t, 7.6, 9.45);
  return <ThreeCanvas width={W} height={H} style={{position: 'absolute', inset: 0}} gl={GL_SPACE}>
    <color attach="background" args={['#020309']} />
    <Cam p={p} l={l} fov={fov} />
    <points geometry={stars}><pointsMaterial size={0.55} map={glow} color="#cfd8ff" transparent opacity={0.85} depthWrite={false} blending={THREE.AdditiveBlending} /></points>
    <group rotation={[rx, ry, 0]}>
      <mesh><sphereGeometry args={[R, 96, 64]} /><meshStandardMaterial color="#070b18" roughness={0.9} metalness={0} emissive="#0a1226" emissiveIntensity={0.6} /></mesh>
      <mesh material={rim}><sphereGeometry args={[R * 1.001, 96, 64]} /></mesh>
      <points geometry={land}><pointsMaterial size={0.05} map={glow} color="#9cc0ff" transparent opacity={1} depthWrite={false} blending={THREE.AdditiveBlending} /></points>
      <points geometry={ci}><pointsMaterial size={lerp(0.035, 0.012, close) * pulse} map={glow} color="#ff9a2e" transparent opacity={lerp(0.25, 1, ciK)} depthWrite={false} blending={THREE.AdditiveBlending} /></points>
      {/* halo orange au-dessus de la Côte d'Ivoire */}
      <sprite position={sph(7.6, -5.5, R * 1.02)} scale={[1.3, 1.3, 1]}>
        <spriteMaterial map={glow} color="#ff8a20" transparent opacity={0.55 * ciK * (1 - close)} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
    <mesh material={atm} scale={1.12}><sphereGeometry args={[R, 96, 64]} /></mesh>
    <ambientLight intensity={0.2} /><directionalLight position={[-6, 3, 8]} intensity={1.2} color="#9fc0ff" />
  </ThreeCanvas>;
};

// ================================================================== 2. CARTE : les points deviennent un pays en relief
export const CITY_ORDER = ['Abidjan', 'San-Pedro', 'Korhogo', 'Grand-Bassam', 'Bingerville', 'Boundiali', 'Grand-Lahou'];
const CIV = (GEO as any).civ;
const ABJ = CIV.cities['Abidjan'];
export const MAP_KEYS: Key[] = [
  {t: 9.25, p: [0, 26, 0.05], l: [0, 0, 0], fov: 32}, {t: 12.6, p: [4.3, 18, 15.5], l: [0, 0, -0.4], fov: 32},
  {t: 16.2, p: [-3.5, 15.5, 17.5], l: [0, 0.2, -0.5], fov: 32}, {t: 18.0, p: [-1.6, 13.5, 16.7], l: [0.3, 0.3, 0], fov: 32},
  {t: 20.0, p: [ABJ[0] + 1.6, 3.6, -ABJ[1] + 5.2], l: [ABJ[0], 1.1, -ABJ[1]], fov: 32}, {t: 21.95, p: [ABJ[0] + 0.05, 1.5, -ABJ[1] + 0.25], l: [ABJ[0], 1.2, -ABJ[1]], fov: 32},
];
export const MAP_TOP = 0.36;
export const MapWorld: React.FC<{t: number}> = ({t}) => {
  const glow = useGlowTex(); const beamTex = useBeamTex();
  const {geo, edges, dots, base} = useMemo(() => {
    const s = new THREE.Shape(CIV.pts.map(([x, y]: number[]) => new THREE.Vector2(x, y)));
    const g = new THREE.ExtrudeGeometry(s, {depth: 0.3, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 3, curveSegments: 6}); g.rotateX(-Math.PI / 2);
    const d = new THREE.BufferGeometry(); const n = GEO.civDots.length; d.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const b = GEO.civDots.map(([x, y]: number[]) => [x, y, Math.hypot(x - ABJ[0], y - ABJ[1])]);
    return {geo: g, edges: new THREE.EdgesGeometry(g, 25), dots: d, base: b};
  }, []);
  // les points ondulent depuis Abidjan puis se posent sur le relief qui monte
  const arr = dots.attributes.position.array as Float32Array;
  base.forEach(([x, y, dist]: number[], i: number) => {
    const delay = E.form[0] + dist * 0.17; const k = prog(t, delay, delay + 1.3);
    const wave = Math.sin(k * Math.PI) * (0.9 + 0.5 * Math.sin(i * 12.9898));
    arr[i * 3] = x; arr[i * 3 + 1] = MAP_TOP * eOut(prog(t, E.form[0], E.solid + 0.4)) + wave; arr[i * 3 + 2] = -y;
  });
  dots.attributes.position.needsUpdate = true;
  const sol = eOut(prog(t, E.form[0] + 0.6, E.solid + 0.6));
  const dotFade = 1 - 0.75 * prog(t, E.solid, E.solid + 1.2);
  const {p, l, fov} = camAt(MAP_KEYS, t);
  const camAng = Math.atan2(p[0] - ABJ[0], p[2] + ABJ[1]);
  return <ThreeCanvas width={W} height={H} style={{position: 'absolute', inset: 0}} gl={GL}>
    <color attach="background" args={['#050407']} />
    <fog attach="fog" args={['#050407', 18, 60]} />
    <Cam p={p} l={l} fov={fov} />
    <Env intensity={0.25} />
    <ambientLight intensity={0.15} /><directionalLight position={[5, 10, 6]} intensity={1.3} /><directionalLight position={[-6, 4, -5]} intensity={1.1} color="#ff9a40" />
    <gridHelper args={[60, 60, '#3a2410', '#1c130a']} position={[0, -0.01, 0]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}><planeGeometry args={[16, 16]} /><meshBasicMaterial map={glow} color="#ff6a00" transparent opacity={0.22 * sol} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
    <group scale={[1, Math.max(0.001, sol), 1]}>
      <mesh geometry={geo}><meshPhysicalMaterial color="#b85a12" metalness={0.3} roughness={0.55} clearcoat={0.3} emissive="#ff6a00" emissiveIntensity={0.03} /></mesh>
      <lineSegments geometry={edges}><lineBasicMaterial color="#ffd29a" transparent opacity={0.7} /></lineSegments>
    </group>
    <points geometry={dots}><pointsMaterial size={0.06} map={glow} color="#ffb257" transparent opacity={dotFade * 0.8} depthWrite={false} blending={THREE.AdditiveBlending} /></points>
    {CITY_ORDER.map((c, i) => {
      const [x, y] = CIV.cities[c]; const t0 = E.beams[i]; if (t < t0) return null;
      const k = eOut(prog(t, t0, t0 + 0.7)); const rip = prog(t, t0, t0 + 1.2); const hgt = 9 * k;
      return <group key={c} position={[x, MAP_TOP, -y]}>
        <mesh position={[0, hgt / 2, 0]} rotation={[0, camAng, 0]}><planeGeometry args={[0.16, hgt]} /><meshBasicMaterial map={beamTex} color="#ffb45c" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, hgt / 2, 0]}><cylinderGeometry args={[0.009, 0.009, Math.max(hgt, 0.001), 8]} /><meshBasicMaterial color="#fff3dc" /></mesh>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.7, 0.7]} /><meshBasicMaterial map={glow} color="#ffcf80" transparent opacity={0.7} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.08 + rip * 0.8, 0.1 + rip * 0.8, 48]} /><meshBasicMaterial color="#ffd29a" transparent opacity={1 - rip} /></mesh>
      </group>;
    })}
  </ThreeCanvas>;
};

// ================================================================== 3. VILLE : Abidjan miniature, et le symbole ResyFlex dans ses lumières
const GRID = 0.32, FOOT = 0.235, SC = 3.6;
const logoPolys = SHAPES.pieces.map((pts: number[][]) => pts.map(([x, y]) => [x * SC, -y * SC]));
const inPoly = (x: number, z: number, poly: number[][]) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c; } return c; };
const inLogo = (x: number, z: number) => logoPolys.some((p) => inPoly(x, z, p));
const bigPiece = logoPolys[2]; const bx = bigPiece.map((p) => p[0]), bz = bigPiece.map((p) => p[1]);
export const HERO = {x: (Math.min(...bx) + Math.max(...bx)) / 2 + 0.35, z: (Math.min(...bz) + Math.max(...bz)) / 2 + 0.2, w: 0.7, h: 3.6};
export const WIN = {w: 0.36, h: 0.48, y: 2.55};
export const WIN_POS: V3 = [HERO.x, WIN.y, HERO.z + HERO.w / 2 + 0.003];
const D_COVER = (WIN.h * 0.97) / (2 * Math.tan(rad(17)));
const WATER_Z = 8.6;
export const CITY_KEYS: Key[] = [
  {t: 21.7, p: [0.6, 40, 5.5], l: [0.6, 0, 0]}, {t: 24.2, p: [3, 24, 15], l: [1, 0, 0]}, {t: 25.3, p: [5.5, 13.5, 17.5], l: [1.5, 0.4, 0]},
  {t: 27.4, p: [7.8, 5.2, 10.5], l: [HERO.x + 0.8, 1.2, HERO.z]}, {t: 29.6, p: [HERO.x + 2.6, 3.4, HERO.z + 5.6], l: [HERO.x, 2.3, HERO.z]},
  {t: 31.7, p: [WIN_POS[0] + 0.45, WIN_POS[1] + 0.12, WIN_POS[2] + 2.2], l: WIN_POS}, {t: 33.5, p: [WIN_POS[0], WIN_POS[1], WIN_POS[2] + D_COVER], l: WIN_POS},
];
export const REVEAL_LOOK: V3 = [0, 0, 3.6];
export const CITY2_KEYS: Key[] = [
  {t: 40.25, p: [WIN_POS[0], WIN_POS[1], WIN_POS[2] + D_COVER], l: WIN_POS}, {t: 41.4, p: [WIN_POS[0] + 0.7, WIN_POS[1] + 0.3, WIN_POS[2] + 2.6], l: [HERO.x, 2.3, HERO.z]},
  {t: 42.7, p: [HERO.x + 3.5, 8, HERO.z + 10.5], l: [HERO.x * 0.5, 1, 0.5]}, {t: 43.9, p: [1, 34, 11], l: [0, 0, 1.5]},
  {t: TL.ev.reveal, p: [0, 70, REVEAL_LOOK[2] + 0.9], l: REVEAL_LOOK}, {t: 51, p: [0, 63, REVEAL_LOOK[2] + 0.8], l: REVEAL_LOOK},
];
type B = {x: number; z: number; h: number; logo: boolean; d: number};
const useCity = () => useMemo(() => {
  const r = mulberry(7); const bs: B[] = [];
  const nx = Math.floor(15 / GRID), nzN = Math.floor(23 / GRID), nzS = Math.floor(11 / GRID);
  for (let i = -nx; i <= nx; i++) for (let j = -nzN; j <= nzS; j++) {
    if (((i % 6) + 6) % 6 === 0 || ((j % 6) + 6) % 6 === 0) continue;               // avenues
    const x = i * GRID, z = j * GRID; if (z > WATER_Z - 0.2) continue;
    if (Math.abs(x - HERO.x) < 0.75 && Math.abs(z - HERO.z) < 0.75) continue;
    const logo = inLogo(x, z); const d = Math.hypot(x - HERO.x, z - HERO.z);
    const core = Math.exp(-(d * d) / 40);
    const h = 0.18 + r() ** 2.2 * 0.9 + core * (0.4 + r() * 1.3) + (logo ? 0.1 : 0);
    bs.push({x, z, h, logo, d});
  }
  return bs;
}, []);
const useWindowTex = () => useMemo(() => {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d')!; const r = mulberry(11);
  g.fillStyle = '#000'; g.fillRect(0, 0, 64, 128);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 6; x++) { if (r() < 0.55) { const w = 0.6 + r() * 0.4; g.fillStyle = `rgba(255,${Math.floor(190 + r() * 50)},${Math.floor(120 + r() * 60)},${w})`; g.fillRect(4 + x * 10, 4 + y * 7.8, 6, 4.5); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}, []);
const useHeroTex = () => useMemo(() => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 1024; const g = c.getContext('2d')!; const r = mulberry(31);
  g.fillStyle = '#000'; g.fillRect(0, 0, 256, 1024);
  const cols = 7, rows = 34, cw = 256 / cols, rh = 1024 / rows;
  for (let y = 1; y < rows; y++) for (let x = 0; x < cols; x++) { if (r() < 0.62) { g.fillStyle = `rgba(255,${Math.floor(185 + r() * 55)},${Math.floor(110 + r() * 70)},${0.55 + r() * 0.45})`; g.fillRect(x * cw + cw * 0.18, y * rh + rh * 0.2, cw * 0.64, rh * 0.55); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}, []);
const skyMat = () => new THREE.ShaderMaterial({
  uniforms: {top: {value: new THREE.Color()}, hor: {value: new THREE.Color()}, sun: {value: new THREE.Color()}}, side: THREE.BackSide, depthWrite: false,
  vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: 'uniform vec3 top; uniform vec3 hor; uniform vec3 sun; varying vec3 vP; void main(){ float h = clamp(vP.y,0.0,1.0); vec3 c = mix(hor, top, pow(h,0.55)); float s = pow(max(dot(vP, normalize(vec3(-0.75,0.1,-0.65))),0.0), 14.0); gl_FragColor = vec4(c + sun*s, 1.0); }',
});
export const City: React.FC<{t: number; part: 1 | 2}> = ({t, part}) => {
  const bs = useCity(); const winTex = useWindowTex(); const glow = useGlowTex(); const photo = useTexture(staticFile('img/abidjan.jpg'));
  const sky = useMemo(skyMat, []);
  const heroTex = useHeroTex();
  const {box, roof, cars, carData, logoGlow} = useMemo(() => {
    const bg = new THREE.BoxGeometry(1, 1, 1); bg.translate(0, 0.5, 0);
    const side = new THREE.MeshStandardMaterial({color: '#4a3628', roughness: 0.8, metalness: 0.05, emissive: new THREE.Color('#ffffff'), emissiveMap: winTex, emissiveIntensity: 0.3});
    const top = new THREE.MeshStandardMaterial({color: '#2a211b', roughness: 0.9});
    const box = new THREE.InstancedMesh(bg, [side, side, top, top, side, side], bs.length);
    const rg = new THREE.PlaneGeometry(1, 1); rg.rotateX(-Math.PI / 2);
    const roof = new THREE.InstancedMesh(rg, new THREE.MeshBasicMaterial({color: '#ffffff', toneMapped: false}), bs.length);
    roof.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(bs.length * 3), 3);
    // voitures : traînées lumineuses le long des avenues
    const r = mulberry(21); const cd: {axis: 0 | 1; lane: number; s: number; v: number; red: boolean}[] = [];
    const lanesX: number[] = [], lanesZ: number[] = [];
    for (let i = -48; i <= 48; i++) if (((i % 6) + 6) % 6 === 0) { const v = i * GRID; if (Math.abs(v) <= 15) lanesX.push(v); if (v < WATER_Z - 0.3 && v > -23) lanesZ.push(v); }
    for (let k = 0; k < 380; k++) { const axis = (r() < 0.5 ? 0 : 1) as 0 | 1; const lanes = axis === 0 ? lanesZ : lanesX; const red = r() < 0.5;
      cd.push({axis, lane: lanes[Math.floor(r() * lanes.length)] + (red ? 0.05 : -0.05), s: r() * 30 - 15, v: (0.8 + r() * 1.4) * (red ? -1 : 1), red}); }
    const cg = new THREE.BoxGeometry(0.035, 0.02, 0.32);
    const cars = new THREE.InstancedMesh(cg, new THREE.MeshBasicMaterial({color: '#ffffff', toneMapped: false, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false}), cd.length);
    cars.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cd.length * 3), 3);
    cd.forEach((c, k) => { const col = c.red ? [1.0, 0.18, 0.08] : [1.0, 0.93, 0.8]; cars.instanceColor!.setXYZ(k, col[0], col[1], col[2]); });
    const lg = new THREE.ShapeGeometry(SHAPES.pieces.map((pts: number[][]) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x * SC, y * SC)))));
    lg.rotateX(-Math.PI / 2);
    return {box, roof, cars, carData: cd, logoGlow: lg};
  }, []);
  // --- temps forts
  const riseK = (b: B) => part === 2 ? 1 : eBack(prog(t, E.rise[0] + b.d * 0.07, E.rise[0] + b.d * 0.07 + 0.55));
  const night = part === 2 ? eInOut(prog(t, E.night[0], E.night[1])) : 0;
  const rev = part === 2 ? prog(t, E.reveal, E.reveal + 0.5) : 0; const revFlash = part === 2 && t >= E.reveal ? Math.exp(-(t - E.reveal) * 3) : 0;
  const m = new THREE.Matrix4(); const q = new THREE.Quaternion(); const sc = new THREE.Vector3(); const ps = new THREE.Vector3();
  bs.forEach((b, i) => {
    const k = riseK(b); const h = Math.max(0.012, b.h * k);
    m.compose(ps.set(b.x, 0, b.z), q, sc.set(FOOT, h, FOOT)); box.setMatrixAt(i, m);
    m.compose(ps.set(b.x, h + 0.002, b.z), q, sc.set(FOOT * 0.92, 1, FOOT * 0.92)); roof.setMatrixAt(i, m);
    let c: number[];
    if (part === 1 && t < E.rise[0] + b.d * 0.07) c = [1.0, 0.62, 0.25].map((v) => v * 0.9);                       // plan lumineux (avant le drop)
    else {
      const dusk = [0.16, 0.12, 0.1]; const warm = [1.0, 0.75, 0.45].map((v) => v * 0.55); const org = [1.0, 0.42, 0.04];
      const base = b.logo ? org.map((v, j) => lerp(dusk[j], v * 0.75, night)) : dusk.map((v, j) => lerp(v, warm[j], night));
      c = b.logo ? base.map((v) => v * (1 + rev * 1.4 + revFlash * 2.5)) : base.map((v) => v * (1 - 0.88 * rev));
    }
    roof.instanceColor!.setXYZ(i, c[0], c[1], c[2]);
  });
  box.instanceMatrix.needsUpdate = true; roof.instanceMatrix.needsUpdate = true; roof.instanceColor!.needsUpdate = true;
  ((box.material as THREE.MeshStandardMaterial[])[0]).emissiveIntensity = lerp(0.35, 1.1, night) * (1 - 0.6 * rev);
  const carsOn = part === 2 || t > E.rise[0] + 0.8;
  carData.forEach((c, k) => {
    const s = ((c.s + c.v * t + 15) % 38 + 38) % 38 - 23;
    if (c.axis === 0) m.compose(ps.set(s, 0.02, c.lane), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2), sc.set(1, 1, carsOn ? 1 : 0.0001));
    else m.compose(ps.set(c.lane, 0.02, Math.min(s, WATER_Z - 0.4)), q, sc.set(1, 1, carsOn ? 1 : 0.0001));
    cars.setMatrixAt(k, m);
  });
  cars.instanceMatrix.needsUpdate = true;
  // ciel : crépuscule -> nuit
  const top = new THREE.Color('#2a2c5c').lerp(new THREE.Color('#03050d'), night), hor = new THREE.Color('#ff8a3c').lerp(new THREE.Color('#1a0f22'), night);
  sky.uniforms.top.value.copy(top); sky.uniforms.hor.value.copy(hor); sky.uniforms.sun.value.set(1.0, 0.55, 0.2).multiplyScalar(1.4 * (1 - night));
  const fogC = new THREE.Color('#c86a3a').lerp(new THREE.Color('#0a0710'), night);
  const keys = part === 1 ? CITY_KEYS : CITY2_KEYS; const {p, l, fov} = camAt(keys, t);
  const winOn = part === 2 ? 1 : prog(t, E.heroLight, E.heroLight + 0.25) * (0.75 + 0.25 * Math.sin(t * 40) * (1 - prog(t, E.heroLight, E.heroLight + 0.5)));
  const blue = part === 1 ? 1 - prog(t, E.drop - 0.3, E.drop + 0.6) : 0;   // teinte « plan » avant le drop
  const heroRoof = part === 2 ? [1.0, 0.5, 0.1].map((v) => v * 0.75 * night * (1 + rev * 1.4 + revFlash * 2.5)) : [0.16, 0.12, 0.1];
  if (!photo) return null;
  return <ThreeCanvas width={W} height={H} style={{position: 'absolute', inset: 0}} gl={GL}>
    <Cam p={p} l={l} fov={fov} up={part === 2 && t > E.reveal - 1.2 ? [0, 0, -1] : [0, 1, 0]} />
    <mesh material={sky}><sphereGeometry args={[300, 32, 24]} /></mesh>
    <fog attach="fog" args={[fogC.getHex(), part === 2 ? lerp(22, 300, prog(t, 42.3, 44.2)) : 22, part === 2 ? lerp(80, 600, prog(t, 42.3, 44.2)) : 80]} />
    <Env intensity={lerp(0.55, 0.15, night)} />
    <hemisphereLight args={[top.getHex(), 0x1a0f0a, lerp(0.7, 0.15, night)]} />
    <directionalLight position={[-14, 5, 12]} intensity={lerp(2.4, 0.05, night) * (1 - blue * 0.6)} color="#ffa860" />
    <directionalLight position={[-10, 3, -12]} intensity={lerp(1.4, 0, night)} color="#ff7a30" />
    <directionalLight position={[8, 10, 6]} intensity={lerp(0.5, 0.15, night)} color="#8fa8ff" />
    {/* sol, eau, plan lumineux */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, -10]}><planeGeometry args={[260, 260]} /><meshStandardMaterial color={blue > 0 ? '#0d0a08' : '#17110d'} roughness={0.95} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, WATER_Z + 40]}><planeGeometry args={[200, 80]} /><meshStandardMaterial color="#06141c" metalness={0.35} roughness={0.55} /></mesh>
    {blue > 0 && <gridHelper args={[40, Math.round(40 / GRID / 2), '#ff9a3c', '#5a3214']} position={[0, 0.004, 0]} />}
    <primitive object={box} /><primitive object={roof} /><primitive object={cars} />
    {/* tour héroïne + fenêtre (la photo réelle de la résidence) */}
    <mesh position={[HERO.x, (HERO.h * (part === 2 ? 1 : riseK({x: HERO.x, z: HERO.z, h: HERO.h, logo: true, d: 0}))) / 2, HERO.z]} scale={[HERO.w, Math.max(0.01, HERO.h * (part === 2 ? 1 : riseK({x: HERO.x, z: HERO.z, h: HERO.h, logo: true, d: 0}))), HERO.w]}>
      <boxGeometry args={[1, 1, 1]} /><meshPhysicalMaterial color="#2d2620" roughness={0.35} metalness={0.4} clearcoat={0.8} emissive="#ffffff" emissiveMap={heroTex} emissiveIntensity={lerp(0.5, 1, night)} />
    </mesh>
    {(part === 2 || t > E.rise[0] + 0.6) && <mesh position={[HERO.x, HERO.h + 0.004, HERO.z]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[HERO.w * 0.92, HERO.w * 0.92]} /><meshBasicMaterial color={new THREE.Color(...(heroRoof as [number, number, number]))} toneMapped={false} /></mesh>}
    {(part === 2 || t > E.rise[0] + 1.0) && photo && <group position={WIN_POS}>
      <mesh position={[0, 0, -0.001]}><planeGeometry args={[WIN.w + 0.05, WIN.h + 0.05]} /><meshBasicMaterial color={winOn > 0.5 ? '#ffb45a' : '#120e0b'} toneMapped={false} /></mesh>
      <mesh><planeGeometry args={[WIN.w, WIN.h]} /><meshBasicMaterial map={photo} toneMapped={false} transparent opacity={winOn} /></mesh>
      <mesh position={[0, 0, 0.01]}><planeGeometry args={[WIN.w * 4, WIN.h * 3]} /><meshBasicMaterial map={glow} color="#ffa040" transparent opacity={0.55 * winOn * (part === 2 ? 1 - prog(t, 42, 43) : prog(t, E.heroLight, E.heroLight + 0.4) * (1 - prog(t, E.push[0], E.push[0] + 1.2)))} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
    </group>}
    {/* halo du symbole lors de la révélation */}
    {part === 2 && rev > 0 && [1, 1.035, 1.08].map((s, i) => <mesh key={i} geometry={logoGlow} position={[0, 1.9 + i * 0.05, 0]} scale={[s, 1, s]}>
      <meshBasicMaterial color="#ff8a1c" transparent opacity={(0.16 - i * 0.04) * rev + 0.25 * revFlash} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>)}
  </ThreeCanvas>;
};
