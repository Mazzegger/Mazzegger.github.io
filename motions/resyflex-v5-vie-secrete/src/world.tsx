// Le monde 3D « La vie secrète d'une réservation » : un petit monde d'argile à l'heure dorée, la sphère ResyFlex et son ruban de lumière.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  E, V3, clamp, prog, lerp, lerp3, add3, eOut, eIn, eInOut, eBack, mulberry, wobble, BEAT, BAR0,
  T_PHONE, PH_W, PH_H, PH_Y, SCR_W, SCR_H, HOUSE_O, O_PHONE, O_YAW, QR_PAD, RES, O_PHONE2, ROAD_EXT, CAM_KEYS,
  phoneT, phoneTCenter, sphereBase, spherePos, sphereScale, squashAt, greenAt, camAt, finalSphere, S_WAIT, KEYS_AT, KEYS_DROP, QR, QR_N,
} from './scene';

const ORANGE = new THREE.Color('#ff8a12'), GREENC = new THREE.Color('#22c55e');
const glowTex = (() => { let t: THREE.Texture | null = null; return () => {
  if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.22, 'rgba(255,255,255,0.6)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.14)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); t = new THREE.CanvasTexture(c); return t; }; })();

// ================================================================== caméra, ciel, lumière
const Cam: React.FC<{t: number}> = ({t}) => {
  const {camera, scene} = useThree(); const c = camera as THREE.PerspectiveCamera; const {p, l, fov, up} = camAt(t);
  c.up.set(...up); c.position.set(...p); c.fov = fov; c.aspect = 1080 / 1920; c.near = 0.05; c.far = 400; c.updateProjectionMatrix(); c.lookAt(...l);
  const d = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
  if (scene.fog) { (scene.fog as THREE.Fog).near = d + 9; (scene.fog as THREE.Fog).far = d + 55; }
  return null;
};
const Sky: React.FC = () => {
  const {scene} = useThree();
  useMemo(() => {
    const c = document.createElement('canvas'); c.width = 4; c.height = 512; const g = c.getContext('2d')!; const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, '#8ec5e8'); gr.addColorStop(0.45, '#cfe2ea'); gr.addColorStop(0.72, '#ffe0bd'); gr.addColorStop(1, '#ffc796'); g.fillStyle = gr; g.fillRect(0, 0, 4, 512);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t; scene.fog = new THREE.Fog('#ffdcb8', 20, 70);
  }, [scene]);
  return null;
};
const Lights: React.FC = () => {
  const sun = useMemo(() => {
    const l = new THREE.DirectionalLight('#ffd09a', 2.5); l.position.set(-6.5, 10, 8.5); l.target.position.set(3.4, 0, -1.4);
    l.position.add(l.target.position); l.castShadow = true; l.shadow.mapSize.set(4096, 4096);
    const s = l.shadow.camera as THREE.OrthographicCamera; s.left = -17; s.right = 17; s.top = 17; s.bottom = -17; s.near = 1; s.far = 60; l.shadow.bias = -0.0003; l.shadow.normalBias = 0.025; l.shadow.radius = 3;
    return l;
  }, []);
  return <>
    <primitive object={sun} /><primitive object={sun.target} />
    <hemisphereLight args={['#ffeedd', '#b9824d', 0.8]} />
    <ambientLight intensity={0.18} />
  </>;
};

// ================================================================== sol, chemins, décor
const Ground: React.FC = () => {
  const patches = useMemo(() => { const r = mulberry(7), out: {x: number; z: number; s: number; c: string}[] = [];
    for (let i = 0; i < 70; i++) { const x = -22 + r() * 46, z = -20 + r() * 34; out.push({x, z, s: 0.8 + r() * 2.4, c: ['#cfd697', '#bfd08a', '#e2cc96'][i % 3]}); } return out; }, []);
  return <>
    <mesh rotation-x={-Math.PI / 2} receiveShadow><circleGeometry args={[120, 64]} /><meshStandardMaterial color="#efd0a6" roughness={1} /></mesh>
    {patches.map((p, i) => <mesh key={i} rotation-x={-Math.PI / 2} position={[p.x, 0.004 + i * 0.00005, p.z]} scale={[p.s, p.s * 0.75, 1]} receiveShadow><circleGeometry args={[1, 28]} /><meshStandardMaterial color={p.c} roughness={1} /></mesh>)}
  </>;
};
const roadGeom = (pts: V3[], w: number) => {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal'); const n = 260; const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= n; i++) { const p = curve.getPointAt(i / n), tg = curve.getTangentAt(i / n); const nx = -tg.z, nz = tg.x, L = Math.hypot(nx, nz) || 1;
    pos.push(p.x + (nx / L) * w / 2, 0, p.z + (nz / L) * w / 2, p.x - (nx / L) * w / 2, 0, p.z - (nz / L) * w / 2);
    if (i < n) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  if (g.attributes.normal.array[1] < 0) { const a = g.attributes.normal.array as Float32Array; for (let i = 0; i < a.length; i++) a[i] = -a[i]; g.setIndex(idx.map((_, i) => idx[i - (i % 3) + [0, 2, 1][i % 3]])); g.computeVertexNormals(); }
  return g;
};
const Road: React.FC = () => {
  const g1 = useMemo(() => roadGeom(ROAD_EXT, 1.15), []), g2 = useMemo(() => roadGeom(ROAD_EXT, 0.9), []);
  return <>
    <mesh geometry={g1} position-y={0.012} receiveShadow><meshStandardMaterial color="#e9c79f" roughness={1} side={THREE.DoubleSide} /></mesh>
    <mesh geometry={g2} position-y={0.016} receiveShadow><meshStandardMaterial color="#f6dfc2" roughness={1} side={THREE.DoubleSide} /></mesh>
  </>;
};
// zones à garder libres (stations, route, couloirs de caméra)
const segDist = (px: number, pz: number, a: V3, b: V3) => { const dx = b[0] - a[0], dz = b[2] - a[2]; const L = dx * dx + dz * dz || 1; const k = clamp(((px - a[0]) * dx + (pz - a[2]) * dz) / L); return Math.hypot(px - a[0] - k * dx, pz - a[2] - k * dz); };
const free = (x: number, z: number, r: number) => {
  const spots: [number, number, number][] = [[0, 0, 2.2], [HOUSE_O[0], HOUSE_O[2], 2.9], [O_PHONE[0], O_PHONE[2], 1.4], [S_WAIT[0], S_WAIT[2], 1.2], [QR_PAD[0], QR_PAD[2], 2.0], [RES[0], RES[2], 3.4], [O_PHONE2[0], O_PHONE2[2], 1.3], [KEYS_DROP[0], KEYS_DROP[2], 1.2]];
  for (const [sx, sz, sr] of spots) if (Math.hypot(x - sx, z - sz) < sr + r) return false;
  for (let i = 0; i < ROAD_EXT.length - 1; i++) if (segDist(x, z, ROAD_EXT[i], ROAD_EXT[i + 1]) < 1.0 + r) return false;
  for (const k of CAM_KEYS) if (k.t < 37 && segDist(x, z, k.p, k.l!) < 0.9 + r) return false;
  if (segDist(x, z, [0.98, 0, 0.55], S_WAIT) < 1.0 + r) return false;
  return true;
};
const Decor: React.FC = () => {
  const data = useMemo(() => {
    const r = mulberry(31), trees: {x: number; z: number; s: number; c: THREE.Color}[] = [], houses: {x: number; z: number; w: number; d: number; h: number; yaw: number; wall: THREE.Color; roof: THREE.Color}[] = [], palms: {x: number; z: number; s: number; lean: number; yaw: number}[] = [];
    const tc = ['#86b96d', '#6fa761', '#9cc77a', '#7db36a'], wc = ['#fff4e4', '#fde8d0', '#fbefe2', '#f6e3cf'], rc = ['#e3794c', '#d9643c', '#ef9a5b', '#6fb3a8', '#e8865a'];
    let tries = 0; while (trees.length < 120 && tries++ < 6000) { const x = -20 + r() * 42, z = -18 + r() * 30, s = 0.55 + r() * 0.6; if (free(x, z, s * 0.7)) trees.push({x, z, s, c: new THREE.Color(tc[Math.floor(r() * 4)])}); }
    tries = 0; while (houses.length < 26 && tries++ < 6000) { const x = -20 + r() * 42, z = -18 + r() * 28, w = 1.1 + r() * 0.9, d = 1.0 + r() * 0.7, h = 0.8 + r() * 0.7;
      if (free(x, z, Math.max(w, d) * 0.75) && trees.every((t) => Math.hypot(t.x - x, t.z - z) > 1.3)) houses.push({x, z, w, d, h, yaw: (r() - 0.5) * 0.6, wall: new THREE.Color(wc[Math.floor(r() * 4)]), roof: new THREE.Color(rc[Math.floor(r() * 5)])}); }
    tries = 0; while (palms.length < 16 && tries++ < 4000) { const x = -14 + r() * 32, z = -12 + r() * 22; if (free(x, z, 0.6) && trees.every((t) => Math.hypot(t.x - x, t.z - z) > 0.9) && houses.every((h) => Math.hypot(h.x - x, h.z - z) > 1.4)) palms.push({x, z, s: 0.8 + r() * 0.4, lean: (r() - 0.5) * 0.3, yaw: r() * 6.28}); }
    return {trees, houses, palms};
  }, []);
  const refs = useMemo(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const can = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshStandardMaterial({roughness: 0.85}), data.trees.length);
    const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.09, 1, 8), new THREE.MeshStandardMaterial({color: '#9a6b47', roughness: 0.9}), data.trees.length);
    data.trees.forEach((t, i) => {
      m.compose(new THREE.Vector3(t.x, 0.55 * t.s + 0.42 * t.s, t.z), q.identity(), new THREE.Vector3(0.48 * t.s, 0.55 * t.s, 0.48 * t.s)); can.setMatrixAt(i, m); can.setColorAt(i, t.c);
      m.compose(new THREE.Vector3(t.x, 0.3 * t.s, t.z), q.identity(), new THREE.Vector3(t.s, 0.6 * t.s, t.s)); trunk.setMatrixAt(i, m);
    });
    const walls = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 2, 0.06), new THREE.MeshStandardMaterial({roughness: 0.9}), data.houses.length);
    const roofG = new THREE.CylinderGeometry(0.62, 0.62, 1, 3); roofG.rotateZ(Math.PI / 2); roofG.rotateX(Math.PI / 2); roofG.rotateY(Math.PI / 2);
    const roofs = new THREE.InstancedMesh(roofG, new THREE.MeshStandardMaterial({roughness: 0.8}), data.houses.length);
    const wins = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({color: '#ffd896', emissive: '#ffb347', emissiveIntensity: 0.35, roughness: 0.6}), data.houses.length * 2);
    data.houses.forEach((h, i) => {
      q.setFromEuler(e.set(0, h.yaw, 0)); m.compose(new THREE.Vector3(h.x, h.h / 2, h.z), q, new THREE.Vector3(h.w, h.h, h.d)); walls.setMatrixAt(i, m); walls.setColorAt(i, h.wall);
      m.compose(new THREE.Vector3(h.x, h.h + 0.3 * 0.62 * 0.5 + 0.08, h.z), q, new THREE.Vector3(h.d * 1.15, 0.62, h.w * 1.12)); roofs.setMatrixAt(i, m); roofs.setColorAt(i, h.roof);
      for (let k = 0; k < 2; k++) { const off = new THREE.Vector3((k ? 0.22 : -0.22) * h.w, h.h * 0.5, h.d / 2 + 0.005).applyQuaternion(q); m.compose(new THREE.Vector3(h.x, 0, h.z).add(off), q, new THREE.Vector3(0.2, 0.24, 1)); wins.setMatrixAt(i * 2 + k, m); }
    });
    [can, trunk, walls, roofs].forEach((o) => { o.castShadow = true; o.receiveShadow = true; }); wins.receiveShadow = true;
    return {can, trunk, walls, roofs, wins};
  }, [data]);
  return <>
    <primitive object={refs.can} /><primitive object={refs.trunk} /><primitive object={refs.walls} /><primitive object={refs.roofs} /><primitive object={refs.wins} />
    {data.palms.map((p, i) => <Palm key={i} x={p.x} z={p.z} s={p.s} lean={p.lean} yaw={p.yaw} />)}
  </>;
};
const Palm: React.FC<{x: number; z: number; s: number; lean: number; yaw: number}> = ({x, z, s, lean, yaw}) => (
  <group position={[x, 0, z]} rotation={[0, yaw, lean]} scale={s}>
    <mesh position={[0, 0.8, 0]} castShadow><cylinderGeometry args={[0.05, 0.08, 1.6, 8]} /><meshStandardMaterial color="#a77b52" roughness={0.9} /></mesh>
    {[0, 1, 2, 3, 4, 5].map((k) => <mesh key={k} position={[Math.cos(k * 1.047) * 0.32, 1.58, Math.sin(k * 1.047) * 0.32]} rotation={[0, -k * 1.047, -0.5]} scale={[0.42, 0.05, 0.13]} castShadow>
      <sphereGeometry args={[1, 12, 6]} /><meshStandardMaterial color={k % 2 ? '#6fae5e' : '#7fbd69'} roughness={0.85} />
    </mesh>)}
  </group>
);
const House: React.FC<{p: V3; yaw: number}> = ({p, yaw}) => (
  <group position={p} rotation-y={yaw}>
    <mesh position={[0, 0.85, 0]} castShadow receiveShadow geometry={useMemo(() => new RoundedBoxGeometry(2.3, 1.7, 1.9, 3, 0.07), [])}><meshStandardMaterial color="#fff2e1" roughness={0.9} /></mesh>
    <mesh position={[0, 2.0, 0]} rotation={[0, 0, 0]} castShadow geometry={useMemo(() => { const g = new THREE.CylinderGeometry(0.75, 0.75, 2.2, 3); g.rotateX(Math.PI / 2); g.rotateZ(-Math.PI / 2); g.rotateY(Math.PI / 2); g.scale(1.75, 0.9, 1); return g; }, [])}>
      <meshStandardMaterial color="#e3784a" roughness={0.75} /></mesh>
    <mesh position={[0.62, 2.35, -0.2]} castShadow><boxGeometry args={[0.24, 0.6, 0.24]} /><meshStandardMaterial color="#e9d6c0" roughness={0.9} /></mesh>
    <mesh position={[-0.35, 0.5, 0.955]}><planeGeometry args={[0.52, 1.0]} /><meshStandardMaterial color="#b0603a" roughness={0.7} /></mesh>
    {[0.45].map((x) => <mesh key={x} position={[x, 1.05, 0.955]}><planeGeometry args={[0.55, 0.45]} /><meshStandardMaterial color="#ffd690" emissive="#ffae3c" emissiveIntensity={0.5} /></mesh>)}
  </group>
);
const Residence: React.FC<{t: number}> = ({t}) => {
  const open = eInOut(prog(t, E.keys - 0.25, E.keys + 0.35));
  const g1 = useMemo(() => new RoundedBoxGeometry(3.4, 2.4, 2.4, 3, 0.08), []), g2 = useMemo(() => new RoundedBoxGeometry(2.0, 1.2, 2.0, 3, 0.08), []);
  return <group position={RES}>
    <mesh position={[0, 1.2, 0]} castShadow receiveShadow geometry={g1}><meshStandardMaterial color="#fff6ea" roughness={0.85} /></mesh>
    <mesh position={[-0.55, 3.0, -0.1]} castShadow receiveShadow geometry={g2}><meshStandardMaterial color="#fde9d3" roughness={0.85} /></mesh>
    <mesh position={[0, 2.45, 0]} castShadow><boxGeometry args={[3.6, 0.12, 2.6]} /><meshStandardMaterial color="#f28c1b" roughness={0.6} /></mesh>
    <mesh position={[-0.55, 3.65, -0.1]} castShadow><boxGeometry args={[2.2, 0.1, 2.2]} /><meshStandardMaterial color="#f28c1b" roughness={0.6} /></mesh>
    {[-1.1, 1.1].map((x) => <mesh key={x} position={[x, 1.45, 1.205]}><planeGeometry args={[0.7, 0.75]} /><meshStandardMaterial color="#ffd690" emissive="#ffae3c" emissiveIntensity={0.55} /></mesh>)}
    {[-0.95, -0.15].map((x) => <mesh key={x} position={[x, 3.0, 0.905]}><planeGeometry args={[0.5, 0.5]} /><meshStandardMaterial color="#ffd690" emissive="#ffae3c" emissiveIntensity={0.55} /></mesh>)}
    {/* porte : s'ouvre quand les clés apparaissent ; lumière chaude à l'intérieur */}
    <mesh position={[0, 0.62, 1.203]}><planeGeometry args={[0.66, 1.24]} /><meshBasicMaterial color={new THREE.Color('#ffcf7a').multiplyScalar(0.6 + 0.6 * open)} toneMapped={false} /></mesh>
    <group position={[-0.33, 0.62, 1.215]} rotation-y={-open * 1.75}><mesh position={[0.33, 0, 0]} castShadow><boxGeometry args={[0.66, 1.24, 0.05]} /><meshStandardMaterial color="#9a5532" roughness={0.6} /></mesh>
      <mesh position={[0.56, 0, 0.04]}><sphereGeometry args={[0.03, 10, 8]} /><meshStandardMaterial color="#f6c344" metalness={0.8} roughness={0.3} /></mesh></group>
    <mesh position={[0, 0.03, 1.55]} receiveShadow><boxGeometry args={[1.1, 0.06, 0.6]} /><meshStandardMaterial color="#e7cfb3" roughness={0.9} /></mesh>
    {[[-1.75, 1.6], [1.75, 1.6]].map(([x, z]) => <group key={x} position={[x, 0, z]}><mesh position={[0, 0.25, 0]} castShadow><cylinderGeometry args={[0.2, 0.16, 0.5, 14]} /><meshStandardMaterial color="#d9774b" roughness={0.8} /></mesh>
      <mesh position={[0, 0.65, 0]} castShadow><sphereGeometry args={[0.3, 14, 10]} /><meshStandardMaterial color="#6fae5e" roughness={0.85} /></mesh></group>)}
  </group>;
};

