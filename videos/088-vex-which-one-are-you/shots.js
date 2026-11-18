// 088 — "Which one are you?" (Scribe lane, Vex UGC DUPE #2, SMOOTH render: no pixel pass; user, Nov 18: "the cal ai which one are
// you… one side goth mommy thriving, the other some super chopped, fat, ugly woman, flies around her, greasy hair, terrible face
// features, comically hideous… scribe vs no scribe").
// Reference (structure only; every line, character, screen and drawing here is ours): a 19.8 s two-at-a-table app meme,
// tiktok.com/@efewissie/video/7475020957443165448 (13.4M views, checked Nov 18 2026; music-led, no voice):
//   0–1.4 s     one wide shot of a cafeteria table: the app's user eats alone, a label over his head, a second label over the empty seat
//   1.4–2.5 s   the other one walks in and sits; 2.5–10.3 s both eat side by side under their labels (the user photographs his bowl)
//   10.3–14.3 s top-down: the phone in his hand over the food, a label "Tracked with <app>", the app's result on the screen
//   14.3–19.8 s back to the wide: the other one stares at the phone
// Ours, beat for beat: a library table at 2:47 AM (engine/povstory/stacks.js, toon + ink). LEFT = "no Scribe": a comically hideous
// gremlin of a student doing the problem set by hand (greasy strings of hair, flies, stink lines, a mountain of crumpled paper).
// RIGHT = "Scribe": Vex walks in, sits, snaps ONE picture (her point of view, the phone in her real hand over the worksheet), the
// Scribe app writes the page in her handwriting (a full-frame screen recording), and the gremlin stares at the phone, then
// faceplants. Per the 087 recipe: no music (voice + foley), creator captions + a red sticker, the mommy persona, "a homework cheater".
// Scribe claims (README): §Scanning (the phone camera → the scan screen with four corners → Keep page → a "Scanned pages" chip),
// §The writing desk (the page is written on screen as if a pen were doing it; Shuffle · Replay · Export PDF), chemistry with its
// figures (the Lewis structure of H₂O, an ICE table: engine/build/subjects.js).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { makeVroid, dressGoth } from '@engine/vroid.js';
import { loadHand, loadImg } from '@engine/build/scribe.js';
import { subjectSheet } from '@engine/build/subjects.js';
import { buildStacks } from '@engine/povstory/stacks.js';
import { addInk } from '@engine/povstory/look.js';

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
    body.rotation.x = 0.06 + 0.012 * Math.sin(t * 2.4) + plant * 1.0 + sc * 0.012 * Math.sin(t * 23);
    body.rotation.z = sc * 0.014 * Math.sin(t * 11.5);
    head.rotation.set((o.headPitch ?? 0.2) - plant * 0.25 + sc * 0.02 * Math.sin(t * 23 + 1), (o.headYaw ?? 0), 0.05 + sc * 0.02 * Math.sin(t * 11.5) + (o.twitch ?? 0) * 0.03 * Math.sin(t * 47));
    const [lx, ly] = o.look || [0, 0], bulge = o.bulge ?? 0;
    eyes.forEach((e, i) => { e.pg.rotation.set(-ly * 0.5, lx * 0.55, 0); const k = 1 + bulge * (i ? 0.5 : 0.22); e.g.scale.setScalar(k);
      const lid = i ? (o.lidR ?? 0.1) : (o.lidL ?? 0.42), tw = i ? (o.twitch ?? 0) * 0.5 * Math.max(0, Math.sin(t * 38)) : 0;
      e.lid.rotation.x = lerp(-1.25, 1.45, clamp(lid * (1 - bulge) + tw + (((t * 0.37 + i * 0.07) % 1) < 0.035 ? 1 : 0))); });
    const jaw = o.jaw ?? 0.5; cavity.scale.set(1.25, 0.25 + jaw * 0.95, 0.5); lips.scale.set(1.25, 0.25 + jaw * 0.95, 1); tongue.position.y = -0.008 - jaw * 0.028; snag.position.y = -0.012 - jaw * 0.03; teeth.forEach((tt, i) => (tt.position.y = 0.012 + jaw * 0.02 - i * 0.003));
    const dk = (t * 0.45) % 1; drool.scale.set(1, 1 + dk * 7, 1); drool.position.y = -0.03 - dk * 0.03 - jaw * 0.02; drool.material.opacity = 0.85 * (1 - dk * dk);
    sweat.forEach((d, i) => { const k = (t * 0.5 + i * 0.37) % 1, s = i === 1 ? 1 : -1; d.position.set(s * (0.2 + 0.02 * k), 0.12 - k * 0.3, 0.075 - k * 0.03); d.visible = (o.sweat ?? 1) > 0.5; });
    body.updateMatrixWorld(true);
    // right hand: scribbling along a line on her paper; left: flat on the paper (both flop forward in the faceplant)
    const lineK = (t * 0.55) % 1, wx = lerp(-0.24, -0.02, lineK) + sc * 0.014 * Math.sin(t * 41), wz = tz - 0.02 + sc * 0.012 * Math.sin(t * 29);
    const TR = V(lerp(wx, -0.34, plant), ty + lerp(0.066 + sc * 0.005 * Math.abs(Math.sin(t * 41)), 0.05, plant), lerp(wz, tz + 0.42, plant));
    const TL = V(lerp(0.23, 0.36, plant), ty + 0.045, lerp(tz + 0.02, tz + 0.4, plant));
    for (const [ar, T, sx] of [[armR, TR, -1], [armL, TL, 1]]) { sh.set(sx * 0.4, 1.05 - 0.55, 0.11).applyMatrix4(body.matrix); solve(ar, sh, T, V(sx * 0.9, -0.5, -0.3)); ar.hand.rotation.set(0.05, sx * -0.35, sx * -0.1); }
    armR.hand.rotation.set(0.0, 0.45, 0.1 + sc * 0.1 * Math.sin(t * 41));
    const snap = o.snap ?? -1; pB.visible = snap < 0;   // the pencil breaks: the lower half is replaced by flying pieces (the video's own)
    head.getWorldPosition(st.headW);
  }
  set(0, {});
  return { root, body, head, armR, armL, pencil, set, st };
}

