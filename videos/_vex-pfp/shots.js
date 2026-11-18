// Vex profile pictures (user, Nov 18: "give me a profile picture using this character"): the smooth-render Vex of 087 in her dorm room,
// head and shoulders, one expression per second. Stills only:
//   node tools/render.mjs _vex-pfp --stills 0,1,2,3 --full     then crop the 1080 x 1080 square at y 240 (the eyes sit at 42 % of the frame)
import * as THREE from 'three';
import { makeVroid, dressGoth, ARMS } from '@engine/vroid.js';
import { loadImg } from '@engine/build/scribe.js';
import { buildDorm, D as DD } from '@engine/build/dorm.js';

const PI = Math.PI;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

async function shadeBody(url) {
  const img = await loadImg(url), W = img.width, S = W / 2048;
  const c = document.createElement('canvas'); c.width = W; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const L = document.createElement('canvas'); L.width = W; L.height = img.height; const l = L.getContext('2d');
  l.fillStyle = '#fff'; l.fillRect(0, 0, W, img.height); l.scale(S, S); l.lineCap = 'round';
  const stroke = (pts, w, blur, col, a) => { l.save(); l.filter = `blur(${blur * S}px)`; l.globalAlpha = a; l.strokeStyle = col; l.lineWidth = w; l.beginPath(); pts.forEach(([x, y], i) => (i ? l.lineTo(x, y) : l.moveTo(x, y))); l.stroke(); l.restore(); };
  const arc = (cx, cy, rx, ry, a0, a1, w, blur, col, a) => { const P = []; for (let i = 0; i <= 24; i++) { const t = a0 + (a1 - a0) * i / 24; P.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)]); } stroke(P, w, blur, col, a); };
  stroke([[1023, 495], [1021, 560], [1023, 622]], 12, 9, '#b06878', 0.5); stroke([[1023, 548], [1022, 590], [1023, 618]], 2.6, 1.2, '#8e4858', 0.7);
  stroke([[892, 440], [1006, 620]], 16, 10, '#b87884', 0.38); stroke([[1156, 440], [1040, 620]], 16, 10, '#b87884', 0.38);
  arc(852, 606, 150, 34, 0.18 * PI, 0.82 * PI, 14, 9, '#b06878', 0.42); arc(1196, 606, 150, 34, 0.18 * PI, 0.82 * PI, 14, 9, '#b06878', 0.42);
  arc(852, 612, 136, 28, 0.3 * PI, 0.7 * PI, 2.2, 1.0, '#8e4858', 0.45); arc(1196, 612, 136, 28, 0.3 * PI, 0.7 * PI, 2.2, 1.0, '#8e4858', 0.45);
  g.globalCompositeOperation = 'multiply'; g.drawImage(L, 0, 0);
  return c.toDataURL('image/png');
}


export async function build(studio) {
  const { scene } = studio;
  const DM = buildDorm(studio), FY = DD.FY; scene.fog = null; DM.lights.hemi.color.set(0xd6c6f0);
  const body = await shadeBody('/videos/054-goth-tutor/vex-body2.png');
  const VEX = await makeVroid('/videos/054-goth-tutor/vex.vrm', { textures: { Body_00_SKIN: body }, bust: 1.22, thigh: 1.4, calf: 1.15, head: 1.08, eyes: 1.24 });
  dressGoth(VEX); scene.add(VEX.root);
  const BUST = VEX.springs.filter((sp) => sp.name === 'Bust').map((sp) => ({ n: sp.js[0].n, p0: sp.js[0].n.position.clone() }));
  const qPerk = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.26, 0, 0));
  const perk = () => { for (const b of BUST) { b.n.quaternion.multiply(qPerk); b.n.position.copy(b.p0); b.n.position.y += 0.014; b.n.scale.set(1.2, 1.13, 1.18); } VEX.root.updateMatrixWorld(true); };
  const fill = new THREE.PointLight(0xffdcc4, 1.0, 0, 1.6); scene.add(fill);
  const P0 = { x: 0.32, z: -1.5, y: FY, rotY: 0 };
  // one look per second: a smirk, a wink, shades pulled down, a soft smile over the shoulder
  const LOOKS = [
    { pose: 'hip', tilt: 0.1, turn: 0.06, nod: -0.04, look: [0, 0.1], face: { relaxed: 0.12, angry: 0.12, blink: 0.03 }, mouth: 0 },
    { pose: 'hip', tilt: -0.12, turn: -0.05, nod: -0.02, look: [0, 0.1], face: { relaxed: 0.2, blinkLeft: 1, blink: 0 }, mouth: 0.12, vowel: 'i' },
    { pose: 'hip', tilt: 0.14, turn: 0.16, nod: -0.03, look: [-0.5, 0.15], face: { relaxed: 0.14, angry: 0.14, blink: 0.02 }, mouth: 0 },
    { pose: 'kissOut', tilt: -0.08, turn: 0.04, nod: -0.02, look: [0, 0.1], face: { relaxed: 0.18, blink: 0.04 }, mouth: 0.3, vowel: 'u' },
  ];
  const eyesW = () => VEX.bpos('leftEye').add(VEX.bpos('rightEye')).multiplyScalar(0.5);
  function update(t) {
    const L = LOOKS[Math.min(LOOKS.length - 1, Math.floor(t))];
    DM.setPower(0.85, 0.3); DM.lights.key.intensity = 1.7 * 0.8 * 0.6;
    VEX.update(0.6, { ...P0, sway: 0.08, ...L }); perk();
    const E = eyesW(), d = 1.5, fov = 34, frac = 0.42;
    const C = V(E.x + 0.04, E.y + 0.03, E.z + d), a = Math.atan2(E.y - C.y, d), th = a - Math.atan((1 - 2 * frac) * Math.tan(fov * PI / 360));
    studio.camera.up.set(0, 1, 0); studio.camera.near = 0.05; studio.camera.far = 60; studio.camera.updateProjectionMatrix();
    studio.setCamera(C.toArray(), [E.x, C.y + Math.tan(th) * d, E.z], fov, 0, 0);
    fill.position.copy(studio.camera.position).add(V(0, 0.12, 0)); fill.intensity = 0.6 * Math.min(1.4, 0.24 * Math.pow(d, 1.6)) * 0.8 + 0.06;
    void ARMS;
  }
  update(0);
  return { update };
}