// ================================================================== téléphones
const phoneBody = (() => { let g: THREE.BufferGeometry | null = null; return () => g || (g = new RoundedBoxGeometry(PH_W, PH_H, 0.14, 4, 0.12)); })();
const Phone: React.FC<{p: V3; yaw: number; sq: number; tex: THREE.Texture; flash?: number; scale?: number}> = ({p, yaw, sq, tex, flash = 0, scale = 1}) => (
  <group position={p} rotation-y={yaw} scale={[(1 + sq * 0.5) * scale, (1 - sq) * scale, (1 + sq * 0.5) * scale]}>
    <mesh position={[0, PH_Y, 0]} geometry={phoneBody()} castShadow receiveShadow><meshStandardMaterial color="#232631" roughness={0.35} metalness={0.4} /></mesh>
    <mesh position={[0, PH_Y, 0.0715]}><planeGeometry args={[SCR_W, SCR_H]} /><meshBasicMaterial map={tex} toneMapped={false} color={new THREE.Color(1, 1, 1).multiplyScalar(1 + flash * 0.5)} /></mesh>
    <mesh position={[0, PH_Y + SCR_H / 2 - 0.035, 0.073]}><planeGeometry args={[0.26, 0.05]} /><meshBasicMaterial color="#111" /></mesh>
  </group>
);
const travelerScreen = (t: number) => t < E.tap ? 'detail' : t < E.born + 0.1 ? 'pressed' : t < E.confirm ? 'sent' : t < E.pay ? 'confirmed' : t < E.attach ? 'pay' : t < E.qrFly[1] ? 'paid' : t < E.scanOK ? 'qr' : 'welcome';
const ownerScreen = (t: number) => t < E.deliver ? 'o_idle' : t < E.accept ? 'o_request' : 'o_accepted';
const owner2Screen = (t: number) => t < E.scanOK ? 'o_scan' : t < E.release ? 'o_valid' : t < E.wallet ? 'o_wallet0' : 'o_wallet';
const Phones: React.FC<{t: number; S: Record<string, THREE.Texture>}> = ({t, S}) => {
  const q = phoneT(t);
  const flashT = Math.max(Math.exp(-Math.max(0, t - E.confirm) * 5) * (t > E.confirm ? 1 : 0), Math.exp(-Math.max(0, t - E.qrFly[1]) * 5) * (t > E.qrFly[1] ? 1 : 0), Math.exp(-Math.max(0, t - E.scanOK) * 5) * (t > E.scanOK ? 1 : 0));
  const o1 = t < 16 ? <Phone p={O_PHONE} yaw={O_YAW} sq={wobble(t, E.deliver, 0.12, 26, 8) + wobble(t, E.accept, 0.08, 26, 8)} tex={S[ownerScreen(t)]} flash={Math.exp(-Math.max(0, t - E.deliver) * 5) * (t > E.deliver ? 1 : 0)} /> : null;
  const turn2 = eInOut(prog(t, E.journey[1] + 0.1, E.scan - 0.05)) * (1 - eInOut(prog(t, E.scanOK + 0.5, E.scanOK + 1.0)));
  const o2 = t > 22 ? <Phone p={O_PHONE2} yaw={-0.25 - turn2 * 0.75} sq={wobble(t, E.scanOK, 0.1, 26, 8) + wobble(t, E.wallet, 0.12, 26, 8)} tex={S[owner2Screen(t)]} flash={Math.max(Math.exp(-Math.max(0, t - E.scanOK) * 5) * (t > E.scanOK ? 1 : 0), Math.exp(-Math.max(0, t - E.wallet) * 5) * (t > E.wallet ? 1 : 0))} /> : null;
  return <>
    <Phone p={q.p} yaw={q.yaw} sq={q.sq + wobble(t, E.confirm, 0.08, 26, 8) + wobble(t, E.qrFly[1], 0.1, 26, 8)} tex={S[travelerScreen(t)]} flash={flashT} />
    {o1}{o2}
    {/* faisceau de scan : du téléphone du propriétaire vers le QR du voyageur */}
    <ScanBeam t={t} />
  </>;
};
const ScanBeam: React.FC<{t: number}> = ({t}) => {
  if (t < E.scan - 0.05 || t > E.scanOK + 0.35) return null;
  const a: V3 = [O_PHONE2[0] - 0.15, 1.4, O_PHONE2[2] + 0.05]; const b = phoneTCenter(t); const bb: V3 = [b[0] + 0.25, b[1] + 0.25, b[2] + 0.15];
  const k = eOut(prog(t, E.scan - 0.05, E.scan + 0.15)), ok = t > E.scanOK; const sweep = Math.sin((t - E.scan) * 14) * 0.28;
  const mid = new THREE.Vector3(...lerp3(a, bb, 0.5)), dir = new THREE.Vector3(bb[0] - a[0], bb[1] - a[1] + sweep, bb[2] - a[2]); const L = dir.length();
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  const fade = 1 - prog(t, E.scanOK + 0.05, E.scanOK + 0.35);
  return <mesh position={mid} quaternion={quat} scale={[1, k, 1]}><coneGeometry args={[0.16, L, 24, 1, true]} /><meshBasicMaterial color={ok ? '#4ade80' : '#ff5a3d'} transparent opacity={0.4 * fade} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} /></mesh>;
};