export async function build(studio, story) {
  const { scene } = studio;
  const B = story.beats, W = (b, w, n = 1) => { const hits = B[b].w.filter((x) => x[0] === w); if (hits.length < n) throw new Error(`no '${w}'#${n} in ${b}`); return hits[n - 1][1]; };
  const END = story.duration;
  const T = {
    baby1: W('hook', 'baby'), noB: B.no.t0, without: W('no', 'without'), scribe1: W('no', 'scribe'), doing: W('no', 'doing'), hand: W('no', 'hand'),
    meB: B.me.t0, mommy1: W('me', 'mommy'), snapB: B.snap.t0, snap: W('snap', 'snap'), picture: W('snap', 'picture'),
    writeB: B.write.t0, solves: W('write', 'solves'), handwriting: W('write', 'handwriting'),
    endB: B.end.t0, aww: W('end', 'aww'), baby2: W('end', 'baby'), its: W('end', 'its'), cheater: W('end', 'cheater'), mommy2: W('end', 'mommy'), wont: W('end', 'wont'), tell: W('end', 'tell'),
  };
  T.w0 = Math.max(0.45, T.noB - 2.0); T.w1 = T.noB - 0.62; T.sat = T.w1 + 0.45;   // Vex walks in, turns, sits (before the cut to the gremlin)
  T.plant = T.tell + 0.42;                                                           // the faceplant
  const A = { shutter: T.snap + 0.12, keepTap: Math.min(T.picture + 0.42, T.writeB - 0.3), composer: T.writeB - 0.06, sendTap: T.writeB + 0.36 };
  A.scanIn = A.shutter + 0.3; A.desk = A.sendTap + 0.22; A.w0 = A.desk + 0.12; A.w1 = T.endB - 0.8;   // the page is done 0.8 s before the cut, the view pulls back to show all of it

  // ---------------------------------------------------------------- the library (086's stacks), every bank on, 2:47 AM
  const L = buildStacks(studio);
  scene.fog = null;
  for (const c of [...L.root.children]) { const p = c.position; if (c === L.books || c.isLight || p.lengthSq() === 0) continue; if (Math.abs(p.x) < 1.25 && p.z > -1.25 && p.z < 1.3 && p.y < 1.6) c.visible = false; }   // 086's own table, chairs, lamp, worksheet, books, can, backpack
  L.setBanks(L.D.banks.map(() => 1)); L.setLamp(0); L.setStair(0.6); L.setClock(2, 47);
  L.lights.hemi.color.set(0xfff1e2); L.lights.hemi.groundColor.set(0x8a7f8f);
  for (const l of L.lights.banks) l.color.set(0xffeedd);
  const TABLE_Y = 0.74, TZ0 = -0.325, TZ1 = 1.95, GX = -0.44, GZ = -0.66, VX = 0.47, SZ = -0.5;
  const set = new THREE.Group(); L.root.add(set);
  { const top = lam(0xe6ddca), leg = lam(0x4a4a52);
    mk(new RoundedBoxGeometry(2.7, 0.05, TZ1 - TZ0, 2, 0.012), top, set, 0, TABLE_Y - 0.025, (TZ0 + TZ1) / 2);
    mk(new THREE.BoxGeometry(2.6, 0.012, TZ1 - TZ0 - 0.06), lam(0x8a6a4a), set, 0, TABLE_Y - 0.056, (TZ0 + TZ1) / 2);
    for (const sx of [-1, 1]) for (const z of [TZ0 + 0.1, TZ1 - 0.1]) mk(new THREE.BoxGeometry(0.06, TABLE_Y - 0.06, 0.06), leg, set, sx * 1.25, (TABLE_Y - 0.06) / 2, z); }
  const MX = (z) => 0.2 + 0.26 * clamp((1.0 - z) / 1.2);   // how far left of the gremlin's centre line the lens still sees at table depth z

  // ---------------------------------------------------------------- handwriting + the worksheet (chemistry: a balanced equation, the Lewis structure of water, an ICE table)
  const G = await loadHand('/videos/049-scribe-promo/hand.json'), icon = await loadImg('/videos/049-scribe-promo/scribe-icon.png');
  const RED = '#9a1c25', NOTE = 'Due Fri 8:00 AM  ·  SHOW ALL WORK, HANDWRITTEN';
  const blank = subjectSheet(G, 'chemistry', { name: 'Vex', note: NOTE }), done = subjectSheet(G, 'chemistry', { name: 'Vex', note: NOTE });
  blank.draw(0, true);

  // ---------------------------------------------------------------- the gremlin + her side of the table
  const GR = makeGremlin(); GR.root.position.set(GX, 0, GZ); L.root.add(GR.root);
  const GTZ = 0.62;   // her paper, in her frame
  const mess = new THREE.Group(); L.root.add(mess);
  const scrawlT = ctex(700, 900, (g, w, h) => {   // her page: three days of crossed-out scrawl
    g.fillStyle = '#f3efe2'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d1d1d'; g.font = '700 30px Georgia, serif'; g.fillText('CHEM 1A · PROBLEM SET 4', 40, 60); g.fillStyle = '#b3261e'; g.font = '500 20px Inter, Arial'; g.fillText('SHOW ALL WORK, HANDWRITTEN', 40, 94);
    g.strokeStyle = '#3d3d42'; g.lineCap = 'round'; g.lineJoin = 'round';
    for (let r = 0; r < 14; r++) { const y = 150 + r * 52; let x = 44 + hash(r, 80) * 30; g.lineWidth = 2.6;
      while (x < w - 90 - hash(r, 81) * 200) { const ww = 26 + hash(x, r) * 70; g.beginPath(); g.moveTo(x, y); for (let k = 1; k <= 9; k++) g.lineTo(x + ww * k / 9, y + (hash(x + k, r + 3) - 0.5) * 30); g.stroke(); x += ww + 16; }
      if (hash(r, 82) < 0.55) { g.lineWidth = 3.4; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(40, y - 12 + k * 9); g.lineTo(w - 120 - hash(r, 83) * 160, y - 8 + k * 9 + (hash(r, 84 + k) - 0.5) * 14); g.stroke(); } } }
    g.fillStyle = 'rgba(120,80,30,.16)'; g.beginPath(); g.arc(560, 700, 70, 0, 7); g.fill(); g.fillStyle = '#f3efe2'; g.beginPath(); g.arc(560, 700, 58, 0, 7); g.fill();
    g.fillStyle = 'rgba(180,150,60,.25)'; g.beginPath(); g.ellipse(180, 760, 90, 60, 0.4, 0, 7); g.fill(); });
  const paperM = (map) => new THREE.MeshLambertMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.35 });
  const flat = (w, h, map, x, z, ry = 0, y = 0.003) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), paperM(map)); m.rotation.set(-PI / 2, 0, ry); m.position.set(x, TABLE_Y + y, z); m.receiveShadow = true; mess.add(m); return m; };
  flat(0.25, 0.32, scrawlT, GX - 0.14, GZ + GTZ + 0.03, 0.12, 0.006); flat(0.25, 0.32, scrawlT, GX - 0.36, GZ + GTZ + 0.2, -0.5, 0.004); flat(0.25, 0.32, scrawlT, GX + 0.16, GZ + GTZ + 0.34, 0.7, 0.002); flat(0.25, 0.32, scrawlT, GX - 0.02, GZ + GTZ + 0.62, -0.2, 0.0035); flat(0.25, 0.32, scrawlT, GX + 0.2, GZ + GTZ + 1.0, 0.35, 0.003);
  { const ball = lam(0xf1ede2, { flatShading: true });   // three days of crumpled paper
    const PX = GX + 0.2, PZ = 0.42;
    for (let i = 0; i < 40; i++) { const pile = i < 18, z = pile ? PZ + (hash(i, 91) - 0.5) * 0.3 : TZ0 + 0.3 + hash(i, 91) * 1.25, x = pile ? PX + (hash(i, 90) - 0.5) * 0.3 : GX - MX(z) + hash(i, 90) * (MX(z) + 0.4), r = 0.03 + hash(i, 92) * 0.018;
      if (!pile && Math.abs(x - (GX - 0.12)) < 0.24 && Math.abs(z - (GZ + GTZ + 0.03)) < 0.26) continue;
      const lvl = pile ? Math.floor(hash(i, 93) * 3.99) * (1 - Math.min(1, Math.hypot(x - PX, z - PZ) / 0.19)) : 0;
      const b = mk(new THREE.IcosahedronGeometry(r, 1), ball, mess, x, TABLE_Y + r * 0.85 + lvl * 0.05, z); b.rotation.set(hash(i, 94) * 6, hash(i, 95) * 6, 0); b.scale.set(1, 0.85 + hash(i, 96) * 0.3, 1); } }
  { const cols = [0x8a3fd0, 0x2f5ea8, 0xb83a3a, 0x3f8f5a, 0xd9a441]; let y = TABLE_Y;   // a leaning tower of textbooks
    cols.forEach((c, i) => { const h = 0.045 + hash(i, 100) * 0.03; const b = mk(new RoundedBoxGeometry(0.26, h, 0.33, 2, 0.006), lam(c), mess, GX - 0.6 + i * 0.012, y + h / 2, 0.12 + i * 0.01); b.rotation.y = 0.2 - i * 0.13; mk(new THREE.BoxGeometry(0.24, h * 0.7, 0.31), lam(0xf2ecd8), b, 0.014, 0, 0).userData.noInk = true; y += h; }); }
  { const canT = ctex(128, 128, (c, w, h) => { c.fillStyle = '#16161c'; c.fillRect(0, 0, w, h); c.fillStyle = '#b6ff3c'; c.font = '900 38px Inter, Arial'; c.save(); c.translate(w / 2, h / 2); c.rotate(-PI / 2); c.textAlign = 'center'; c.fillText('GRRR', 0, 14); c.restore(); });   // a made-up energy drink
    const canM = lam(0xffffff, { map: canT });
    for (const [x, z, lie, ry] of [[GX - 0.36, 0.5, 0, 0], [GX - 0.27, 0.6, 0, 1], [GX - 0.1, 0.78, 1, 0.4], [GX + 0.3, 1.02, 1, 2.2], [GX + 0.42, 0.2, 0, 2]]) { const c = mk(new THREE.CylinderGeometry(0.033, 0.033, 0.12, 16), canM, mess, x, TABLE_Y + (lie ? 0.033 : 0.06), z); c.rotation.set(0, ry, lie ? PI / 2 : 0); }
    const box = mk(new RoundedBoxGeometry(0.34, 0.035, 0.34, 2, 0.006), lam(0xc9a877), mess, GX - 0.02, TABLE_Y + 0.018, 1.2); box.rotation.y = 0.3;   // a pizza box, one cold slice
    const sl = mk(new THREE.CylinderGeometry(0.13, 0.13, 0.012, 3), lam(0xe0a03c), box, 0.02, 0.025, 0); sl.scale.set(1, 1, 0.7); for (let i = 0; i < 3; i++) mk(new THREE.CylinderGeometry(0.018, 0.018, 0.006, 10), lam(0xb03a2e), sl, -0.03 + i * 0.03, 0.009, (i - 1) * 0.03).userData.noInk = true;
    const mug = mk(new THREE.CylinderGeometry(0.04, 0.035, 0.09, 18), lam(0xe8e2d2), mess, GX + 0.44, TABLE_Y + 0.045, 0.02); mk(new THREE.TorusGeometry(0.026, 0.007, 8, 16), lam(0xe8e2d2), mug, 0.045, 0, 0); mk(new THREE.CylinderGeometry(0.035, 0.035, 0.004, 18), lam(0x4a2c18), mug, 0, 0.04, 0).userData.noInk = true; }
  // flies (8 round her head) + stink lines over it
  const flies = new THREE.Group(); L.root.add(flies);
  const FLY = Array.from({ length: 8 }, (_, i) => { const g = new THREE.Group(); flies.add(g); const b = mk(new THREE.SphereGeometry(0.013, 8, 6), basic(0x15130f), g); b.scale.set(1, 0.8, 1.5); b.castShadow = false;
    const wm = basic(0xdfe6ee, { transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false }); const ws = [-1, 1].map((s) => { const p = new THREE.Group(); g.add(p); const w = new THREE.Mesh(new THREE.CircleGeometry(0.016, 8), wm); w.scale.set(1.5, 0.7, 1); w.position.x = s * 0.02; w.rotation.x = -PI / 2; p.add(w); return { p, s }; });
    return { g, ws, r: 0.24 + hash(i, 110) * 0.2, h: -0.04 + hash(i, 111) * 0.36, w: (1.7 + hash(i, 112) * 1.6) * (i % 2 ? 1 : -1), ph: hash(i, 113) * 6.28 }; });
  const stinkT = ctex(64, 256, (g, w, h) => { g.strokeStyle = '#b8d24a'; g.lineWidth = 9; g.lineCap = 'round'; for (let rep = -1; rep <= 1; rep++) { g.beginPath(); for (let i = 0; i <= 40; i++) { const y = rep * h + h * i / 40, x = w / 2 + Math.sin(i / 40 * 2 * PI * 2) * 15; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } });
  const STINK = [[-0.3, 1.9, -0.06, 0], [0.0, 2.0, -0.1, 0.4], [0.3, 1.88, -0.06, 0.75]].map(([x, y, z, ph]) => { const tx = stinkT.clone(); tx.wrapT = THREE.RepeatWrapping; tx.needsUpdate = true; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.42), new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: 0.6, depthWrite: false })); m.position.set(GX + x, y, GZ + z); L.root.add(m); return { m, tx, ph, y }; });
  // the faceplant's paper burst + the broken pencil
  const SHEETS = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.26), new THREE.MeshLambertMaterial({ color: 0xf6f2e6, side: THREE.DoubleSide, emissive: 0x555555 })); m.visible = false; L.root.add(m);
    return { m, v: V((hash(i, 120) - 0.22) * 1.6, 1.3 + hash(i, 121) * 1.2, 0.3 + hash(i, 122) * 1.1), sp: V(hash(i, 123) * 9 - 4.5, hash(i, 124) * 9 - 4.5, hash(i, 125) * 9 - 4.5) }; });
  const BITS = [0, 1].map((i) => { const m = mk(new THREE.CylinderGeometry(0.0075, 0.0075, 0.05, 6), lam(0xf2c230), L.root); m.visible = false; return { m, v: V(i ? 0.5 : -0.35, 1.9 + i * 0.4, 0.5 + i * 0.3) }; });

  // ---------------------------------------------------------------- Vex (087's look + perk), her stool, her side of the table
  const body = await shadeBody('/videos/054-goth-tutor/vex-body2.png');
  const VEX = await makeVroid('/videos/054-goth-tutor/vex.vrm', { textures: { Body_00_SKIN: body }, bust: 1.22, thigh: 1.4, calf: 1.15, head: 1.08, eyes: 1.24 });
  dressGoth(VEX); scene.add(VEX.root); VEX.root.rotation.order = 'YXZ';
  const CUFFS = ['leftLowerArm', 'rightLowerArm'].flatMap((n) => VEX.H[n].children.filter((o) => !o.isBone && !o.isMesh));
  const BUST = VEX.springs.filter((sp) => sp.name === 'Bust').map((sp) => ({ n: sp.js[0].n, p0: sp.js[0].n.position.clone() }));
  const PERK = { lift: 0.26, up: 0.014, scale: [1.2, 1.13, 1.18] }, qPerk = new THREE.Quaternion().setFromEuler(new THREE.Euler(-PERK.lift, 0, 0));
  const perk = () => { for (const b of BUST) { b.n.quaternion.multiply(qPerk); b.n.position.copy(b.p0); b.n.position.y += PERK.up; b.n.scale.set(...PERK.scale); } VEX.root.updateMatrixWorld(true); };
  const fill = new THREE.PointLight(0xffdcc4, 1.0, 0, 1.6); scene.add(fill);
  VEX.update(0, {}); VEX.root.updateMatrixWorld(true);
  const SH0 = VEX.bpos('rightUpperArm').y, HIP0 = VEX.bpos('hips').y;
  const SIT = TABLE_Y + 0.265 - SH0;   // her root when seated: the table top just under her chest (087's tall desk)
  const SITAIM = { leftUpperLeg: [0.1, -0.1, 1], leftLowerLeg: [0.03, -1, -0.03], rightUpperLeg: [-0.1, -0.1, 1], rightLowerLeg: [-0.03, -1, -0.03] };
  const STAND = { leftUpperLeg: [0.07, -1, 0.1], leftLowerLeg: [0.04, -1, -0.04], rightUpperLeg: [-0.02, -1, 0], rightLowerLeg: [-0.02, -1, 0] };
  const mixDir = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  { const st = lam(0x3f5a8a), y = HIP0 + SIT - 0.1; for (const [x, z] of [[VX, SZ - 0.03]]) { mk(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 20), st, set, x, y, z); mk(new THREE.CylinderGeometry(0.02, 0.03, y, 8), lam(0x4a4a52), set, x, y / 2, z); } }
  // her worksheet (printed; her name on it), an iced coffee, a pen
  const PW = 0.2, PH = PW * blank.h / blank.w, PC = V(VX - 0.01, TABLE_Y + 0.003, SZ + 0.24 + PH / 2);
  { const p = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), paperM(blank.tex)); p.material.emissiveIntensity = 0.2; p.rotation.set(-PI / 2, 0, PI); p.position.copy(PC); p.receiveShadow = true; set.add(p);   // top edge away from her (+z)
    const cup = mk(new THREE.CylinderGeometry(0.04, 0.032, 0.13, 20), lam(0xd9c2a4), set, VX + 0.4, TABLE_Y + 0.065, SZ + 0.52); mk(new THREE.CylinderGeometry(0.042, 0.042, 0.012, 20), lam(0x1a161d), cup, 0, 0.07, 0); const s = mk(new THREE.CylinderGeometry(0.004, 0.004, 0.12, 6), lam(0x9a4fe0), cup, 0.012, 0.12, 0); s.rotation.z = -0.15;
    const pn = mk(new THREE.CylinderGeometry(0.0045, 0.0045, 0.14, 8), lam(0x8a4fe0), set, VX + 0.2, TABLE_Y + 0.006, SZ + 0.36); pn.rotation.set(PI / 2, 0, 0.5); }
  // the phone (origin = its centre, +y = up the screen, +z = out of the screen); the screen is the app canvas
  const ui = document.getElementById('ui');
  const app = document.createElement('canvas'); app.width = 1080; app.height = 1920; Object.assign(app.style, { position: 'absolute', left: '0', top: '0', width: '1080px', height: '1920px', display: 'none' }); ui.insertBefore(app, ui.firstChild);
  const ag = app.getContext('2d'), appT = new THREE.CanvasTexture(app); appT.colorSpace = THREE.SRGBColorSpace; appT.anisotropy = 16;
  const PHW = 0.074, PHH = 0.156, PHT = 0.009;
  const phone = new THREE.Group(); scene.add(phone);
  mk(new RoundedBoxGeometry(PHW, PHH, PHT, 3, 0.004), lam(0x2a1a34), phone);
  { const s = new THREE.Mesh(new THREE.PlaneGeometry(PHW - 0.006, PHH - 0.008), new THREE.MeshBasicMaterial({ map: appT, toneMapped: false })); s.position.z = PHT / 2 + 0.0005; phone.add(s); }
  addInk(L.root, { width: 0.0026 }); addInk(phone, { width: 0.003 });

  // ---------------------------------------------------------------- 066's hold kit (two-bone reach + palm twist, iterated on the measured grip)
  const SEG = {}; for (const sd of ['left', 'right']) { const u = VEX.bpos(sd + 'UpperArm'), l = VEX.bpos(sd + 'LowerArm'), h = VEX.bpos(sd + 'Hand'); SEG[sd] = [u.distanceTo(l), l.distanceTo(h)]; }
  const qRoot = new THREE.Quaternion(), upY = V(0, 1, 0);
  const toHer = (w) => w.clone().applyQuaternion(qRoot.clone().invert()).toArray();
  const fromHer = (x, y, z) => V(x, y, z).applyQuaternion(qRoot);
  function reach(sd, Wt, pole) {
    const S = VEX.bpos(sd + 'UpperArm'), [a, b] = SEG[sd], d = Wt.clone().sub(S), Ln = clamp(d.length(), Math.abs(a - b) + 1e-3, a + b - 1e-3), nn = d.normalize();
    const ca = (a * a + Ln * Ln - b * b) / (2 * a * Ln), sa = Math.sqrt(Math.max(0, 1 - ca * ca)), p = pole.clone().addScaledVector(nn, -pole.dot(nn)).normalize();
    const E = S.clone().addScaledVector(nn, a * ca).addScaledVector(p, a * sa), Wc = S.clone().addScaledVector(nn, Ln);
    return [toHer(E.clone().sub(S)), toHer(Wc.sub(E))];
  }
  const handFrame = (sd) => {
    const b = (n) => VEX.bpos(sd + n), H = b('Hand'), M = b('MiddleProximal'), I = b('IndexProximal'), Lp = b('LittleProximal');
    const Ax = M.clone().sub(H).normalize(), K = I.clone().sub(Lp).normalize(), N = (sd === 'right' ? K.clone().cross(Ax) : Ax.clone().cross(K)).normalize();
    return { H, A: Ax, N, K, palm: H.clone().lerp(M, 0.55).addScaledVector(N, 0.012) };
  };
  const twistTo = (Ax, N, Nd) => { const nd = Nd.clone().addScaledVector(Ax, -Nd.dot(Ax)).normalize(), nc = N.clone().addScaledVector(Ax, -N.dot(Ax)).normalize(); return Math.atan2(Ax.dot(nc.clone().cross(nd)), nc.dot(nd)); };
  function holdPose(t, P, sd, { target, axis, palmN, pole, shape, iters = 5 }) {
    const S = sd === 'right' ? 'R' : 'L', key = sd + 'Hand';
    const Wt = target.clone().addScaledVector(axis, -0.085).addScaledVector(palmN, -0.02); let twH = 0, twF = 0, hf = null;
    const aimH = toHer(axis);
    for (let it = 0; it < iters; it++) {
      const arm = reach(sd, Wt, pole);
      Object.assign(P, { ['arm' + S]: arm, aim: { ...(P.aim || {}), [key]: aimH, ['twist.' + key]: twH, ['twist.' + sd + 'LowerArm']: twF }, hands: { ...(P.hands || {}), [S]: shape } });
      VEX.update(t, P); VEX.root.updateMatrixWorld(true);
      hf = handFrame(sd); const th = twistTo(hf.A, hf.N, palmN); twF += 0.55 * th; twH += 0.45 * th;
      Wt.add(target.clone().sub(hf.palm));
    }
    return handFrame(sd);
  }
  const FLAT = [0.15, 0.1, 0.12, 0.14, 0.18], GRIP = [0.34, 0.1, 0.08, 0.1, 0.14], UNDER = [0.04, 0.07, 0.05, 0.06, 0.09];
  const nrm = (...vs) => vs.reduce((a, [k, v]) => a.addScaledVector(v, k), V()).normalize();
  /** the phone in a hand. m = {sd, C (phone centre, world), N (screen normal), Y (up the screen), off [x, y] (where the palm sits on its back), pole (her frame)} */
  function holdPhone(t, P, m) {
    const N = m.N.clone().normalize(), Y = m.Y.clone().addScaledVector(N, -m.Y.dot(N)).normalize(), X = Y.clone().cross(N);
    const palmT = m.C.clone().addScaledVector(N, -(PHT / 2 + 0.003)).addScaledVector(X, m.off[0]).addScaledVector(Y, m.off[1]);
    const hf = holdPose(t, P, m.sd, { target: palmT, axis: (m.A || Y).clone().normalize(), palmN: N, pole: fromHer(...m.pole), shape: m.shape || GRIP, iters: 5 });
    return { hf, m };
  }
  function placePhone({ hf, m }) {   // from the hand's own bones, so it never leaves the palm
    const N = hf.N, Y = m.Y.clone().addScaledVector(N, -m.Y.dot(N)).normalize(), X = Y.clone().cross(N);
    phone.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, N));
    phone.position.copy(hf.palm).addScaledVector(N, PHT / 2 + 0.003).addScaledVector(X, -m.off[0]).addScaledVector(Y, -m.off[1]);
  }
  const rest = (t, P, sd) => holdPose(t, P, sd, { target: V(P.x + (sd === 'left' ? 0.21 : -0.21), TABLE_Y + 0.016, P.z + 0.43), axis: nrm([0.97, fromHer(0, 0, 1)], [sd === 'left' ? -0.24 : 0.24, fromHer(1, 0, 0)]), palmN: V(0, -1, 0), pole: fromHer(sd === 'left' ? 0.5 : -0.5, -1, -0.4), shape: FLAT, iters: 4 });
  const mixM = (a, b, k) => ({ sd: a.sd, C: a.C.clone().lerp(b.C, k), N: a.N.clone().lerp(b.N, k).normalize(), Y: a.Y.clone().lerp(b.Y, k).normalize(), A: (a.A || a.Y).clone().lerp(b.A || b.Y, k).normalize(), off: [lerp(a.off[0], b.off[0], k), lerp(a.off[1], b.off[1], k)], pole: a.pole.map((v, i) => lerp(v, b.pole[i], k)), shape: (a.shape || GRIP).map((v, i) => lerp(v, (b.shape || GRIP)[i], k)) });
  // phone poses (built per frame from her pose P: shoulder height shY = SH0 + P.y)
  const PHC = V(PC.x + 0.012, TABLE_Y + 0.125, PC.z + 0.012);   // over the worksheet, for the photo
  const M_ = {
    carry: (P) => ({ sd: 'left', C: V(P.x, SH0 + P.y - 0.13, P.z).add(fromHer(0.15, 0, 0.3)), N: fromHer(-0.12, 0.42, -0.9), Y: fromHer(0, 0.9, 0.42), off: [0, -0.035], pole: [0.7, -1, -0.1] }),
    photo: () => ({ sd: 'left', C: PHC.clone(), N: V(0, 0.985, -0.17), Y: V(0, 0.17, 0.985), A: nrm([0.8, V(0, 0, 1)], [-0.6, V(1, 0, 0)]), off: [-0.03, -0.042], pole: [0.9, -0.5, -0.4], shape: UNDER }),
    show: (P) => ({ sd: 'right', C: V(0.1, SH0 + P.y + 0.05, P.z + 0.33), N: V(-0.3, 0.06, 0.95).normalize(), Y: V(0.05, 1, -0.05).normalize(), off: [0, -0.04], pole: [-0.6, -1, 0.05] }),
  };

  // ---------------------------------------------------------------- the Scribe app (1080 × 1920): the phone's screen in the 3-D shots, a full-frame "screen recording" for the writing
  const CREAM = '#f3f1eb', INKT = '#1d1d1d';
  const nib = (() => { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.translate(12, 84); g.rotate(-0.8); g.fillStyle = '#1a1b20'; g.fillRect(0, -10, 80, 20); g.fillStyle = '#e0b04a'; g.beginPath(); g.moveTo(0, -10); g.lineTo(-20, 0); g.lineTo(0, 10); g.fill(); return c; })();
  const rr = (g, x, y, w, h, r, fillS, strokeS, lw = 2) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fillS) { g.fillStyle = fillS; g.fill(); } if (strokeS) { g.strokeStyle = strokeS; g.lineWidth = lw; g.stroke(); } };
  const txt = (g, s, x, y, font, color = INKT, align = 'left') => { g.font = font; g.fillStyle = color; g.textAlign = align; g.fillText(s, x, y); g.textAlign = 'left'; };
  const finger = (g, x, y, k) => { if (k <= 0 || k >= 1) return; const r = 34 + 30 * k; g.fillStyle = `rgba(60,60,70,${0.34 * (1 - k)})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = `rgba(255,255,255,${0.9 * (1 - k)})`; g.lineWidth = 5; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); };
  const status = (g, dark) => { const c = dark ? '#ffffff' : INKT; txt(g, '2:47', 64, 74, '600 36px Inter, Arial', c); g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.roundRect(946, 46, 62, 30, 8); g.stroke(); g.fillStyle = c; g.fillRect(952, 52, 38, 18); g.fillRect(1011, 55, 5, 12); for (let i = 0; i < 4; i++) g.fillRect(858 + i * 14, 72 - 8 - i * 6, 9, 8 + i * 6); };
  const topBar = (g) => { g.fillStyle = CREAM; g.fillRect(0, 0, 1080, 226); status(g, false); g.drawImage(icon, 44, 112, 78, 78); txt(g, 'Scribe', 140, 172, '56px Georgia, serif'); g.fillStyle = RED; g.beginPath(); g.arc(984, 152, 40, 0, 7); g.fill(); txt(g, 'V', 984, 168, '600 44px Inter, Arial', '#fff', 'center'); g.fillStyle = 'rgba(0,0,0,.09)'; g.fillRect(0, 224, 1080, 3); };
  const PHO = { cx: 548, cy: 940, w: 900, a: -0.04 }; PHO.h = PHO.w * blank.h / blank.w;
  const photoPt = (u, v) => { const x = (u - 0.5) * PHO.w, y = (v - 0.5) * PHO.h, c = Math.cos(PHO.a), s = Math.sin(PHO.a); return [PHO.cx + x * c - y * s, PHO.cy + x * s + y * c]; };
  const drawPhoto = (g) => { g.fillStyle = '#cfc6b2'; g.fillRect(0, 0, 1080, 1920); g.save(); g.translate(PHO.cx, PHO.cy); g.rotate(PHO.a); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-PHO.w / 2 + 12, -PHO.h / 2 + 16, PHO.w, PHO.h); g.drawImage(blank.canvas, -PHO.w / 2, -PHO.h / 2, PHO.w, PHO.h); g.restore(); };
  const thumb = (() => { const c = document.createElement('canvas'); c.width = 300; c.height = 380; c.getContext('2d').drawImage(blank.canvas, 0, 0, blank.w, blank.w * 380 / 300, 0, 0, 300, 380); return c; })();
  const KP = 1000 / done.w, PG_Y = 252, PG_H = Math.round(done.h * KP), ROW_Y = PG_Y + PG_H + 18;
  const sendBtn = (g, x, y, r, state) => { g.fillStyle = state === 2 ? '#5a0e14' : state ? RED : '#d8b4b6'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y + r * 0.48); g.lineTo(x, y - r * 0.44); g.moveTo(x - r * 0.44, y); g.lineTo(x, y - r * 0.44); g.lineTo(x + r * 0.44, y); g.stroke(); };
  function composer(g, t, chip) {
    g.fillStyle = CREAM; g.fillRect(0, 0, 1080, 1920); topBar(g);
    txt(g, 'What are we', 540, 700, '76px Georgia, serif', INKT, 'center'); txt(g, 'solving today?', 540, 792, '76px Georgia, serif', INKT, 'center');
    rr(g, 50, 900, 980, 560, 40, '#fff', 'rgba(0,0,0,.14)', 3);
    if (chip) { const k = boing(u01(t, A.composer - 0.2, A.composer + 0.08)); g.save(); g.translate(96 + 220, 940 + 110); g.scale(k, k); rr(g, -220, -110, 440, 220, 26, '#e8e2d6'); g.drawImage(thumb, -200, -92, 142, 180); txt(g, 'Scanned', -36, -16, '600 36px Inter, Arial'); txt(g, 'pages', -36, 30, '600 36px Inter, Arial'); txt(g, '1 page', -36, 74, '500 30px Inter, Arial', '#6a6a6a'); g.restore(); }
    txt(g, 'Ask Scribe…', 96, 1250, '500 44px Inter, Arial', '#a6a096'); txt(g, '+', 92, 1410, '600 54px Inter, Arial', '#6a6a6a');
    sendBtn(g, 946, 1384, 50, chip ? (t > A.sendTap ? 2 : 1) : 0); if (chip) finger(g, 946, 1384, u01(t, A.sendTap, A.sendTap + 0.3));
  }
  function deskView(g, p, zoom) {
    const tip = done.draw(p), isDone = p >= done.total - 0.01;
    g.fillStyle = CREAM; g.fillRect(0, 0, 1080, 1920);
    g.save(); if (zoom) { g.translate(540, zoom.sy ?? 960); g.scale(zoom.z, zoom.z); g.translate(-zoom.fx, -zoom.fy); }
    rr(g, 34, PG_Y - 6, 1012, PG_H + 12, 6, '#fff'); g.drawImage(done.canvas, 40, PG_Y, 1000, PG_H); g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 2; g.strokeRect(40, PG_Y, 1000, PG_H);
    if (p > 0.01 && !isDone) g.drawImage(nib, 40 + tip[0] * KP - 9, PG_Y + tip[1] * KP - 87, 96, 96);
    txt(g, '1 page', 56, ROW_Y + 46, '500 36px Inter, Arial', '#6a6a6a');
    if (!isDone) { txt(g, 'Pause', 300, ROW_Y + 46, '600 38px Inter, Arial', '#3a3a3a'); rr(g, 470, ROW_Y, 250, 66, 33, RED); txt(g, 'Finish now', 595, ROW_Y + 46, '600 38px Inter, Arial', '#fff', 'center'); txt(g, 'Export PDF', 780, ROW_Y + 46, '600 38px Inter, Arial', '#cfc9bd'); }
    else { txt(g, 'Shuffle', 300, ROW_Y + 46, '600 38px Inter, Arial', '#3a3a3a'); txt(g, 'Replay', 500, ROW_Y + 46, '600 38px Inter, Arial', '#3a3a3a'); txt(g, 'Export PDF', 700, ROW_Y + 46, '600 38px Inter, Arial', RED); }
    rr(g, 30, 1690, 1020, 170, 44, '#ffffff', 'rgba(0,0,0,.16)', 3); txt(g, 'Ask Scribe…', 76, 1790, '500 44px Inter, Arial', '#a6a096'); sendBtn(g, 964, 1776, 44, 0);
    topBar(g); g.restore();
    return tip;
  }
  let appKey = '';
  /** the app at time t. mode: 'idle' (before the photo), 'cam' (viewfinder → scan screen), 'write' (composer → the desk writing), 'done' */
  function drawApp(t, mode) {
    const g = ag; g.setTransform(1, 0, 0, 1, 0, 0); g.textBaseline = 'alphabetic';
    if (mode === 'idle') { if (appKey !== 'idle') { composer(g, 0, false); appKey = 'idle'; appT.needsUpdate = true; } return; }
    if (mode === 'done') { if (appKey !== 'done') { deskView(g, done.total + 1, null); appKey = 'done'; appT.needsUpdate = true; } return; }
    appKey = ''; appT.needsUpdate = true;
    if (mode === 'cam') {
      drawPhoto(g);
      if (t < A.scanIn) { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, 1080, 150); g.fillRect(0, 1640, 1080, 280); const pr = t > A.shutter - 0.06 && t < A.shutter + 0.1 ? 0.86 : 1; g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(540, 1780, 76, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(540, 1780, 62 * pr, 0, 7); g.fill(); txt(g, 'PHOTO', 540, 1672, '600 30px Inter, Arial', '#ffd43b', 'center');
        finger(g, 540, 1780, u01(t, A.shutter - 0.1, A.shutter + 0.2));
        const fl = 1 - u01(t, A.shutter, A.shutter + 0.22); if (t >= A.shutter && fl > 0) { g.fillStyle = `rgba(255,255,255,${fl})`; g.fillRect(0, 0, 1080, 1920); } }
      else { const k = ease(u01(t, A.scanIn, A.scanIn + 0.3)), m = lerp(0.12, 0, k); const C = [[-m, -m], [1 + m, -m], [1 + m, 1 + m], [-m, 1 + m]].map(([u, v]) => photoPt(u, v));
        g.save(); g.fillStyle = 'rgba(20,12,18,.55)'; g.beginPath(); g.rect(0, 0, 1080, 1920); g.moveTo(C[0][0], C[0][1]); for (const i of [3, 2, 1]) g.lineTo(C[i][0], C[i][1]); g.closePath(); g.fill('evenodd'); g.restore();
        g.strokeStyle = RED; g.lineJoin = 'round'; g.lineWidth = 6; g.beginPath(); C.forEach((c, i) => (i ? g.lineTo(c[0], c[1]) : g.moveTo(c[0], c[1]))); g.closePath(); g.stroke();
        for (const c of C) { g.fillStyle = '#fff'; g.beginPath(); g.arc(c[0], c[1], 26, 0, 7); g.fill(); g.fillStyle = RED; g.beginPath(); g.arc(c[0], c[1], 17, 0, 7); g.fill(); }
        g.fillStyle = CREAM; g.fillRect(0, 0, 1080, 170); status(g, false); txt(g, 'Scan', 540, 142, '56px Georgia, serif', INKT, 'center');
        g.fillStyle = CREAM; g.fillRect(0, 1690, 1080, 230); rr(g, 60, 1740, 300, 110, 55, null, '#3a3a3a', 3); txt(g, 'Rotate', 210, 1810, '600 42px Inter, Arial', '#3a3a3a', 'center'); rr(g, 420, 1740, 600, 110, 55, t > A.keepTap ? '#5a0e14' : RED); txt(g, 'Keep page', 720, 1810, '600 42px Inter, Arial', '#fff', 'center');
        finger(g, 720, 1795, u01(t, A.keepTap, A.keepTap + 0.3)); }
      return;
    }
    if (t < A.desk) { composer(g, t, true); return; }
    // the desk: the page is written stroke by stroke; the view eases in and follows the pen down the page
    const u = u01(t, A.w0, A.w1), p = done.total * u, zk = ease(u01(t, A.w0 + 0.25, A.w0 + 1.0)) * (1 - ease(u01(t, A.w1 + 0.02, A.w1 + 0.42)));
    const tipY = PG_Y + lerp(330, 1180, ease(u)) * KP;
    deskView(g, p, { z: lerp(1, 1.2, zk), fx: 540, fy: lerp(960, tipY, zk), sy: lerp(960, 900, zk) });   // 1.2 keeps every line whole across the page's width (1.5 cut the right-hand working)
  }

  // ---------------------------------------------------------------- text layer: head labels (the meme's), creator captions (white box), a red sticker
  const stl = document.createElement('style'); stl.textContent = `
    .cap { position: absolute; left: 50%; transform: translate(-50%, -50%); max-width: 900px; padding: 14px 28px 16px; border-radius: 18px; background: #fff; color: #111; font: 600 50px/1.18 Inter, 'Helvetica Neue', Arial, sans-serif; text-align: center; white-space: nowrap; box-shadow: 0 6px 22px rgba(0,0,0,.28); }
    .stk { position: absolute; left: 50%; padding: 16px 30px 18px; border-radius: 16px; background: #e5403a; color: #fff; font: 600 58px/1.16 Inter, 'Helvetica Neue', Arial, sans-serif; text-align: center; white-space: nowrap; box-shadow: 0 8px 26px rgba(0,0,0,.32); }
    .lab { position: absolute; transform: translate(-50%, -50%); color: #fff; font: 700 54px/1 Inter, 'Helvetica Neue', Arial, sans-serif; white-space: nowrap; -webkit-text-stroke: 9px #000; paint-order: stroke fill; text-shadow: 0 4px 10px rgba(0,0,0,.45); }`;
  document.head.appendChild(stl);
  const mkEl = (cls, html) => { const el = document.createElement('div'); el.className = cls; el.innerHTML = html; el.style.display = 'none'; ui.appendChild(el); return el; };
  const cap = mkEl('cap', ''), labG = mkEl('lab', 'no Scribe'), labV = mkEl('lab', 'Scribe'), labW = mkEl('lab', 'written with Scribe');
  const CH = { hook: null,
    no: [['This is you', 3], ['without Scribe.', 2], ['Doing it all', 3], ['by hand.', 2]],
    me: [['And this is mommy.', 4]], snap: [['I snap one picture,', 4]],
    write: [['and Scribe solves it,', 4], ['in my own handwriting.', 4]],
    end: [['Aww, baby.', 2], ["It's a homework cheater.", 4], ["Mommy won't tell.", 3]] };
  const CAPS = [];
  for (const id of story.order) { const ch = CH[id], ws = B[id].w; if (!ch) continue; let i = 0; for (const [text, n] of ch) { if (text) CAPS.push({ text, t0: ws[i][1], t1: ws[i + n - 1][2] }); i += n; } if (i !== ws.length) throw new Error(`captions: beat ${id} has ${ws.length} words, chunks cover ${i}`); }
  CAPS.forEach((c, i) => { const nx = CAPS[i + 1]; c.end = c.t1; c.t1 = nx && nx.t0 - c.t1 < 0.45 ? nx.t0 : c.t1 + 0.25; });
  const stickers = [
    { lines: ['which one are you?'], t0: 0.06, t1: T.noB - 0.1, y: 0.63 },
    { lines: ['which one are you?'], t0: T.plant + 0.55, t1: 1e9, y: 0.63 },
  ].map((s) => { const el = mkEl('stk', s.lines.join('<br>')); el.style.top = `${s.y * 1920}px`; return { ...s, el }; });
  let capKey = '';
  const scr = V();
  const label = (el, w, on) => { if (!on) { el.style.display = 'none'; return; } scr.copy(w).project(studio.camera); const ok = scr.z < 1 && Math.abs(scr.x) < 0.92 && scr.y < 0.93 && scr.y > -0.9; el.style.display = ok ? 'block' : 'none'; if (ok) { el.style.left = `${((scr.x + 1) / 2 * 1080).toFixed(1)}px`; el.style.top = `${((1 - scr.y) / 2 * 1920).toFixed(1)}px`; } };
  function text(t, sh) {
    const c = CAPS.find((q) => t >= q.t0 && t < q.t1), y = sh.capY ?? 0.74, key = c ? c.text + y : '';
    if (key !== capKey) { capKey = key; cap.style.display = c ? 'block' : 'none'; if (c) { cap.textContent = c.text; cap.style.top = `${y * 1920}px`; } }
    for (const s of stickers) { const on = t >= s.t0 && t < s.t1; s.el.style.display = on ? 'block' : 'none'; if (on) { const k = boing(u01(t, s.t0, s.t0 + 0.22)); s.el.style.transform = `translate(-50%, -50%) rotate(-2deg) scale(${k.toFixed(3)})`; } }
    const top = sh.pov; labW.style.display = top ? 'block' : 'none'; if (top) { labW.style.left = '540px'; labW.style.top = `${(sh.labY ?? 0.15) * 1920}px`; }
  }

  // ---------------------------------------------------------------- shots
  const lips = (t) => { const w = story.words.find((x) => t >= x.t0 && t < x.t1 - 0.03); if (!w) return { mouth: 0 }; const v = (w.w.toLowerCase().match(/[aeiouy]/g) || ['a']).map((c) => (c === 'y' ? 'i' : c)), u = clamp((t - w.t0) / Math.max(0.08, w.t1 - w.t0 - 0.03)) * v.length, i = Math.min(v.length - 1, Math.floor(u)); return { mouth: 0.22 + 0.55 * Math.sin(Math.PI * (u - i)), vowel: v[i] }; };
  const lids = (t, base = 0.03) => ((((t + 0.4) % 3.6) < 0.12) ? 1 : base);
  const CONF = (t, x = {}) => ({ relaxed: 0.1, angry: 0.12, blink: lids(t), ...x });
  const eyesW = () => VEX.bpos('leftEye').add(VEX.bpos('rightEye')).multiplyScalar(0.5);
  function faceFrame(c) { const E = eyesW(), C = V(...c.pos), a = Math.atan2(E.y - C.y, Math.hypot(E.x - C.x, E.z - C.z)), th = a - Math.atan((1 - 2 * c.frac) * Math.tan(c.fov * PI / 360)); return { ...c, look: [c.at[0], C.y + Math.tan(th) * Math.hypot(c.at[0] - C.x, c.at[1] - C.z), c.at[1]] }; }
  const SEAT = { x: VX, z: SZ, y: SIT, rotY: 0 };
  const wide = (t, t0, t1, k0 = 0, k1 = 1) => { const k = lerp(k0, k1, ease(u01(t, t0, t1))); return { pos: [0.02, 1.62 - 0.04 * k, 2.42 - 0.24 * k], look: [0.0, 0.8, -0.5], fov: 50 }; };
  const gHead = () => GR.st.headW;
  /** Vex's pose for a shot: v = {k sit 0..1, x, walk, mode(s) for the phone, extra pose keys} → poses her, her hands and the phone */
  function poseVex(t, v) {
    const k = v.sit ?? 1, P = { x: v.x ?? VX, z: SZ, y: SIT * k, rotY: lerp(-PI / 2, 0, k), ...lips(t), sway: 0.05, ...(v.pose || {}) };
    if (v.walk && k <= 0) P.walk = v.walk; else P.aim = Object.fromEntries(Object.keys(SITAIM).map((n) => [n, mixDir(STAND[n], SITAIM[n], k)]));
    qRoot.setFromAxisAngle(upY, P.rotY);
    VEX.update(t, P); VEX.root.updateMatrixWorld(true);
    const m = typeof v.phone === 'function' ? v.phone(P) : M_[v.phone](P);
    const other = m.sd === 'left' ? 'right' : 'left';
    if (k >= 1 && !v.free) rest(t, P, other);
    const held = holdPhone(t, P, m);
    if (v.armR && m.sd === 'left') { P.armR = v.armR; if (P.aim) { delete P.aim.rightHand; delete P.aim['twist.rightHand']; delete P.aim['twist.rightLowerArm']; } if (v.handR) P.hands = { ...(P.hands || {}), R: v.handR }; VEX.update(t, P); VEX.root.updateMatrixWorld(true); held.hf = handFrame(m.sd); }
    perk(); placePhone(held);
    return P;
  }
  const PEACE = [[-0.42, -0.62, 0.5], [0.22, 0.92, 0.28]];
  const SH = [
    { id: 'wide1', t0: 0, app: null, g: (t) => ({ scribble: 1, look: t > T.w0 + 0.3 && t < T.w0 + 0.9 ? [0.8, 0.1] : [0.05, -0.75], jaw: 0.5 + 0.2 * Math.sin(t * 2.6) }),
      vex: (t) => { const u = u01(t, T.w0, T.w1), x = lerp(1.75, VX, 1 - (1 - u) * (1 - u)), k = ease(u01(t, T.w1 - 0.05, T.sat)); return { x, sit: k, walk: { dist: 1.75 - x, speed: 1.2 }, phone: 'carry', scr: 'idle', pose: { turn: 0.75 * (1 - k), nod: 0.0, tilt: 0.04, look: [0, 0.1], face: CONF(t) }, free: true }; },
      cam: (t) => wide(t, 0, T.noB, 0, 0.5) },
    { id: 'gremCU', t0: T.noB - 0.08, capY: 0.8, hideVex: true, g: (t) => { const k = ease(u01(t, T.noB + 0.1, T.without)); return { scribble: 1 - k, look: [lerp(0.05, 0.2, k), lerp(-0.75, 0.25, k)], headPitch: lerp(0.2, -0.02, k), jaw: 0.75, twitch: k, lidL: 0.5, lidR: 0.05 }; },
      cam: (t) => { const h = gHead(), k = u01(t, T.noB, T.doing); return { pos: [GX + 0.3, 1.3, 0.9 - 0.12 * k], look: [GX + 0.02, h.y - 0.02, h.z], fov: 38 }; } },
    { id: 'gremPaper', t0: T.doing - 0.1, capY: 0.84, hideVex: true, g: (t) => ({ scribble: 1.4, look: [0, -0.9], headPitch: 0.34, jaw: 0.35 + 0.2 * Math.sin(t * 9), lidL: 0.3, lidR: 0 }),
      cam: (t) => { const k = u01(t, T.doing, T.meB); return { pos: [GX - 0.2 + 0.04 * k, 1.3, GZ + GTZ + 0.8], look: [GX - 0.12, 0.97, GZ + 0.3], fov: 52 }; } },
    { id: 'vexMS', t0: T.meB - 0.08, hideG: true, capY: 0.845, g: () => ({ scribble: 1 }),
      vex: (t) => { const pk = ease(u01(t, T.mommy1 - 0.25, T.mommy1 + 0.05)) * (1 - ease(u01(t, T.snapB - 0.45, T.snapB - 0.15))), dn = ease(u01(t, T.snapB - 0.4, T.snapB - 0.02));
        return { phone: (P) => mixM(M_.carry(P), M_.photo(P), dn), scr: 'idle', pose: { lean: 0.05, tilt: 0.1 * pk - 0.04, nod: -0.1 + 0.35 * dn, turn: 0.05, look: [0, 0.1 - 0.5 * dn], face: CONF(t, { relaxed: 0.08 + 0.06 * pk }) }, peace: pk }; },
      cam: (t) => ({ pos: [VX + 0.1, 1.2, 0.72 - 0.06 * u01(t, T.meB, T.snapB)], at: [VX, SZ + 0.03], frac: 0.345, fov: 42 }) },
    { id: 'pov', t0: T.snapB - 0.05, pov: true, capY: 0.885, labY: 0.115, hideG: true, g: () => ({ scribble: 1 }),
      vex: () => ({ phone: 'photo', scr: 'cam', pose: { lean: 0.06, nod: 0.3 } }),
      cam: (t) => { const k = u01(t, T.snapB, T.writeB); return { pos: [PHC.x + 0.004 * Math.sin(t * 0.9), PHC.y + 0.31 - 0.03 * k, PHC.z + 0.004 + 0.003 * Math.sin(t * 0.7 + 1)], look: [PHC.x, PHC.y, PHC.z + 0.004], fov: 48, up: V(0, 0, 1) }; } },
    { id: 'app', t0: T.writeB - 0.05, app: 'write', capY: 0.9 },
    { id: 'wide2', t0: T.endB - 0.08, g: (t) => { const k = ease(u01(t, T.endB + 0.05, T.endB + 0.5)); return { scribble: 1 - k, look: [0.95 * k, 0.1 * k - 0.75 * (1 - k)], headYaw: 0.55 * k, headPitch: lerp(0.2, 0.02, k), jaw: lerp(0.5, 1, k), bulge: k, lidL: 0.42 * (1 - k) }; },
      vex: (t) => ({ phone: 'show', scr: 'done', pose: { lean: 0.03, tilt: 0.08, nod: -0.06, turn: -0.3 * ease(u01(t, T.aww - 0.1, T.aww + 0.25)), look: [-0.4, 0], face: CONF(t, { relaxed: 0.22 }) } }),
      cam: (t) => wide(t, T.endB, T.its, 0.6, 0.85) },
    { id: 'gremCU2', t0: T.its - 0.1, capY: 0.82, hideVex: true, g: (t) => ({ scribble: 0, look: [0.95, 0.12], headYaw: 0.55, headPitch: 0.02, jaw: 1, bulge: 1, twitch: 1, lidL: 0, snap: t > T.cheater ? t - T.cheater : -1 }),
      cam: (t) => { const h = gHead(), k = u01(t, T.its, T.mommy2); return { pos: [GX + 0.66 - 0.05 * k, 1.27, 0.82 - 0.08 * k], look: [GX + 0.04, h.y - 0.01, h.z], fov: 36 }; } },
    { id: 'wide3', t0: T.mommy2 - 0.1, g: (t) => { const pl = ease(u01(t, T.plant, T.plant + 0.3)); return { scribble: 0, look: [0.95, 0.1], headYaw: 0.55 * (1 - pl), headPitch: 0.02, jaw: 1, bulge: 1 - pl, lidL: pl, lidR: pl, plant: pl + 0.03 * Math.sin((t - T.plant) * 30) * Math.exp(-(t - T.plant) * 6) * (t > T.plant + 0.3 ? 1 : 0), snap: 9, sweat: 0 }; },
      vex: (t) => ({ phone: 'show', scr: 'done', pose: { lean: 0.03, tilt: 0.1, nod: -0.06, turn: -0.3 * (1 - ease(u01(t, T.mommy2 - 0.05, T.mommy2 + 0.3))), look: [0, 0.1], face: CONF(t, { relaxed: 0.24, blinkLeft: t > T.tell - 0.05 && t < T.tell + 0.6 ? 1 : 0 }) } }),
      cam: (t) => wide(t, T.mommy2, END, 0.85, 1) },
  ];
  SH.forEach((s2, i) => (s2.t1 = SH[i + 1]?.t0 ?? END));
  window.EDSTUDIO_CUTS = SH.slice(1).map((s2) => s2.t0);
  for (const c of CAPS) for (const cut of window.EDSTUDIO_CUTS) if (cut > c.end - 0.2 && cut < c.t1) c.t1 = cut;   // a caption never trails over a cut

  const gW = V(), tmp = V();
  function update(t) {
    const sh = SH.find((s2) => t >= s2.t0 && t < s2.t1) || SH[SH.length - 1];
    app.style.display = sh.app ? 'block' : 'none';
    if (sh.app) { drawApp(t, sh.app); text(t, sh); labG.style.display = labV.style.display = 'none'; return; }
    // the gremlin, her flies, her stink
    GR.root.visible = flies.visible = !sh.hideG; for (const s of STINK) s.m.visible = !sh.hideG;
    GR.set(t, { ...sh.g(t), tableY: TABLE_Y, tz: GTZ }); GR.root.updateMatrixWorld(true);
    const hw = gHead(), pl = ease(u01(t, T.plant, T.plant + 0.3));
    FLY.forEach((f, i) => { const a = f.w * t + f.ph + 0.6 * Math.sin(t * 3.1 + i), r = f.r * (1 + 2.2 * pl * (0.5 + hash(i, 130))), y = f.h + 0.05 * Math.sin(t * 5.3 + i * 2) + pl * 0.5 * hash(i, 131);
      f.g.position.set(hw.x + Math.cos(a) * r, hw.y + 0.12 + y, hw.z + Math.sin(a) * r * 0.7); f.g.rotation.y = -a + (f.w > 0 ? 0 : PI); for (const w of f.ws) w.p.rotation.z = w.s * (0.5 + 0.7 * Math.sin(t * 150 + i * 1.7)); });
    for (const s of STINK) { s.tx.offset.y = t * 0.3 + s.ph; s.m.position.y = s.y - 0.5 * pl; }
    // the faceplant's paper + the pencil's two halves
    { const a = t - T.plant - 0.22; SHEETS.forEach((s, i) => { const on = a > 0 && !sh.hideG && sh.id === 'wide3'; s.m.visible = on; if (!on) return; const d = Math.exp(-a * 1.1); s.m.position.set(GX - 0.15 + s.v.x * (1 - d) * 0.75, Math.max(0.02, TABLE_Y + 0.05 + s.v.y * a * d * 1.2 - 0.9 * a * a * (1 - d)), GZ + GTZ + 0.1 + s.v.z * (1 - d) * 0.7 - 0.25); s.m.rotation.set(s.sp.x * a * d + i, s.sp.y * a * d, s.sp.z * a * d); });
      const b = t - T.cheater; BITS.forEach((p, i) => { const on = b > 0 && b < 1.2 && sh.id === 'gremCU2'; p.m.visible = on; if (!on) return; GR.armR.hand.getWorldPosition(tmp); p.m.position.set(tmp.x + p.v.x * b, tmp.y + 0.03 + p.v.y * b - 4.9 * b * b, tmp.z + p.v.z * b * 0.4); p.m.rotation.set(b * 14 + i, 0, b * 9); }); }
    // Vex
    VEX.root.visible = phone.visible = !sh.hideVex;
    VEX.H.head.scale.setScalar(sh.pov && !DBG ? 0.001 : 1.08); for (const c of CUFFS) c.visible = !sh.pov;
    if (!sh.hideVex) { const v = sh.vex(t); if (v.peace > 0.02) { v.armR = PEACE; v.handR = 'peace'; } else v.armR = null; poseVex(t, v); drawApp(t, v.scr); }
    else { poseVex(t, { phone: 'photo', pose: {} }); }
    let cam = sh.cam(t); if (cam.frac) cam = faceFrame(cam);
    if (DBG) { const c = sh.hideVex ? [GX, 1.0, GZ + 0.3] : [VX, 1.0, SZ + 0.2]; cam = DBG === 'side' ? { pos: [c[0] + (sh.hideVex ? -1.6 : 1.6), 1.25, c[2] + 0.3], look: c, fov: 44 } : DBG === 'top' ? { pos: [0, 4.2, 0.3], look: [0, 0.74, 0.2], fov: 40, up: V(0, 0, -1) } : { pos: [phone.position.x + 0.25, phone.position.y + 0.2, phone.position.z + 0.45], look: phone.position.toArray(), fov: 40 }; }
    studio.camera.up.copy(cam.up || upY);
    studio.camera.near = 0.02; studio.camera.far = 80; studio.camera.updateProjectionMatrix();
    studio.setCamera(cam.pos, cam.look, cam.fov, t, sh.pov ? 0.0015 : 0.003);
    studio.camera.updateMatrixWorld();
    { const d = Math.max(0.4, studio.camera.position.distanceTo(V(...cam.look))); fill.position.copy(studio.camera.position).add(sh.pov ? V(0, 0, -0.1) : V(0, 0.12, 0)); fill.intensity = sh.pov ? 0.2 : (sh.hideVex ? 0.5 : 0.28) * Math.min(1.4, 0.24 * Math.pow(d, 1.6)) * (d < 1.2 ? 0.8 : 1); }
    for (const s of STINK) s.m.lookAt(studio.camera.position);
    text(t, sh);
    label(labG, gW.copy(hw).setY(hw.y + 0.42 - 0.2 * pl), !sh.hideG && !sh.pov);
    L.quiet.visible = sh.id !== 'vexMS';
    label(labV, tmp.copy(eyesW()).setY(eyesW().y + (sh.id === 'vexMS' ? 0.25 : 0.34)), !sh.hideVex && !sh.pov && t > T.w0 + 0.25);
    if (sh.id === 'wide1' && t <= T.w0 + 0.25) { label(labV, tmp.set(VX, SH0 + SIT + 0.55, SZ), true); }   // the meme's label over the empty seat
  }
  update(0);
  return { update };
}
