// 093 — "Why is calc so hard 😭" (Scribe lane, Vex UGC DUPE #6, smooth render, no music). User, Nov 18: wanted 2026 references; picked
// the "my tutor is roasting me" one: "sure, let's do that then, dupe it".
// Reference (structure, staging and beats only; every drawing, line, screen and name here is ours):
// tiktok.com/@angellingojourney/video/7682439164587019538 (3.6M views, 290K likes; posted Sep 6 2026; read Nov 18), 17 s, her own sound:
//   0–4.2 s     a selfie, fake-crying, a hand at her forehead, trying the phrase; a small text at the top the whole way
//               ("Why is Thai so hard 🇹🇭 😭"), her words as small captions
//   4.2–10.3 s  her phone lying on the desk, filmed from above: the language app's video-call screen, its animated tutor glaring at
//               her for three seconds, then laughing ("HAHAHA"), then correcting her
//   10.3–17 s   back to the selfie: she cries harder
// Ours: the crier is the gremlin (088's no-Scribe foil) at her library table, four hours into one calc problem. The tutor on the
// call is Vex, live (her dorm rendered into a target every frame and shown on the phone's screen, with a plain video-call UI of our
// own): she stares over her glasses, laughs, roasts her, and tells her to stop doing it by hand. Then Scribe takes over the phone's
// screen (the call shrinks to a corner) and writes the calc page in her handwriting, and the gremlin cries again, happy, with a snot
// bubble. Vex is a person on a call, not a feature of the app: Scribe itself is only shown doing what it does.
// Scribe claims (README): the page is written on screen stroke by stroke in your own handwriting; Shuffle · Replay · Export PDF.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { makeVroid, dressGoth } from '@engine/vroid.js';
import { dressTeacher, teacherLook } from '@engine/vexwear.js';
import { loadHand, loadImg } from '@engine/build/scribe.js';
import { subjectSheet } from '@engine/build/subjects.js';
import { buildStacks } from '@engine/povstory/stacks.js';
import { addInk } from '@engine/povstory/look.js';
import { buildDorm, D as DD, makeTextbook, makeMiniFridge } from '@engine/build/dorm.js';