// ================================================================== forge du QR Code
const QRForge: React.FC<{t: number}> = ({t}) => {
  const mods = useMemo(() => { const out: {i: number; j: number; d: number}[] = []; for (let j = 0; j < QR_N; j++) for (let i = 0; i < QR_N; i++) if (QR[j][i]) out.push({i, j, d: Math.hypot(i - 12, j - 12) / 17}); return out; }, []);
  const inst = useMemo(() => { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({color: '#1b1e27', roughness: 0.5, emissive: '#ff8a12', emissiveIntensity: 0}), mods.length); m.castShadow = true; return m; }, [mods]);
  const M = 1.5 / QR_N; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  mods.forEach((md, n) => { const k = eBack(prog(t, E.forge[0] + md.d * 1.0, E.forge[0] + md.d * 1.0 + 0.35), 2); const h = 0.04 + 0.12 * wobble(t, E.stamp, 1, 20, 6) * 0;
    m4.compose(new THREE.Vector3((md.i - 12) * M, -0.06 + k * 0.08, (md.j - 12) * M), q, new THREE.Vector3(M * 0.96, h * Math.max(0.001, k), M * 0.96)); inst.setMatrixAt(n, m4); });
  inst.instanceMatrix.needsUpdate = true; (inst.material as THREE.MeshStandardMaterial).emissiveIntensity = 2.5 * Math.exp(-Math.max(0, t - E.stamp) * 4) * (t > E.stamp ? 1 : 0);
  // vol jusqu'à l'écran du voyageur
  const f = eInOut(prog(t, E.qrFly[0], E.qrFly[1])); const plateIn = eBack(prog(t, E.atQR - 0.3, E.atQR + 0.1));
  const from: V3 = [QR_PAD[0], 0.1, QR_PAD[2]], to: V3 = [T_PHONE[0], PH_Y + 0.228, 0.082];
  const pos = lerp3(from, to, f); pos[1] += Math.sin(Math.PI * f) * 1.2; const sc = lerp(1, 0.39, f) * plateIn;
  const ring = prog(t, E.stamp, E.stamp + 0.6);
  return <group>
    <group position={QR_PAD}>
      <mesh position={[0, 0.04, 0]} castShadow receiveShadow><cylinderGeometry args={[1.3, 1.38, 0.08, 48]} /><meshStandardMaterial color="#fffaf2" roughness={0.7} /></mesh>
      <mesh position={[0, 0.085, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[1.3, 0.025, 8, 64]} /><meshBasicMaterial color="#ff9a2e" toneMapped={false} /></mesh>
      {t > E.stamp && ring < 1 ? <mesh position={[0, 0.1, 0]} rotation-x={-Math.PI / 2}><ringGeometry args={[0.3 + ring * 2.2, 0.36 + ring * 2.25, 64]} /><meshBasicMaterial color="#ffb347" transparent opacity={(1 - ring) * 0.9} toneMapped={false} /></mesh> : null}
    </group>
    {t < E.qrFly[1] + 0.02 && t > E.atQR - 0.3 ? <group position={pos} rotation-x={f * Math.PI / 2} scale={sc}>
      <mesh position={[0, 0, 0]} receiveShadow><boxGeometry args={[1.68, 0.03, 1.68]} /><meshStandardMaterial color="#ffffff" roughness={0.6} /></mesh>
      <primitive object={inst} />
    </group> : null}
  </group>;
};

// ================================================================== acompte : pièces + bouclier ; clés
const Coin: React.FC<{p: V3; spin: number; s: number}> = ({p, spin, s}) => (
  <group position={p} rotation={[Math.PI / 2, 0, spin]} scale={s}>
    <mesh castShadow><cylinderGeometry args={[0.15, 0.15, 0.045, 32]} /><meshStandardMaterial color="#ffc93d" metalness={0.3} roughness={0.32} emissive="#d18a00" emissiveIntensity={0.45} /></mesh>
    <mesh position={[0, 0.024, 0]}><cylinderGeometry args={[0.11, 0.11, 0.005, 32]} /><meshStandardMaterial color="#ffe07a" metalness={0.3} roughness={0.35} emissive="#c98400" emissiveIntensity={0.35} /></mesh>
  </group>
);
const C0: V3 = [0.98, 1.22, 0.95], FOLLOW: V3 = [-0.52, 0.42, -0.08];
export const depositPos = (t: number): V3 => {
  const follow = add3(spherePos(t - 0.22), FOLLOW);
  if (t < E.attach) return C0;
  if (t < E.release) return lerp3(C0, follow, eInOut(prog(t, E.attach, E.attach + 0.7)));
  const k = eInOut(prog(t, E.release, E.pop)); const dst: V3 = [O_PHONE2[0] - 0.1, 1.5, O_PHONE2[2] + 0.45]; const p = lerp3(add3(spherePos(E.release - 0.22), FOLLOW), dst, k); p[1] += Math.sin(Math.PI * k) * 0.7; return p;
};
const Deposit: React.FC<{t: number}> = ({t}) => {
  const fresnel = useMemo(() => new THREE.ShaderMaterial({uniforms: {c: {value: new THREE.Color('#ffb04a')}, k: {value: 1}}, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 c; uniform float k; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0-abs(dot(vN,vV)), 2.2); gl_FragColor = vec4(c*(0.12+1.3*f)*k, 1.0); }'}), []);
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.38, 1)), []);
  if (t < E.coins || t > E.wallet + 0.05) return null;
  const center = depositPos(t); const sh = t < E.pop ? eBack(prog(t, E.shield, E.shield + 0.4), 2) : 1 + 0.6 * prog(t, E.pop, E.pop + 0.12);
  const shOp = t < E.pop ? 1 : 1 - prog(t, E.pop, E.pop + 0.12);
  fresnel.uniforms.k.value = shOp;
  const coins = [0, 1, 2].map((i) => {
    const off: V3 = [(i - 1) * 0.1, (i - 1) * 0.07, (i % 2) * 0.05];
    const rise = eOut(prog(t, E.coins + i * 0.1, E.coins + i * 0.1 + 0.45)); const startP: V3 = [0, 1.0, 0.12];
    let p = t < E.shield + 0.2 ? lerp3(startP, add3(C0, off), rise) : add3(center, off);
    let s = 0.4 + 0.6 * rise;
    if (t > E.pop) { const k = eIn(prog(t, E.pop + i * 0.06, E.wallet)); p = lerp3(add3(center, off), [O_PHONE2[0] - 0.05, 1.25, O_PHONE2[2] + 0.12], k); s *= 1 - k * 0.85; }
    return <Coin key={i} p={p} spin={t * 3 + i * 1.3} s={s} />;
  });
  return <group>
    {coins}
    {t > E.shield && shOp > 0 ? <group position={center} scale={sh} rotation={[t * 0.4, t * 0.6, 0]}>
      <mesh><sphereGeometry args={[0.39, 32, 24]} /><primitive object={fresnel} attach="material" /></mesh>
      <lineSegments geometry={edges}><lineBasicMaterial color="#ffd9a6" transparent opacity={0.75 * shOp} toneMapped={false} /></lineSegments>
    </group> : null}
  </group>;
};
const Keys: React.FC<{t: number}> = ({t}) => {
  if (t < E.keys) return null;
  const app = eBack(prog(t, E.keys, E.keys + 0.4), 2);
  let p: V3 = [KEYS_AT[0], KEYS_AT[1] - 0.05 + Math.sin(t * 3) * 0.04, KEYS_AT[2]]; let rot: V3 = [0, t * 1.5, 0];
  if (t > E.carry[0]) { const s = spherePos(t); p = [s[0], s[1] - 0.4, s[2]]; rot = [0, 0.4, Math.sin(t * 7) * 0.35 * (t < E.carry[1] ? 1 : 0)]; }
  if (t > E.carry[1]) { const k = eIn(prog(t, E.carry[1], E.keysLand)); const s = spherePos(E.carry[1]); p = lerp3([s[0], s[1] - 0.4, s[2]], KEYS_DROP, k); p[1] += wobble(t, E.keysLand, 0.08, 24, 8); rot = [-Math.PI / 2 * k, 0.4, 0]; }
  return <group position={p} rotation={rot} scale={app * 1.15}>
    <mesh castShadow><torusGeometry args={[0.08, 0.014, 10, 28]} /><meshStandardMaterial color="#f6c344" metalness={0.3} roughness={0.3} emissive={'#a86d00'} emissiveIntensity={0.3} /></mesh>
    {[-0.5, 0.45].map((a, i) => <group key={i} rotation-z={a} position={[0, -0.07, 0]}>
      <mesh position={[0, -0.06, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[0.045, 0.016, 8, 20]} /><meshStandardMaterial color={i ? '#e9edf2' : '#f6c344'} metalness={0.3} roughness={0.3} emissive={'#a86d00'} emissiveIntensity={0.3} /></mesh>
      <mesh position={[0, -0.2, 0]} castShadow><cylinderGeometry args={[0.014, 0.014, 0.2, 8]} /><meshStandardMaterial color={i ? '#e9edf2' : '#f6c344'} metalness={0.3} roughness={0.3} emissive={'#a86d00'} emissiveIntensity={0.3} /></mesh>
      <mesh position={[0.025, -0.27, 0]}><boxGeometry args={[0.04, 0.025, 0.02]} /><meshStandardMaterial color={i ? '#e9edf2' : '#f6c344'} metalness={0.3} roughness={0.3} emissive={'#a86d00'} emissiveIntensity={0.3} /></mesh>
      <mesh position={[0.02, -0.22, 0]}><boxGeometry args={[0.03, 0.02, 0.02]} /><meshStandardMaterial color={i ? '#e9edf2' : '#f6c344'} metalness={0.3} roughness={0.3} emissive={'#a86d00'} emissiveIntensity={0.3} /></mesh>
    </group>)}
  </group>;
};

// ================================================================== la mascotte
const BLINKS = [5.35, 7.6, 10.1, 11.55, 15.2, 17.05, 19.4, 21.7, 24.75, 26.95, 28.4, 32.7, 34.3, 42.7, 44.35];
const HAPPY: [number, number][] = [[E.accept + 0.05, 13.75], [E.confirm, 15.5], [E.stamp + 0.05, 23.6], [E.scanOK, 31.0], [E.happy, E.dissolve[0] + 0.3], [E.rebirth + 0.45, 42.6]];
const inWin = (t: number, w: [number, number][]) => w.some(([a, b]) => t >= a && t <= b);
const gazeAt = (t: number, camP: V3, pos: V3): V3 => {
  const toCam = new THREE.Vector3(camP[0] - pos[0], camP[1] - pos[1], camP[2] - pos[2]).normalize();
  const v0 = sphereBase(t - 0.05), v1 = sphereBase(t + 0.05); const vel = new THREE.Vector3(v1[0] - v0[0], v1[1] - v0[1], v1[2] - v0[2]).divideScalar(0.1); const sp = vel.length();
  let target: V3 | null = null, w = 0;
  if (t > 8.85 && t < E.accept) { target = [O_PHONE[0], 1.45, O_PHONE[2]]; w = 0.3 * (Math.sin(t * 1.3) > -0.3 ? 1 : 0.2); }
  if (t > E.atQR && t < E.stamp) { target = [QR_PAD[0], 0, QR_PAD[2]]; w = 0.6; }
  if (t > E.journey[0] && t < E.journey[1]) { target = phoneTCenter(t); w = 0.35 + 0.35 * Math.max(0, Math.sin((t - E.journey[0]) * 1.6)); }
  if (t > E.carry[1] && t < E.dissolve[0]) { target = phoneTCenter(t); w = 0.4; }
  const d = toCam.clone();
  if (sp > 0.6) d.lerp(vel.clone().normalize(), clamp((sp - 0.6) / 4) * 0.65);
  if (target) d.lerp(new THREE.Vector3(target[0] - pos[0], target[1] - pos[1], target[2] - pos[2]).normalize(), w);
  d.normalize(); return [d.x, d.y, d.z];
};
const Mascot: React.FC<{t: number}> = ({t}) => {
  const mats = useMemo(() => ({
    body: new THREE.MeshPhysicalMaterial({color: '#ff8a12', emissive: '#ff7a00', emissiveIntensity: 0.9, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.15}),
    eye: new THREE.MeshStandardMaterial({color: '#3b1a05', roughness: 0.3}), hi: new THREE.MeshBasicMaterial({color: '#ffffff'}),
    halo: new THREE.SpriteMaterial({map: glowTex(), color: '#ffa133', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.6}),
  }), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const sc = sphereScale(t); if (sc <= 0.001) return null;
  const final = t >= E.converge[0];
  const pos: V3 = final ? finalSphere(t) : spherePos(t);
  if (final) pos[1] += Math.sin(t * 2.2) * 0.03;
  const g = greenAt(t); const col = ORANGE.clone().lerp(GREENC, g);
  mats.body.color.copy(col); mats.body.emissive.copy(col).multiplyScalar(0.85); mats.halo.color.copy(col);
  const cam = camAt(t);
  // orientation du visage (+z) vers la direction du regard, « haut » = haut de l'image
  const gd = gazeAt(t, cam.p, pos); dummy.position.set(0, 0, 0); dummy.up.set(...cam.up); dummy.lookAt(gd[0], gd[1], gd[2]);
  // étirement selon la vitesse
  const v0 = final ? pos : sphereBase(t - 0.04), v1 = final ? pos : sphereBase(t + 0.04); const vel = new THREE.Vector3(v1[0] - v0[0], v1[1] - v0[1], v1[2] - v0[2]).divideScalar(0.08); const sp = vel.length();
  const st = clamp(sp * 0.045, 0, 0.32); const sq = squashAt(t);
  const qStretch = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), sp > 0.01 ? vel.clone().normalize() : new THREE.Vector3(0, 1, 0));
  // yeux : clignements, joie (^ ^), clin d'œil final
  const born = t >= E.born; const open = born ? eOut(prog(t, E.eyes, E.eyes + 0.18)) : 0;
  let blink = 1; for (const b of BLINKS) { const k = Math.abs(t - b - 0.07) / 0.07; if (k < 1) blink = Math.min(blink, k); }
  const happy = inWin(t, HAPPY); const wink = t > E.wink - 0.05 && t < E.wink + 0.45;
  const eyeY = Math.max(0.08, open * blink);
  const halo = (final ? 2.4 : 1.7) * (1 + 0.06 * Math.sin(t * 5));
  return <group position={pos} scale={sc * 0.8}>
    <sprite material={mats.halo} scale={[halo, halo, 1]} />
    <pointLight color={col} intensity={born ? 3.2 : 1.2} distance={3.6} decay={1.6} />
    <group scale={[1 + sq * 0.5, 1 - sq, 1 + sq * 0.5]}>
      <group quaternion={qStretch} scale={[1 - st * 0.45, 1 + st, 1 - st * 0.45]}>
        <mesh material={mats.body} castShadow><sphereGeometry args={[0.32, 48, 32]} /></mesh>
      </group>
      <group quaternion={dummy.quaternion}>
        {[-1, 1].map((sx) => {
          const closed = happy || (wink && sx === 1);
          return <group key={sx} position={[sx * 0.105, 0.065, 0.288]}>
            {closed
              ? <mesh material={mats.eye} position={[0, -0.015, 0.008]}><torusGeometry args={[0.042, 0.013, 8, 18, Math.PI]} /></mesh>
              : <group scale={[1, eyeY, 1]}><mesh material={mats.eye} scale={[1, 1.45, 0.55]}><sphereGeometry args={[0.048, 18, 14]} /></mesh>
                <mesh material={mats.hi} position={[0.014, 0.03, 0.03]}><sphereGeometry args={[0.013, 10, 8]} /></mesh></group>}
          </group>;
        })}
        {happy ? <mesh material={mats.eye} position={[0, -0.055, 0.312]} rotation-z={Math.PI}><torusGeometry args={[0.05, 0.011, 8, 18, Math.PI]} /></mesh> : null}
      </group>
    </group>
  </group>;
};