const PI = Math.PI;
const DBG = '';   // 'side' | 'top' | 'hand': debug views (set by hand for a still batch; never ship a render with it)
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const u01 = (t, a, b) => clamp((t - a) / (b - a));
const ease = (u) => u * u * (3 - 2 * u);
const lerp = (a, b, k) => a + (b - a) * k;
const boing = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 + Math.sin(u * PI * 1.5) * (1 - u) * 0.35 - (1 - u) * (1 - u) * 0.9 * (1 - u));
const hash = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const lam = (color, x = {}) => new THREE.MeshLambertMaterial({ color, ...x });
const basic = (color, x = {}) => new THREE.MeshBasicMaterial({ color, ...x });
const mk = (geo, mat, parent, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
const ctex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// 067's chest shading pass (soft rose strokes multiplied onto the body atlas once; same coverage)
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

// ====================================================================================================================
// The gremlin ("no Scribe"): a comically hideous, greasy blob of a student. Root-local: she sits facing +z, origin on the floor
// under her stool. set(t, o): o = {scribble 0..1.4, look [x, y], headYaw, headPitch, jaw 0..1, bulge 0..1, twitch 0..1, plant 0..1,
// lidL, lidR (0 open … 1 shut), tableY, tz (local z of her paper)}.
function makeGremlin() {
  const root = new THREE.Group();
  const skin = lam(0xe2c3a2), skinD = lam(0xa98fc0), nose = lam(0xd0705c), hairM = lam(0x24231a), hairS = lam(0x6a694a), dark = lam(0x2a1a16);   // skinD = the lids: smeared blue eyeshadow
  const hoodT = ctex(512, 512, (g, w, h) => {   // a stained grey-green hoodie: grease blotches, a pizza stain, crumbs, a faded print
    g.fillStyle = '#c487a2'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { const x = hash(i, 1) * w, y = hash(i, 2) * h, r = 14 + hash(i, 3) * 46; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(96,58,60,${0.3 + hash(i, 4) * 0.35})`); gr.addColorStop(1, 'rgba(96,58,60,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let i = 0; i < 7; i++) { const x = hash(i, 5) * w, y = hash(i, 6) * h, r = 10 + hash(i, 7) * 22; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(196,96,40,.7)'); gr.addColorStop(1, 'rgba(196,96,40,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let i = 0; i < 90; i++) { g.fillStyle = hash(i, 8) < 0.5 ? 'rgba(232,214,160,.8)' : 'rgba(60,50,30,.6)'; g.fillRect(hash(i, 9) * w, hash(i, 10) * h, 3 + hash(i, 11) * 4, 3 + hash(i, 12) * 3); }
  });
  hoodT.wrapS = hoodT.wrapT = THREE.RepeatWrapping; hoodT.repeat.set(2, 1.5);
  const hood = lam(0xffffff, { map: hoodT });
  const body = new THREE.Group(); body.position.set(0, 0.55, -0.05); root.add(body);   // pivot at the hips (the faceplant)
  const B = (geo, m, x, y, z) => mk(geo, m, body, x, y - 0.55, z + 0.05);
  const S = (r, a = 28, b = 20) => new THREE.SphereGeometry(r, a, b);
  B(S(0.4), hood, 0, 0.88, 0).scale.set(1.16, 1.0, 0.95);
  B(S(0.3), hood, 0, 0.72, 0.2).scale.set(1.3, 0.8, 1);          // the belly, parked on the table edge
  B(S(0.26), hood, 0, 1.13, -0.13).scale.set(1.5, 0.8, 1);       // the hump
  for (const s of [-1, 1]) B(S(0.17), hood, s * 0.2, 0.98, 0.25).scale.set(1.1, 0.85, 0.8);   // a shapeless slump over the belly
  { const h = B(new THREE.TorusGeometry(0.17, 0.06, 10, 24), hood, 0, 1.2, 0.02); h.rotation.x = PI / 2 - 0.25; h.scale.set(1.15, 1, 1); }   // the hood, bunched round the neck
  B(S(0.15), skin, 0, 1.15, 0.15).scale.set(1.4, 0.62, 1.0);     // chin no. 2
  B(S(0.12), skin, 0, 1.09, 0.2).scale.set(1.5, 0.5, 0.9);       // chin no. 3
  // ---- head
  const head = new THREE.Group(); head.position.set(0, 1.32 - 0.55, 0.17 + 0.05); head.rotation.order = 'YXZ'; body.add(head);
  const H = (geo, m, x, y, z) => mk(geo, m, head, x, y, z);
  H(S(0.2, 36, 28), skin, 0, 0, 0).scale.set(1.14, 1.03, 1.0);
  for (const s of [-1, 1]) { H(S(0.105), skin, s * 0.13, -0.11, 0.075).scale.set(1, 0.92, 1); const e = H(S(0.062), skin, s * 0.235, 0.0, -0.02); e.scale.set(0.45, 1.05, 0.8); e.rotation.y = s * 0.5; H(S(0.03), lam(0xc9a288), s * 0.245, 0.0, -0.005).scale.set(0.4, 0.9, 0.7); const hoop = H(new THREE.TorusGeometry(0.045, 0.006, 6, 20), lam(0xe0b04a), s * 0.25, -0.1, -0.02); hoop.rotation.y = PI / 2 + s * 0.3;
    H(S(0.07), lam(0xe08a80), s * 0.135, -0.06, 0.125).scale.set(1, 0.7, 0.5); }   // blotchy red cheeks
  // nose: a red bulb, nostrils, a hairy wart
  H(S(0.064), nose, 0, -0.012, 0.205).scale.set(1.2, 1, 1); for (const s of [-1, 1]) { H(S(0.03), nose, s * 0.05, -0.03, 0.2); H(S(0.014), dark, s * 0.024, -0.052, 0.243).userData.noInk = true; }
  { const w = H(S(0.022), lam(0x8f6a45), 0.082, -0.028, 0.196); for (let i = 0; i < 3; i++) { const hr = mk(new THREE.CylinderGeometry(0.0016, 0.0016, 0.05, 5), dark, w, 0, 0, 0); hr.userData.noInk = true; hr.rotation.set(0.5 + i * 0.3, 0, -0.7 + i * 0.5); hr.translateY(0.03); } }
  // eyes: one big and bulging, one small and low; bloodshot whites, tiny pupils, heavy lids, purple bags
  const eyeT = ctex(256, 256, (g, w, h) => { g.fillStyle = '#f1ecd2'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(190,40,40,.75)'; g.lineWidth = 2.2;
    for (let i = 0; i < 46; i++) { let x = hash(i, 20) * w, y = hash(i, 21) * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (hash(i, 22 + k) - 0.5) * 34; y += (hash(i, 30 + k) - 0.5) * 34; g.lineTo(x, y); } g.stroke(); } });
  const eyeM = new THREE.MeshLambertMaterial({ map: eyeT, emissive: 0x555548 });
  const eyes = [[-0.09, 0.066, 0.15, 0.066], [0.094, 0.036, 0.163, 0.042]].map(([x, y, z, r], i) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = (i ? 1 : -1) * 0.3; head.add(g);
    const white = mk(S(r), eyeM, g); white.scale.set(1, 1, 0.8); white.castShadow = false;
    const pg = new THREE.Group(); g.add(pg);
    const pupil = mk(S(r * 0.24, 12, 10), basic(0x14100c), pg, 0, 0, r * 0.76); pupil.scale.set(1, 1, 0.4); pupil.userData.noInk = true;
    mk(S(r * 0.07, 6, 5), basic(0xffffff), pg, r * 0.07, r * 0.08, r * 0.83).userData.noInk = true;
    const lid = mk(new THREE.SphereGeometry(r * 1.07, 20, 12, 0, 2 * PI, 0, PI / 2), skinD, g); lid.scale.set(1, 1, 0.84);
    const bag = mk(new THREE.TorusGeometry(r * 0.98, r * 0.24, 8, 16, PI), lam(0x7c5a80), g, 0, -r * 0.18, r * 0.42); bag.rotation.z = PI; bag.scale.set(1, 1, 0.5);
    mk(new THREE.TorusGeometry(r * 1.12, r * 0.13, 6, 16, PI), lam(0x9a7c86), g, 0, -r * 0.4, r * 0.3).rotation.z = PI;
    return { g, white, pg, lid, r };
  });
  // one brow for both eyes, with tufts
  { const b = H(new THREE.CapsuleGeometry(0.02, 0.21, 6, 10), hairM, 0, 0.135, 0.178); b.rotation.set(0, 0, PI / 2 + 0.09); b.scale.set(1, 1, 0.7);
    for (let i = 0; i < 9; i++) { const tf = H(new THREE.ConeGeometry(0.008, 0.035, 5), hairM, -0.11 + i * 0.027, 0.15 + hash(i, 40) * 0.012, 0.176 - Math.abs(i - 4) * 0.004); tf.rotation.z = (hash(i, 41) - 0.5) * 0.9; tf.userData.noInk = true; } }
  // mouth: slack, chapped lips, two buck teeth + a snaggle tooth, a tongue, drool
  const mouth = new THREE.Group(); mouth.position.set(0.006, -0.118, 0.168); mouth.rotation.x = 0.12; head.add(mouth);
  const cavity = mk(S(0.05, 20, 14), basic(0x32100f), mouth); cavity.userData.noInk = true;
  const lips = mk(new THREE.TorusGeometry(0.052, 0.015, 8, 24), lam(0xb5263a), mouth, 0, 0, 0.012);   // lipstick, mostly on the lips
  const tongue = mk(S(0.03, 12, 10), lam(0xc7667a), mouth, 0.004, -0.02, 0.014); tongue.scale.set(1.2, 0.55, 0.8);
  const toothM = lam(0xe2d27c), teeth = [[-0.016, 0.03, 0.034, 0.12, 0.022, 0.04], [0.011, 0.027, 0.036, -0.2, 0.021, 0.034]].map(([x, y, z, rz, w, h]) => { const tt = mk(new RoundedBoxGeometry(w, h, 0.012, 2, 0.004), toothM, mouth, x, y, z); tt.rotation.z = rz; return tt; });
  const snag = mk(new RoundedBoxGeometry(0.014, 0.024, 0.01, 2, 0.003), toothM, mouth, 0.03, -0.03, 0.03); snag.rotation.z = 0.3;
  const drool = mk(S(0.008, 8, 8), basic(0xd9e8ee, { transparent: true, opacity: 0.85 }), mouth, -0.04, -0.03, 0.03);
  for (let i = 0; i < 22; i++) { const a = -0.9 + hash(i, 50) * 1.8, y = -0.07 - hash(i, 51) * 0.12, d = H(S(0.0045, 5, 4), dark, Math.sin(a) * 0.14, y, 0.02 + Math.cos(a) * 0.185 - Math.max(0, -0.1 - y) * 0.5); d.userData.noInk = true; }   // stubble
  for (let i = 0; i < 4; i++) { const hr = H(new THREE.CylinderGeometry(0.0016, 0.0016, 0.06, 5), dark, -0.03 + i * 0.02, -0.215, 0.12); hr.rotation.set(0.9, 0, (i - 1.5) * 0.25); hr.userData.noInk = true; }   // chin hairs
  { const zit = lam(0xc0392b), tip = basic(0xf4efc8);   // acne
    for (let i = 0; i < 15; i++) { const a = -1.15 + hash(i, 60) * 2.3, e = -0.5 + hash(i, 61) * 1.15; if (Math.abs(a) < 0.5 && e > -0.3 && e < 0.42) continue;
      const d = V(Math.sin(a) * Math.cos(e) * 1.14, Math.sin(e) * 1.03, Math.cos(a) * Math.cos(e)).multiplyScalar(0.2), r = 0.007 + hash(i, 62) * 0.006; const z = H(S(r, 8, 6), zit, d.x, d.y, d.z); z.userData.noInk = true; if (hash(i, 63) < 0.45) mk(S(r * 0.45, 6, 5), tip, z, 0, 0, r * 0.75).userData.noInk = true; } }
  // hair: a receding greasy cap, shine streaks, plastered forehead strands, limp strings, a lopsided bun in a scrunchie
  { const cap = H(new THREE.SphereGeometry(0.207, 28, 16, 0, 2 * PI, 0, 1.22), hairM, 0, 0.006, -0.012); cap.scale.set(1.15, 1.04, 1.03); cap.rotation.x = -0.62;
    for (let i = 0; i < 6; i++) { const s = mk(new THREE.TorusGeometry(0.2, 0.0055, 5, 20, 1.5), hairS, cap, 0, 0, 0); s.userData.noInk = true; s.rotation.set(PI / 2, 0, 0); s.rotation.y = -0.9 + i * 0.36; s.rotation.order = 'YXZ'; s.rotation.x = 0.25; s.scale.setScalar(1.035); }
    for (let i = 0; i < 5; i++) { const s = H(new THREE.TorusGeometry(0.205, 0.0045, 5, 18, 0.55 + hash(i, 70) * 0.3), hairM, 0, 0, 0); s.userData.noInk = true; s.rotation.order = 'YXZ'; s.rotation.set(-0.15, -0.5 + i * 0.26, PI / 2 - 0.9 + hash(i, 71) * 0.25); s.scale.set(1.15, 1.04, 1.0); }
    for (let i = 0; i < 18; i++) { const a = (0.62 + (i / 17) * 0.76) * 2 * PI - PI, len = 0.2 + hash(i, 72) * 0.2, r = 0.2 * (1.08 + hash(i, 73) * 0.06);   // strings round the sides + back
      const st = H(new THREE.CylinderGeometry(0.004, 0.012, len, 6), i % 5 === 0 ? hairS : hairM, Math.sin(a) * r * 1.14, -0.02 - len / 2 + hash(i, 74) * 0.05, Math.cos(a) * r); st.rotation.set((hash(i, 75) - 0.5) * 0.3, 0, (hash(i, 76) - 0.5) * 0.3); }
    for (const [x, len, rz] of [[-0.205, 0.26, 0.1], [0.215, 0.3, -0.12], [-0.17, 0.2, 0.22], [0.18, 0.17, -0.25]]) { const st = H(new THREE.CylinderGeometry(0.0035, 0.011, len, 6), hairM, x, 0.03 - len / 2, 0.1); st.rotation.set(-0.25, 0, rz); }   // two limp curtains by the face
    const bun = H(S(0.072, 14, 10), hairM, 0.05, 0.215, -0.09); bun.scale.set(1.1, 0.9, 1); const sc = H(new THREE.TorusGeometry(0.05, 0.02, 8, 16), lam(0x9fd23a), 0.04, 0.17, -0.075); sc.rotation.set(PI / 2 - 0.35, 0, 0.3);
    for (let i = 0; i < 7; i++) { const sp = mk(new THREE.ConeGeometry(0.008, 0.11 + hash(i, 77) * 0.07, 5), hairM, bun, 0, 0, 0); sp.userData.noInk = true; sp.rotation.set((hash(i, 78) - 0.5) * 2.2, 0, (hash(i, 79) - 0.5) * 2.2); sp.translateY(0.08); } }
  const sweat = [0, 1, 2].map((i) => { const d = H(S(0.011, 8, 8), basic(0xbfe3f2, { transparent: true, opacity: 0.9 }), 0, 0, 0); d.scale.set(1, 1.5, 1); d.userData.noInk = true; return d; });
  const tears = [0, 1, 2, 3, 4, 5, 6, 7].map(() => { const d = H(S(0.013, 8, 8), basic(0x8fd0f2, { transparent: true, opacity: 0.92 }), 0, 0, 0); d.scale.set(0.9, 1.8, 0.9); d.userData.noInk = true; return d; });   // 093: she cries
  const snot = H(S(0.034, 14, 12), basic(0xc7e59a, { transparent: true, opacity: 0.74 }), 0.03, -0.085, 0.262); snot.userData.noInk = true;
  // ---- arms (two-bone, solved onto table targets every frame), sausage-finger mitts, a chewed pencil
  const A_UP = 0.3, A_LO = 0.28;
  const arm = (s) => { const up = mk(new THREE.CapsuleGeometry(0.095, 1, 6, 14), hood, root), lo = mk(new THREE.CapsuleGeometry(0.08, 1, 6, 14), hood, root), hand = new THREE.Group(); root.add(hand);
    mk(S(0.07, 16, 12), skin, hand).scale.set(1.15, 0.8, 1.25);
    for (let i = 0; i < 4; i++) { const f = mk(new THREE.CapsuleGeometry(0.019, 0.035, 4, 8), skin, hand, (i - 1.5) * 0.034 * -s, -0.012, 0.085); f.rotation.x = PI / 2 + 0.5; }
    const th = mk(new THREE.CapsuleGeometry(0.021, 0.03, 4, 8), skin, hand, -s * 0.075, 0, 0.03); th.rotation.set(PI / 2, 0, s * 0.8);
    return { s, up, lo, hand }; };
  const armR = arm(-1), armL = arm(1);
  const pencil = new THREE.Group(); armR.hand.add(pencil); pencil.position.set(0.0, -0.062, 0.075); pencil.quaternion.setFromUnitVectors(V(0, 1, 0), V(0.1, 0.84, -0.53).normalize());
  const pA = new THREE.Group(), pB = new THREE.Group(); pencil.add(pA, pB);   // pA = the half in her fist, pB = the lower half (it snaps off)
  mk(new THREE.CylinderGeometry(0.0095, 0.0095, 0.1, 6), lam(0xf2c230), pA, 0, 0.13, 0); mk(new THREE.CylinderGeometry(0.0105, 0.0105, 0.016, 8), lam(0xb8bcc4), pA, 0, 0.186, 0); mk(new THREE.CylinderGeometry(0.0098, 0.0098, 0.02, 8), lam(0xe0859a), pA, 0, 0.203, 0);
  mk(new THREE.CylinderGeometry(0.0095, 0.0095, 0.055, 6), lam(0xf2c230), pB, 0, 0.0525, 0); { const tp = mk(new THREE.ConeGeometry(0.0095, 0.025, 6), lam(0xe6c9a0), pB, 0, 0.0125, 0); tp.rotation.x = PI; }
  const tA = V(), tB = V(), tC = V(), yAx = V(0, 1, 0);
  const seg = (m, a, b) => { tA.copy(b).sub(a); const L = tA.length(); m.position.copy(a).addScaledVector(tA, 0.5); m.quaternion.setFromUnitVectors(yAx, tA.normalize()); m.scale.set(1, Math.max(0.02, L - 0.12), 1); };
  function solve(ar, Sh, T, pole) {
    const d = tB.copy(T).sub(Sh), L = clamp(d.length(), Math.abs(A_UP - A_LO) + 1e-3, A_UP + A_LO - 1e-3), n = d.normalize();
    const ca = (A_UP * A_UP + L * L - A_LO * A_LO) / (2 * A_UP * L), sa = Math.sqrt(Math.max(0, 1 - ca * ca)), p = tC.copy(pole).addScaledVector(n, -pole.dot(n)).normalize();
    const E = V().copy(Sh).addScaledVector(n, A_UP * ca).addScaledVector(p, A_UP * sa), Wp = V().copy(Sh).addScaledVector(n, L);
    seg(ar.up, Sh, E); seg(ar.lo, E, Wp); ar.hand.position.copy(Wp); return Wp;
  }
  const sh = V(), st = { headW: V() };
  function set(t, o = {}) {
    const plant = o.plant ?? 0, sc = o.scribble ?? 0, ty = o.tableY ?? 0.74, tz = o.tz ?? 0.62;
    body.rotation.x = 0.06 + 0.012 * Math.sin(t * 2.4) + plant * 1.0 + sc * 0.012 * Math.sin(t * 23) + (o.sob ?? 0) * 0.05 * Math.sin(t * 12.6);
    body.position.y = 0.55 + (o.sob ?? 0) * 0.016 * Math.abs(Math.sin(t * 6.3));   // 093: her whole bulk heaves with each sob
    body.rotation.z = sc * 0.014 * Math.sin(t * 11.5);
    head.rotation.set((o.headPitch ?? 0.2) - plant * 0.25 + sc * 0.02 * Math.sin(t * 23 + 1), (o.headYaw ?? 0), 0.05 + sc * 0.02 * Math.sin(t * 11.5) + (o.twitch ?? 0) * 0.03 * Math.sin(t * 47));
    const [lx, ly] = o.look || [0, 0], bulge = o.bulge ?? 0;
    eyes.forEach((e, i) => { e.pg.rotation.set(-ly * 0.5, lx * 0.55, 0); const k = 1 + bulge * (i ? 0.5 : 0.22); e.g.scale.setScalar(k);
      const lid = i ? (o.lidR ?? 0.1) : (o.lidL ?? 0.42), tw = i ? (o.twitch ?? 0) * 0.5 * Math.max(0, Math.sin(t * 38)) : 0;
      e.lid.rotation.x = lerp(-1.25, 1.45, clamp(lid * (1 - bulge) + tw + (((t * 0.37 + i * 0.07) % 1) < 0.035 ? 1 : 0))); });
    const jaw = o.jaw ?? 0.5; cavity.scale.set(1.25, 0.25 + jaw * 0.95, 0.5); lips.scale.set(1.25, 0.25 + jaw * 0.95, 1); tongue.position.y = -0.008 - jaw * 0.028; snag.position.y = -0.012 - jaw * 0.03; teeth.forEach((tt, i) => (tt.position.y = 0.012 + jaw * 0.02 - i * 0.003));
    const dk = (t * 0.45) % 1; drool.scale.set(1, 1 + dk * 7, 1); drool.position.y = -0.03 - dk * 0.03 - jaw * 0.02; drool.material.opacity = 0.85 * (1 - dk * dk);
    sweat.forEach((d, i) => { const k = (t * 0.5 + i * 0.37) % 1, s = i === 1 ? 1 : -1; d.position.set(s * (0.2 + 0.02 * k), 0.12 - k * 0.3, 0.075 - k * 0.03); d.visible = (o.sweat ?? 1) > 0.5; });
    tears.forEach((d, i) => { const big = i % 2 === 0, k = (t * 1.25 + i * 0.29) % 1, e = big ? [-0.09, 0.066, 0.15] : [0.094, 0.036, 0.163]; d.visible = (o.tears ?? 0) > 0.5; d.position.set(e[0] + (big ? -1 : 1) * (0.012 + 0.02 * k) + 0.012 * Math.sin(i * 2.1), e[1] - 0.055 - k * 0.2, e[2] + 0.055 - k * 0.035); });
    { const sn = o.snot ?? 0; snot.visible = sn > 0.01; snot.scale.setScalar(Math.max(0.001, sn * (1 + 0.07 * Math.sin(t * 9)))); snot.position.set(0.03, -0.075 - 0.03 * sn, 0.262 + 0.02 * sn); }
    body.updateMatrixWorld(true);
    // right hand: scribbling along a line on her paper; left: flat on the paper (both flop forward in the faceplant)
    const lineK = (t * 0.55) % 1, wx = lerp(-0.24, -0.02, lineK) + sc * 0.014 * Math.sin(t * 41), wz = tz - 0.02 + sc * 0.012 * Math.sin(t * 29);
    const TR = V(lerp(wx, -0.34, plant), ty + lerp(0.066 + sc * 0.005 * Math.abs(Math.sin(t * 41)), 0.05, plant), lerp(wz, tz + 0.42, plant));
    const TL = V(lerp(0.23, 0.36, plant), ty + 0.045, lerp(tz + 0.02, tz + 0.4, plant));
    if ((o.palm ?? 0) > 0) { const hp = head.position.clone().applyMatrix4(body.matrix); const pa = o.palmAt || [0.17, 0.16, 0.1]; TL.lerp(V(hp.x + pa[0], hp.y + pa[1], hp.z + pa[2]), o.palm); }   // her left hand to her forehead
    for (const [ar, T, sx] of [[armR, TR, -1], [armL, TL, 1]]) { sh.set(sx * 0.4, 1.05 - 0.55, 0.11).applyMatrix4(body.matrix); solve(ar, sh, T, V(sx * 0.9, -0.5, -0.3)); ar.hand.rotation.set(0.05, sx * -0.35, sx * -0.1); }
    armR.hand.rotation.set(0.0, 0.45, 0.1 + sc * 0.1 * Math.sin(t * 41));
    if ((o.palm ?? 0) > 0) armL.hand.rotation.set(-1.3 * o.palm, -0.35, -0.3 * o.palm);
    const snap = o.snap ?? -1; pB.visible = snap < 0;   // the pencil breaks: the lower half is replaced by flying pieces (the video's own)
    head.getWorldPosition(st.headW);
  }
  set(0, {});
  return { root, body, head, armR, armL, pencil, set, st };
}

export async function build(studio, story) {
  const { scene, renderer } = studio;
  const B = story.beats, W = (b, w, n = 1) => { const hits = B[b].w.filter((x) => x[0] === w); if (hits.length < n) throw new Error(`no '${w}'#${n} in ${b}`); return hits[n - 1][1]; };
  const END = story.duration;
  const T = { baby: W('why', 'baby'), crying: W('why', 'crying'), ha: W('laugh', 'ha'), four: W('laugh', 'four'), problem: W('laugh', 'problem'),
    stop: W('scribe', 'stop'), hand: W('scribe', 'hand'), scribes: W('scribe', 'scribes'), cheater: W('scribe', 'cheater'),
    done: W('done', 'done'), inW: W('done', 'in'), mommy: W('done', 'mommy'), tell: W('done', 'tell') };
  const K = { phone: T.ha - 1.3, open: T.scribes - 0.15, w0: T.scribes + 0.45, w1: T.done - 0.05, selfie2: T.inW - 0.15, pop: T.tell + 0.75 };

  // ---------------------------------------------------------------- Vex's dorm room (073 / 087): where she takes the call
  const DM = buildDorm(studio), FY = DD.FY;
  scene.fog = null;
  DM.lights.hemi.color.set(0xd6c6f0);
  [['BIO 101', 0x3a8a4a], ['CHEM', 0x8a3a9a], ['CALC', 0xc8462a]].forEach(([tt, c], i) => { const b = makeTextbook(tt, c, { w: 0.4, h: 0.08, d: 0.3 }); const g = b.g || b; DM.ride(g, -1.55, -2.95, i * 0.085); g.rotation.y = 0.2 * (i - 1); });
  { const F = makeMiniFridge(); const g = F.g || F; DM.ride(g, 2.45, -3.1); }

  // ---------------------------------------------------------------- the library (086 / 088) parked at x = 300: the gremlin's table
  const OX = 300, TABLE_Y = 0.74, TZ0 = -0.325, TZ1 = 1.95, GX = -0.1, GZ = -0.66, GTZ = 0.62;
  const L = buildStacks(studio); L.root.position.set(OX, 0, 0);
  scene.fog = null;
  for (const c of [...L.root.children]) { const p = c.position; if (c === L.books || c.isLight || p.lengthSq() === 0) continue; if (Math.abs(p.x) < 1.25 && p.z > -1.25 && p.z < 1.3 && p.y < 1.6) c.visible = false; }
  L.setBanks(L.D.banks.map(() => 1)); L.setLamp(0); L.setStair(0.6); L.setClock(1, 12);
  L.lights.hemi.color.set(0xfff1e2); L.lights.hemi.groundColor.set(0x8a7f8f); for (const l of L.lights.banks) l.color.set(0xffeedd);
  const lib = new THREE.Group(); L.root.add(lib);
  mk(new RoundedBoxGeometry(2.7, 0.05, TZ1 - TZ0, 2, 0.012), lam(0xe6ddca), lib, 0, TABLE_Y - 0.025, (TZ0 + TZ1) / 2);
  const GR = makeGremlin(); GR.root.position.set(GX, 0, GZ); L.root.add(GR.root);
  const paperM = (map, e = 0.35) => new THREE.MeshLambertMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: e });
  const PHP = V(GX + 0.2, TABLE_Y, GZ + GTZ + 0.5);   // where her phone lies
  { const scrawlT = ctex(700, 900, (g, w, h) => { g.fillStyle = '#f3efe2'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d1d1d'; g.font = '700 30px Georgia, serif'; g.fillText('MATH 1B · PROBLEM SET 9', 40, 60); g.strokeStyle = '#3d3d42'; g.lineCap = 'round'; g.lineJoin = 'round';
      for (let r = 0; r < 15; r++) { const y = 120 + r * 50; let x = 44 + hash(r, 80) * 30; g.lineWidth = 2.6; while (x < w - 90 - hash(r, 81) * 200) { const ww = 26 + hash(x, r) * 70; g.beginPath(); g.moveTo(x, y); for (let k = 1; k <= 9; k++) g.lineTo(x + ww * k / 9, y + (hash(x + k, r + 3) - 0.5) * 30); g.stroke(); x += ww + 16; }
        if (hash(r, 82) < 0.6) { g.lineWidth = 3.4; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(40, y - 12 + k * 9); g.lineTo(w - 120 - hash(r, 83) * 160, y - 8 + k * 9 + (hash(r, 84 + k) - 0.5) * 14); g.stroke(); } } } });
    for (const [x, z, ry] of [[GX - 0.14, GZ + GTZ + 0.03, 0.12], [PHP.x - 0.165, PHP.z + 0.04, 0.22], [GX - 0.5, GZ + GTZ + 0.25, -0.5], [PHP.x + 0.2, PHP.z - 0.13, -0.35]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.32), paperM(scrawlT)); m.rotation.set(-PI / 2, 0, ry); m.position.set(x, TABLE_Y + 0.002 + 0.001 * Math.abs(ry), z); lib.add(m); }
    const ball = lam(0xf1ede2, { flatShading: true }); for (let i = 0; i < 34; i++) { const x = GX - 0.7 + hash(i, 90) * 1.4, z = TZ0 + 0.35 + hash(i, 91) * 1.1, r = 0.03 + hash(i, 92) * 0.018; if (Math.abs(x - PHP.x) < 0.09 && Math.abs(z - PHP.z) < 0.13) continue; if (Math.abs(x - (GX - 0.12)) < 0.2 && Math.abs(z - (GZ + GTZ + 0.03)) < 0.2) continue; const b = mk(new THREE.IcosahedronGeometry(r, 1), ball, lib, x, TABLE_Y + r * 0.85, z); b.rotation.set(hash(i, 94) * 6, hash(i, 95) * 6, 0); }
    const canT = ctex(128, 128, (c, w, h) => { c.fillStyle = '#16161c'; c.fillRect(0, 0, w, h); c.fillStyle = '#b6ff3c'; c.font = '900 38px Inter, Arial'; c.save(); c.translate(w / 2, h / 2); c.rotate(-PI / 2); c.textAlign = 'center'; c.fillText('GRRR', 0, 14); c.restore(); });
    for (const [x, z, lie] of [[GX + 0.5, 0.1, 0], [GX - 0.5, 0.05, 0], [PHP.x - 0.17, PHP.z - 0.12, 1]]) { const c = mk(new THREE.CylinderGeometry(0.033, 0.033, 0.12, 16), lam(0xffffff, { map: canT }), lib, x, TABLE_Y + (lie ? 0.033 : 0.06), z); if (lie) c.rotation.set(0, 0.6, PI / 2); }
    const pn = mk(new THREE.CylinderGeometry(0.0075, 0.0075, 0.16, 6), lam(0xf2c230), lib, PHP.x + 0.115, TABLE_Y + 0.008, PHP.z + 0.03); pn.rotation.set(PI / 2, 0, 0.25); }
  const flies = new THREE.Group(); L.root.add(flies);
  const FLY = Array.from({ length: 8 }, (_, i) => { const g = new THREE.Group(); flies.add(g); const b = mk(new THREE.SphereGeometry(0.013, 8, 6), basic(0x15130f), g); b.scale.set(1, 0.8, 1.5); b.castShadow = false;
    const wm = basic(0xdfe6ee, { transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false }); const ws = [-1, 1].map((s) => { const p = new THREE.Group(); g.add(p); const w = new THREE.Mesh(new THREE.CircleGeometry(0.016, 8), wm); w.scale.set(1.5, 0.7, 1); w.position.x = s * 0.02; w.rotation.x = -PI / 2; p.add(w); return { p, s }; });
    return { g, ws, r: 0.24 + hash(i, 110) * 0.2, h: -0.04 + hash(i, 111) * 0.36, w: (1.7 + hash(i, 112) * 1.6) * (i % 2 ? 1 : -1), ph: hash(i, 113) * 6.28 }; });
  const stinkT = ctex(64, 256, (g, w, h) => { g.strokeStyle = '#b8d24a'; g.lineWidth = 9; g.lineCap = 'round'; for (let rep = -1; rep <= 1; rep++) { g.beginPath(); for (let i = 0; i <= 40; i++) { const y = rep * h + h * i / 40, x = w / 2 + Math.sin(i / 40 * 2 * PI * 2) * 15; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } });
  const STINK = [[-0.3, 1.9, -0.06, 0], [0.0, 2.0, -0.1, 0.4], [0.3, 1.88, -0.06, 0.75]].map(([x, y, z, ph]) => { const tx = stinkT.clone(); tx.wrapT = THREE.RepeatWrapping; tx.needsUpdate = true; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.42), new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: 0.6, depthWrite: false })); m.position.set(GX + x, y, GZ + z); L.root.add(m); return { m, tx, ph }; });

  // ---------------------------------------------------------------- handwriting: the calc page Scribe writes
  const G = await loadHand('/videos/049-scribe-promo/hand.json'), icon = await loadImg('/videos/049-scribe-promo/scribe-icon.png');
  const RED = '#9a1c25', INKT = '#1d1d1d', CREAM = '#f3f1eb';
  const done = subjectSheet(G, 'math', { name: 'Greta' });

  // ---------------------------------------------------------------- Vex, on the call (the teacher outfit + glasses: engine/vexwear.js)
  const body = await shadeBody('/videos/054-goth-tutor/vex-body2.png');
  const VEX = await makeVroid('/videos/054-goth-tutor/vex.vrm', { textures: { Body_00_SKIN: body }, bust: 1.22, thigh: 1.4, calf: 1.15, head: 1.08, eyes: 1.24 });
  const GOTH = dressGoth(VEX); scene.add(VEX.root); VEX.root.rotation.order = 'YXZ';
  await dressTeacher(VEX, body); teacherLook(VEX, GOTH);
  const BUST = VEX.springs.filter((sp) => sp.name === 'Bust').map((sp) => ({ n: sp.js[0].n, p0: sp.js[0].n.position.clone() }));
  const qPerk = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.26, 0, 0));
  const perk = () => { for (const b of BUST) { b.n.quaternion.multiply(qPerk); b.n.position.copy(b.p0); b.n.position.y += 0.014; b.n.scale.set(1.2, 1.13, 1.18); } VEX.root.updateMatrixWorld(true); };
  const fill = new THREE.PointLight(0xffdcc4, 1.0, 0, 1.6); scene.add(fill);
  const P0 = { x: 0.32, z: -1.5, y: FY, rotY: 0 };
  VEX.update(0, { ...P0 }); VEX.root.updateMatrixWorld(true);
  const HEADY = VEX.bpos('head').y;
  const lips = (t) => { const w = story.words.find((x) => t >= x.t0 && t < x.t1 - 0.03); if (!w) return { mouth: 0 }; const v = (w.w.toLowerCase().match(/[aeiouy]/g) || ['a']).map((c) => (c === 'y' ? 'i' : c)), u = clamp((t - w.t0) / Math.max(0.08, w.t1 - w.t0 - 0.03)) * v.length, i = Math.min(v.length - 1, Math.floor(u)); return { mouth: 0.25 + 0.6 * Math.sin(Math.PI * (u - i)), vowel: v[i] }; };
  const eyesW = () => VEX.bpos('leftEye').add(VEX.bpos('rightEye')).multiplyScalar(0.5);
  /** her on the call: the flat stare over her glasses, the laugh, the roast, a point at the lens, a wink */
  function poseVex(t) {
    const lf = ease(u01(t, T.ha - 0.12, T.ha + 0.1)) * (1 - ease(u01(t, T.four - 0.55, T.four - 0.15))), stare = 1 - ease(u01(t, T.ha - 0.2, T.ha)), pt = ease(u01(t, T.stop - 0.2, T.stop + 0.1)) * (1 - ease(u01(t, T.scribes - 0.3, T.scribes))), wk = t > T.tell - 0.02 && t < T.tell + 0.7 ? 1 : 0;
    const REST = [[-0.62, -0.72, -0.18], [0.72, -0.62, 0.22]], PT = [[-0.22, -0.12, 1], [-0.08, 0.06, 1]];
    VEX.update(t, { ...P0, y: FY + 0.008 * lf * Math.sin(t * 46), ...lips(t), pose: 'hip', sway: 0.06, lean: 0.06 - 0.04 * lf, tilt: 0.08 - 0.14 * stare + 0.06 * lf, nod: -0.05 + 0.2 * stare - 0.34 * lf, turn: 0.03, look: [0, 0.12 + 0.2 * stare],
      armR: REST.map((d, i) => d.map((v, j) => lerp(v, PT[i][j], pt))), hands: { R: pt > 0.5 ? 'point' : 'relax' },
      face: { relaxed: 0.12, angry: 0.12 + 0.3 * stare, happy: 0.85 * lf, blink: lf > 0.3 ? 0 : ((t + 0.4) % 3.4) < 0.12 ? 1 : 0.03, blinkLeft: wk } });
    perk();
  }
  // the call's own lens (her phone, propped in her room) and its picture: a render target shown on the gremlin's phone
  const RTW = 540, RTH = 1152, RT = new THREE.WebGLRenderTarget(RTW, RTH, { type: THREE.HalfFloatType, samples: 4 });
  const cam2 = new THREE.PerspectiveCamera(42, RTW / RTH, 0.05, 60);
  function aimCam2(t) { const E = eyesW(), C = V(P0.x + 0.03 + 0.004 * Math.sin(t * 1.1), HEADY + 0.03, P0.z + 0.72), fov = 42, frac = 0.34, a = Math.atan2(E.y - C.y, Math.hypot(E.x - C.x, E.z - C.z)), th = a - Math.atan((1 - 2 * frac) * Math.tan(fov * PI / 360)), d = Math.hypot(P0.x - C.x, P0.z + 0.03 - C.z);
    cam2.position.copy(C); cam2.fov = fov; cam2.updateProjectionMatrix(); cam2.lookAt(P0.x, C.y + Math.tan(th) * d, P0.z + 0.03); cam2.updateMatrixWorld(true); }

  // ---------------------------------------------------------------- her phone on the table: the call's picture + our own call UI; then the Scribe app with the call in a corner
  const SCW = 0.069, SCH = SCW * RTH / RTW;
  const phone = new THREE.Group(); lib.add(phone); phone.position.copy(PHP).setY(TABLE_Y + 0.012); phone.rotation.y = PI + 0.05;
  const flat = new THREE.Group(); flat.rotation.x = -PI / 2; phone.add(flat);   // +y of the screen = away from her (the lens looks straight down with that as "up")
  mk(new RoundedBoxGeometry(0.0765, SCH + 0.012, 0.009, 3, 0.004), lam(0x1b1b22), flat, 0, 0, -0.0046);
  { const bz = new THREE.Mesh(new THREE.PlaneGeometry(SCW + 0.004, SCH + 0.004), basic(0x050506)); bz.position.z = 0.0002; flat.add(bz); }
  const vid = new THREE.Mesh(new THREE.PlaneGeometry(SCW, SCH), new THREE.MeshBasicMaterial({ map: RT.texture, toneMapped: false })); flat.add(vid);
  const pipRim = new THREE.Mesh(new THREE.PlaneGeometry(SCW, SCH), basic(0xffffff)); flat.add(pipRim);
  const uiT = ctex(RTW, RTH, () => {}); uiT.canvas = uiT.image;
  const uiM = new THREE.Mesh(new THREE.PlaneGeometry(SCW, SCH), new THREE.MeshBasicMaterial({ map: uiT, transparent: true, toneMapped: false })); uiM.position.z = 0.0012; flat.add(uiM);
  addInk(L.root, { width: 0.0026 });
  const rr = (g, x, y, w, h, r, fillS, strokeS, lw = 2) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fillS) { g.fillStyle = fillS; g.fill(); } if (strokeS) { g.strokeStyle = strokeS; g.lineWidth = lw; g.stroke(); } };
  const txt = (g, s, x, y, font, color = INKT, align = 'left') => { g.font = font; g.fillStyle = color; g.textAlign = align; g.fillText(s, x, y); g.textAlign = 'left'; };
  const nib = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.translate(8, 56); g.rotate(-0.8); g.fillStyle = '#1a1b20'; g.fillRect(0, -7, 54, 14); g.fillStyle = '#e0b04a'; g.beginPath(); g.moveTo(0, -7); g.lineTo(-14, 0); g.lineTo(0, 7); g.fill(); return c; })();
  const PIP = { w: 0.31, cx: 0.5 - 0.045 - 0.155, cy: -0.5 + 0.03 + 0.155 };   // the call, small, at the bottom right of the Scribe screen (fractions of the screen)
  const PGW = RTW - 32, PGH = Math.round(PGW * done.h / done.w), PGY = 118;
  function drawUI(t) {
    const g = uiT.image.getContext('2d'), w = RTW, h = RTH; uiT.needsUpdate = true; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.textBaseline = 'alphabetic';
    const k = ease(u01(t, K.open, K.open + 0.35));
    if (k < 1) {   // the video call: her name, a timer, four round buttons (ours; no real app's marks)
      let gr = g.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, 200);
      gr = g.createLinearGradient(0, h - 300, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.7)'); g.fillStyle = gr; g.fillRect(0, h - 300, w, 300);
      const s = Math.max(0, Math.floor(t - 0.4)) + 14 * 60 + 2; txt(g, 'Vex', w / 2, 78, '700 44px Inter, Arial', '#fff', 'center'); txt(g, `tutor  ·  ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, w / 2, 118, '500 26px Inter, Arial', 'rgba(255,255,255,.85)', 'center');
      [['#3b3d47', 0], ['#3b3d47', 1], ['#3b3d47', 2], ['#ff3b30', 3]].forEach(([c, i]) => { const x = 84 + i * 124, y = h - 110; g.fillStyle = c; g.beginPath(); g.arc(x, y, 46, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath();
        if (i === 0) { g.moveTo(x - 16, y + 8); g.lineTo(x - 16, y - 8); g.lineTo(x - 2, y - 8); g.lineTo(x + 12, y - 20); g.lineTo(x + 12, y + 20); g.lineTo(x - 2, y + 8); g.closePath(); }
        else if (i === 1) { g.roundRect(x - 22, y - 14, 30, 28, 6); g.moveTo(x + 10, y - 4); g.lineTo(x + 24, y - 14); g.lineTo(x + 24, y + 14); g.lineTo(x + 10, y + 4); }
        else if (i === 2) { g.roundRect(x - 9, y - 24, 18, 32, 9); g.moveTo(x - 18, y); g.arc(x, y, 18, PI, 0, true); g.moveTo(x, y + 18); g.lineTo(x, y + 26); }
        else { g.moveTo(x - 20, y + 6); g.quadraticCurveTo(x, y - 16, x + 20, y + 6); }
        g.stroke(); });
    }
    if (k > 0) {   // Scribe slides up over the call: the page writes itself
      const u = u01(t, K.w0, K.w1), isDone = t >= K.w1, tip = done.draw(isDone ? done.total + 1 : done.total * u);
      g.save(); g.translate(0, (1 - k) * h);
      g.fillStyle = CREAM; g.fillRect(0, 0, w, h); g.fillStyle = INKT; txt(g, '1:12', 34, 44, '600 24px Inter, Arial');
      g.drawImage(icon, 22, 56, 46, 46); txt(g, 'Scribe', 78, 92, '34px Georgia, serif'); g.fillStyle = RED; g.beginPath(); g.arc(w - 46, 80, 24, 0, 7); g.fill(); txt(g, 'G', w - 46, 90, '600 26px Inter, Arial', '#fff', 'center');
      rr(g, 12, PGY - 4, PGW + 8, PGH + 8, 5, '#fff'); g.drawImage(done.canvas, 16, PGY, PGW, PGH); g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 2; g.strokeRect(16, PGY, PGW, PGH);
      if (!isDone && u > 0.01) g.drawImage(nib, 16 + tip[0] * PGW / done.w - 6, PGY + tip[1] * PGH / done.h - 58, 64, 64);
      const ry = PGY + PGH + 14; txt(g, '1 page', 22, ry + 34, '500 22px Inter, Arial', '#6a6a6a');
      if (!isDone) { rr(g, 120, ry + 2, 170, 46, 23, RED); txt(g, 'Finish now', 205, ry + 34, '600 22px Inter, Arial', '#fff', 'center'); }
      else { txt(g, 'Shuffle', 120, ry + 34, '600 22px Inter, Arial', '#3a3a3a'); txt(g, 'Replay', 214, ry + 34, '600 22px Inter, Arial', '#3a3a3a'); txt(g, 'Export PDF', 300, ry + 34, '600 22px Inter, Arial', RED); }
      rr(g, 14, h - 250, w * 0.56, 110, 30, '#ffffff', 'rgba(0,0,0,.16)', 2); txt(g, 'Ask Scribe…', 40, h - 184, '500 26px Inter, Arial', '#a6a096');
      g.restore();
    }
    // the call's picture: full screen, then a rounded corner tile above the app
    const kv = k >= 1 ? 1 : 0, sc = kv ? PIP.w * boing(u01(t, K.open + 0.35, K.open + 0.6)) : 1; vid.scale.setScalar(Math.max(0.001, sc)); vid.position.set(SCW * PIP.cx * kv, SCH * PIP.cy * kv, kv ? 0.002 : 0.0006);   // full screen under the rising app, then it pops back as a corner tile
    pipRim.visible = kv > 0.5; pipRim.scale.setScalar(sc * 1.035); pipRim.position.set(vid.position.x, vid.position.y, 0.0016);
  }

  // ---------------------------------------------------------------- text layer: the reference's small top text + small captions
  const ui = document.getElementById('ui');
  const stl = document.createElement('style'); stl.textContent = `
    .tk { position: absolute; left: 50%; transform: translate(-50%, -50%); white-space: nowrap; color: #fff; font: 700 46px/1.15 Inter, 'Helvetica Neue', Arial, sans-serif; text-align: center; -webkit-text-stroke: 7px #000; paint-order: stroke fill; text-shadow: 0 3px 10px rgba(0,0,0,.45); }
    .sb { position: absolute; left: 50%; transform: translate(-50%, -50%); white-space: nowrap; color: #fff; font: 700 42px/1.2 Inter, 'Helvetica Neue', Arial, sans-serif; text-align: center; -webkit-text-stroke: 7px #000; paint-order: stroke fill; text-shadow: 0 3px 10px rgba(0,0,0,.45); }`;
  document.head.appendChild(stl);
  const mkEl = (cls, html) => { const el = document.createElement('div'); el.className = cls; el.innerHTML = html; el.style.display = 'none'; ui.appendChild(el); return el; };
  const top = mkEl('tk', 'Why is calc so hard 😭'); top.style.top = `${0.082 * 1920}px`; top.style.display = 'block';
  const cap = mkEl('sb', '');
  const CH = { why: [['Baby?', 1], ['Why are you crying?', 4]], laugh: [['HAHAHA', 3], ['Four hours', 2], ['on one problem?', 3]],
    scribe: [['Stop doing it by hand.', 5], ["Scribe's a homework cheater.", 4]], done: [['Done.', 1], ['In your handwriting.', 3], ["Mommy won't tell.", 3]] };
  const CAPS = [];
  for (const id of story.order) { const ch = CH[id], ws = B[id].w; let i = 0; for (const [text, n] of ch) { CAPS.push({ text, t0: ws[i][1], t1: ws[i + n - 1][2] }); i += n; } if (i !== ws.length) throw new Error(`captions: beat ${id} has ${ws.length} words, chunks cover ${i}`); }
  CAPS.forEach((c, i) => { const nx = CAPS[i + 1]; c.t1 = nx && nx.t0 - c.t1 < 0.4 ? nx.t0 : c.t1 + 0.3; });
  let capKey = '';
  function text(t, y) { const c = CAPS.find((q) => t >= q.t0 && t < q.t1), key = c ? c.text + y : ''; if (key !== capKey) { capKey = key; cap.style.display = c ? 'block' : 'none'; if (c) { cap.textContent = c.text; cap.style.top = `${y * 1920}px`; } } }

  // ---------------------------------------------------------------- shots
  const gHead = () => GR.st.headW, upY = V(0, 1, 0), PHW = V(OX + PHP.x, TABLE_Y + 0.012, PHP.z);
  const selfie = (t, t0, t1, dx, back = 0) => { const h = gHead(), k = u01(t, t0, t1); return { pos: [OX + GX + dx + 0.006 * Math.sin(t * 2.1), 1.36 + 0.005 * Math.sin(t * 2.7), 0.62 + back - 0.05 * k], look: [h.x, h.y + 0.02 * (back > 0 ? 1 : -0.5), h.z], fov: 48 }; };
  const SH = [
    { id: 'cry1', t0: 0, capY: 0.74, g: (t) => ({ scribble: 0, palm: 1, tears: 1, sob: 1, look: [0.05, 0.15], headPitch: 0.02 + 0.07 * Math.sin(t * 6.3), jaw: 0.86 + 0.14 * Math.sin(t * 12.6), lidL: 0.72, lidR: 0.6, twitch: 0.5, sweat: 0 }), cam: (t) => selfie(t, 0, K.phone, 0.07, 0.2) },
    { id: 'phone', t0: K.phone, phone: true, g: () => ({ scribble: 0, tears: 1, jaw: 0.6, sweat: 0 }),
      cam: (t) => { const k = ease(u01(t, K.open + 0.2, K.open + 1.3)), hh = lerp(0.285, 0.2, k), dz = lerp(0, 0.02, k); return { pos: [PHW.x + 0.003 * Math.sin(t * 1.7), PHW.y + hh, PHW.z - 0.004 + dz + 0.003 * Math.sin(t * 2.3)], look: [PHW.x, PHW.y, PHW.z + dz], fov: 40, up: V(0.05, 0, 1).normalize() }; } },
    { id: 'cry2', t0: K.selfie2, capY: 0.74, g: (t) => { const sn = t < K.pop ? ease(u01(t, K.selfie2 + 0.3, K.pop - 0.05)) : 0, bl = ease(u01(t, K.pop + 0.1, K.pop + 0.3)), push = bl * Math.max(0, Math.sin((t - K.pop - 0.22) * 7.4));   // after the pop: she honks her nose into her sleeve, twice
      return { scribble: 0, palm: bl, palmAt: [0.03, -0.07, 0.27], tears: 1, sob: 0.8 * (1 - bl), look: [0.05, 0.12], headPitch: 0.0 + 0.03 * Math.sin(t * 8) + 0.14 * push, jaw: (0.9 + 0.1 * Math.sin(t * 12.6)) * (1 - 0.6 * bl), bulge: 0.7 * (1 - bl), lidL: 0.05 + 0.75 * bl, lidR: 0.7 * bl, snot: sn, sweat: 0 }; }, cam: (t) => selfie(t, K.selfie2, END, -0.03) },
  ];
  SH.forEach((s2, i) => (s2.t1 = SH[i + 1]?.t0 ?? END));
  window.EDSTUDIO_CUTS = SH.slice(1).map((s2) => s2.t0);

  function update(t) {
    const sh = SH.find((s2) => t >= s2.t0 && t < s2.t1) || SH[SH.length - 1];
    // 1. the call's picture: Vex in her room, into the target
    poseVex(t); aimCam2(t);
    DM.root.visible = true; VEX.root.visible = true; L.root.visible = false;
    DM.setPower(0.8, 0.3); DM.lights.key.intensity = 1.7 * 0.8 * 0.6;
    fill.position.copy(cam2.position).add(V(0, 0.12, 0)); fill.intensity = 0.42;
    { const prev = renderer.getRenderTarget(); renderer.setRenderTarget(RT); renderer.clear(); renderer.render(scene, cam2); renderer.setRenderTarget(prev); }
    // 2. the library: the gremlin, her flies, her phone
    DM.root.visible = false; VEX.root.visible = false; L.root.visible = true;
    GR.set(t, { ...sh.g(t), tableY: TABLE_Y, tz: GTZ }); GR.root.updateMatrixWorld(true);
    const hw = gHead();
    FLY.forEach((f, i) => { const a = f.w * t + f.ph + 0.6 * Math.sin(t * 3.1 + i); f.g.position.set(hw.x - OX + Math.cos(a) * f.r, hw.y + 0.12 + f.h + 0.05 * Math.sin(t * 5.3 + i * 2), hw.z + Math.sin(a) * f.r * 0.7); f.g.rotation.y = -a + (f.w > 0 ? 0 : PI); for (const w of f.ws) w.p.rotation.z = w.s * (0.5 + 0.7 * Math.sin(t * 150 + i * 1.7)); });
    for (const s of STINK) s.tx.offset.y = t * 0.3 + s.ph;
    drawUI(t);
    const cam = sh.cam(t);
    studio.camera.up.copy(cam.up || upY); studio.camera.near = 0.02; studio.camera.far = 80; studio.camera.updateProjectionMatrix();
    studio.setCamera(cam.pos, cam.look, cam.fov, t, sh.phone ? 0.001 : 0.003);
    studio.camera.updateMatrixWorld();
    fill.position.copy(studio.camera.position).add(V(0, 0.12, 0)); fill.intensity = sh.phone ? 0 : 0.4;
    for (const s of STINK) s.m.lookAt(studio.camera.position);
    text(t, sh.phone ? (t > K.open + 0.3 ? 0.935 : 0.735) : sh.capY);
  }
  update(0);
  return { update };
}