// ================================================================== le ruban de lumière (la signature)
export const RIBBON_END = E.dissolve[0];
const Ribbon: React.FC<{t: number}> = ({t}) => {
  const data = useMemo(() => {
    const pts: THREE.Vector3[] = [], times: number[] = [];
    for (let tt = E.seed; tt <= RIBBON_END; tt += 1 / 90) { const b = sphereBase(tt); const v = new THREE.Vector3(...b); if (!pts.length || v.distanceTo(pts[pts.length - 1]) > 0.02) { pts.push(v); times.push(tt); } }
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.1); curve.arcLengthDivisions = pts.length * 4;
    const seg = Math.min(4000, pts.length * 2);
    const mk = (r: number) => new THREE.TubeGeometry(curve, seg, r, 10, false);
    return {times, cum, total: cum[cum.length - 1], seg, core: mk(0.022), glow: mk(0.06)};
  }, []);
  const mats = useMemo(() => {
    const vs = 'uniform float grow; varying float vU; void main(){ vU = uv.x; vec3 p = position + normal*grow; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.0); }';
    const core = new THREE.ShaderMaterial({uniforms: {head: {value: -1}, grow: {value: 0}, boost: {value: 0}}, vertexShader: vs,
      fragmentShader: 'uniform float head; uniform float boost; varying float vU; void main(){ float p = exp(-pow((vU-head)*28.0,2.0)); vec3 c = vec3(1.0,0.5,0.07) + vec3(0.0,0.42,0.5)*p; gl_FragColor = vec4(c,1.0); }'});
    const glow = new THREE.ShaderMaterial({uniforms: {head: {value: -1}, grow: {value: 0}, boost: {value: 0}}, vertexShader: vs, transparent: true, depthWrite: false,
      fragmentShader: 'uniform float head; uniform float boost; varying float vU; void main(){ float p = exp(-pow((vU-head)*18.0,2.0)); gl_FragColor = vec4(mix(vec3(1.0,0.55,0.12), vec3(1.0,0.85,0.5), p), clamp(0.2+0.2*boost+0.7*p,0.0,0.95)); }'});
    return {core, glow};
  }, []);
  // longueur dessinée jusqu'à t
  let i = 0; while (i < data.times.length - 1 && data.times[i + 1] <= t) i++;
  const frac = t <= E.seed ? 0 : t >= RIBBON_END ? 1 : data.cum[i] / data.total;
  const n = Math.floor(frac * data.seg); const cnt = n * 10 * 6;
  data.core.setDrawRange(0, cnt); data.glow.setDrawRange(0, cnt);
  const head = t < E.run[0] ? -1 : lerp(-0.05, 1.05, eInOut(prog(t, E.run[0], E.run[1])));
  const grow = 0.035 * eInOut(prog(t, E.pull[0], E.pull[1]));
  const boost = eInOut(prog(t, E.pull[0], E.pull[1]));
  for (const m of [mats.core, mats.glow]) { m.uniforms.head.value = head; m.uniforms.grow.value = grow * (m === mats.glow ? 2.2 : 1); m.uniforms.boost.value = boost; }
  if (cnt <= 0) return null;
  return <>
    <mesh geometry={data.core} material={mats.core} castShadow />
    <mesh geometry={data.glow} material={mats.glow} />
  </>;
};

// ================================================================== étincelles (naissance, impacts, dissolution, renaissance)
type Burst = {t0: number; life: number; n: number; at: (t: number) => V3; mode: 'burst' | 'rise' | 'converge'; speed: number; seed: number};
const Sparkles: React.FC<{t: number}> = ({t}) => {
  const bursts: Burst[] = useMemo(() => [
    {t0: E.born, life: 0.9, n: 26, at: () => sphereBase(E.born), mode: 'burst', speed: 1.6, seed: 1},
    {t0: E.accept, life: 0.8, n: 18, at: () => spherePos(E.accept), mode: 'burst', speed: 1.3, seed: 2},
    {t0: E.stamp, life: 0.8, n: 30, at: () => [QR_PAD[0], 0.3, QR_PAD[2]], mode: 'burst', speed: 2.2, seed: 3},
    {t0: E.scanOK, life: 0.8, n: 20, at: () => spherePos(E.scanOK), mode: 'burst', speed: 1.4, seed: 4},
    {t0: E.pop, life: 0.8, n: 24, at: () => depositPos(E.pop), mode: 'burst', speed: 1.5, seed: 5},
    {t0: E.keys, life: 0.9, n: 16, at: () => KEYS_AT, mode: 'burst', speed: 1.0, seed: 6},
    {t0: E.dissolve[0], life: 2.2, n: 90, at: () => spherePos(E.dissolve[0]), mode: 'rise', speed: 1.0, seed: 7},
    {t0: E.converge[0], life: E.rebirth - E.converge[0], n: 110, at: (tt) => finalSphere(tt), mode: 'converge', speed: 1, seed: 8},
    {t0: E.rebirth, life: 1.0, n: 34, at: () => finalSphere(E.rebirth), mode: 'burst', speed: 1.4, seed: 9},
  ], []);
  const geo = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(600 * 3), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(600 * 3), 3)); return g; }, []);
  const mat = useMemo(() => new THREE.PointsMaterial({size: 0.13, map: glowTex(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, toneMapped: false}), []);
  const ribbonPts = useMemo(() => { const out: V3[] = []; const r = mulberry(99); for (let k = 0; k < 110; k++) out.push(sphereBase(E.seed + 0.5 + r() * (RIBBON_END - E.seed - 1))); return out; }, []);
  const P = geo.attributes.position.array as Float32Array, C = geo.attributes.color.array as Float32Array; let n = 0;
  const gold = new THREE.Color('#ffc65a'), org = new THREE.Color('#ff8a12'), wht = new THREE.Color('#fff1c9'), grn = new THREE.Color('#5be08c');
  for (const b of bursts) {
    const age = t - b.t0; if (age < 0 || age > b.life || n >= 600) continue; const r = mulberry(b.seed * 1000); const c0 = b.at(t);
    for (let k = 0; k < b.n && n < 600; k++) {
      const th = r() * Math.PI * 2, ph = Math.acos(2 * r() - 1), sp = b.speed * (0.5 + r()), dl = r() * 0.15; const a = Math.max(0, age - dl); const life = b.life - dl;
      let p: V3; let fade: number;
      if (b.mode === 'converge') { const s = ribbonPts[k % ribbonPts.length]; const kk = eIn(clamp(age / b.life)); p = lerp3(s, c0, kk); p[1] += Math.sin(Math.PI * kk) * (1.5 + r() * 2); fade = 0.25 + 0.75 * kk; }
      else if (b.mode === 'rise') { const d = 1 - Math.exp(-a * 2.2); p = [c0[0] + Math.sin(th) * sp * 0.8 * d + Math.sin(a * 3 + k) * 0.08, c0[1] + a * (0.6 + r() * 0.9), c0[2] + Math.cos(th) * sp * 0.8 * d]; fade = clamp(1 - a / life); }
      else { const d = 1 - Math.exp(-a * 4); p = [c0[0] + Math.sin(ph) * Math.cos(th) * sp * d * 0.6, c0[1] + Math.cos(ph) * sp * d * 0.6 - a * a * 0.5, c0[2] + Math.sin(ph) * Math.sin(th) * sp * d * 0.6]; fade = clamp(1 - a / life); }
      const col = (b.seed === 2 || b.seed === 4 ? grn : [gold, org, wht][k % 3]).clone().multiplyScalar(fade * (0.6 + 0.6 * Math.abs(Math.sin(t * 12 + k))));
      P[n * 3] = p[0]; P[n * 3 + 1] = p[1]; P[n * 3 + 2] = p[2]; C[n * 3] = col.r; C[n * 3 + 1] = col.g; C[n * 3 + 2] = col.b; n++;
    }
  }
  geo.setDrawRange(0, n); geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeBoundingSphere();
  return n ? <points geometry={geo} material={mat} frustumCulled={false} /> : null;
};

// ================================================================== horloge d'attente (anneau 3D au-dessus de la sphère)
const WaitClock: React.FC<{t: number}> = ({t}) => {
  if (t < E.wait[0] - 0.2 || t > E.accept + 0.4) return null;
  const k = eBack(prog(t, E.wait[0] - 0.2, E.wait[0] + 0.2)) * (1 - eIn(prog(t, E.accept, E.accept + 0.4)));
  const fill = clamp(prog(t, E.wait[0], E.accept)); const p = add3(S_WAIT, [0, 0.75, 0]);
  const cam = camAt(t); const d = new THREE.Vector3(cam.p[0] - p[0], cam.p[1] - p[1], cam.p[2] - p[2]); const o = new THREE.Object3D(); o.up.set(...cam.up); o.lookAt(d);
  return <group position={p} quaternion={o.quaternion} scale={k * 0.62}>
    <mesh><torusGeometry args={[0.3, 0.035, 10, 60]} /><meshBasicMaterial color="#fff3e3" transparent opacity={0.85} /></mesh>
    <mesh rotation-z={Math.PI / 2} scale={[-1, 1, 1]}><torusGeometry args={[0.3, 0.045, 10, 60, Math.max(0.01, fill * Math.PI * 2)]} /><meshBasicMaterial color="#ff8a12" toneMapped={false} /></mesh>
    <mesh rotation-z={-fill * Math.PI * 2} position-z={0.01}><boxGeometry args={[0.025, 0.2, 0.01]} /><meshBasicMaterial color="#3b1a05" /></mesh>
  </group>;
};

// ================================================================== la scène
export const World: React.FC<{t: number; S: Record<string, THREE.Texture>}> = ({t, S}) => {
  const {gl} = useThree(); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMappingExposure = 1.0;
  return <>
    <Cam t={t} /><Sky /><Lights />
    <Ground /><Road /><Decor />
    <House p={HOUSE_O} yaw={0.42} />
    <Residence t={t} />
    <Phones t={t} S={S} />
    <QRForge t={t} />
    <Deposit t={t} />
    <Keys t={t} />
    <Ribbon t={t} />
    <Mascot t={t} />
    <WaitClock t={t} />
    <Sparkles t={t} />
  </>;
};
