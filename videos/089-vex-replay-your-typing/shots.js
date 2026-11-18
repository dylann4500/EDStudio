// 089 — "POV: your TA can replay your typing" (Scribe lane, Vex UGC DUPE #3, SMOOTH render; user, Nov 18: "do the GPT-0 reaction…
// dupe it as close as possible, but for Scribe").
// Reference (structure only; every line, screen, name and drawing here is ours): a teacher's 15 s reaction ad for an AI-writing
// checker, tiktok.com/@elizabethteaches/video/7626226216026033438 (7.4M views, checked Nov 18 2026; music only, no voice), with ONE
// on-screen text the whole way: "pov: when students don't realize you can watch an instant playback of their writing":
//   0–2.8 s    selfie, a hand on her forehead, eyes closing
//   2.8–4 s    her laptop, filmed off the screen: the student's essay in a document editor
//   4–7.5 s    she opens the checker's side panel and clicks
//   7.5–15 s   the playback: a blank page, a title typed, then whole paragraphs landing at once; a timeline along the bottom
// Ours, beat for beat, then the Scribe turn: Vex is the TA at her desk (073's dorm, 087's set-up). Her laptop (a made-up course
// site, "CourseHub") replays the gremlin's typed problem set (088's foil): a title, 43 idle minutes, the whole thing pasted, its
// first line "Certainly! Here are your answers…" selected and deleted. A zero; the gremlin gets the notification. The next
// submission is a scan of a HANDWRITTEN page: no typing history, nothing to replay, because Scribe wrote it in the student's
// handwriting (a full-frame screen recording: Replay writes the page again, then Export PDF = the file that was handed in).
// Per the dupe rules: no music, the Mommy voice (clean takes), creator captions + the pov text, "a homework cheater".
// Scribe claims (README): the writing desk draws the page on screen as if a pen were doing it; Shuffle · Replay · Export PDF; physics
// with its free-body diagram (engine/build/subjects.js). The laptop site and its "Writing replay" are made up (no real product's UI).
// Physics on the typed page: a crate on a 30° ramp, μk = 0.20: a = g(sin θ − μk cos θ) = 9.8(0.500 − 0.173) = 3.2 m/s².
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { makeVroid, dressGoth } from '@engine/vroid.js';
import { loadHand, loadImg } from '@engine/build/scribe.js';
import { subjectSheet } from '@engine/build/subjects.js';
import { buildStacks } from '@engine/povstory/stacks.js';
import { addInk } from '@engine/povstory/look.js';
import { buildDorm, D as DD, makeTextbook, makeDeskLamp, makeMiniFridge } from '@engine/build/dorm.js';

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
    baby: W('hook', 'baby'), you: W('hook', 'you'), right: W('hook', 'right'),
    playB: B.play.t0, title: W('play', 'title'), then: W('play', 'then'), pasted: W('play', 'pasted'), once: W('play', 'once'),
    certB: B.cert.t0, here: W('cert', 'here'), answers: W('cert', 'answers'),
    zeroB: B.zero.t0, zero: W('zero', 'zero'),
    handB: B.hand.t0, yours: W('hand', 'yours'), handwritten: W('hand', 'handwritten'), nothing: W('hand', 'nothing'), replay2: W('hand', 'replay'),
    scribeB: B.scribe.t0, wrote: W('scribe', 'wrote'), hw: W('scribe', 'handwriting'),
    endB: B.end.t0, homework: W('end', 'homework'), cheater: W('end', 'cheater'), mommy: W('end', 'mommy'), tell: W('end', 'tell'),
  };
  // the laptop's clock: click → replay (title typed → idle → paste → the first line selected + deleted) → the zero; then submission 2
  const K = { click1: T.playB + 0.12, type0: T.playB + 0.3, type1: T.title + 0.55, paste: T.pasted + 0.04, sel0: T.here - 0.15, sel1: T.answers + 0.25, del: T.answers + 0.72, stamp: T.zeroB + 0.14,
    grem: T.zero - 0.06, click2: T.yours + 0.5, panel: T.handwritten - 0.12, stamp2: T.nothing + 0.35 };
  const A = { replay: T.scribeB + 0.3, w0: T.scribeB + 0.5, w1: T.endB - 0.1, exportTap: T.homework + 0.15 };
  const CUT = { lap1: T.playB - 0.08, grem: K.grem, lap2: T.handB - 0.08, app: T.scribeB - 0.06, face2: T.mommy - 0.12 };

  // ---------------------------------------------------------------- Vex's dorm room (073 / 087), evening
  const DM = buildDorm(studio), FY = DD.FY; const dormFog = null;
  DM.lights.hemi.color.set(0xd6c6f0);
  [['BIO 101', 0x3a8a4a], ['CHEM', 0x8a3a9a], ['CALC', 0xc8462a]].forEach(([tt, c], i) => { const b = makeTextbook(tt, c, { w: 0.4, h: 0.08, d: 0.3 }); const g = b.g || b; DM.ride(g, -1.55, -2.95, i * 0.085); g.rotation.y = 0.2 * (i - 1); });
  { const F = makeMiniFridge(); const g = F.g || F; DM.ride(g, 2.45, -3.1); }
  const toon = (c, x = {}) => new THREE.MeshToonMaterial({ color: c, ...x });

  // ---------------------------------------------------------------- the library (086 / 088) parked at x = 300: the gremlin's table, for one cutaway
  const OX = 300, TABLE_Y = 0.74, TZ0 = -0.325, TZ1 = 1.95, GX = -0.1, GZ = -0.66, GTZ = 0.62;
  const L = buildStacks(studio); L.root.position.set(OX, 0, 0);
  scene.fog = dormFog;
  for (const c of [...L.root.children]) { const p = c.position; if (c === L.books || c.isLight || p.lengthSq() === 0) continue; if (Math.abs(p.x) < 1.25 && p.z > -1.25 && p.z < 1.3 && p.y < 1.6) c.visible = false; }
  L.setBanks(L.D.banks.map(() => 1)); L.setLamp(0); L.setStair(0.6); L.setClock(12, 4);
  L.lights.hemi.color.set(0xfff1e2); L.lights.hemi.groundColor.set(0x8a7f8f); for (const l of L.lights.banks) l.color.set(0xffeedd);
  const lib = new THREE.Group(); L.root.add(lib);
  mk(new RoundedBoxGeometry(2.7, 0.05, TZ1 - TZ0, 2, 0.012), lam(0xe6ddca), lib, 0, TABLE_Y - 0.025, (TZ0 + TZ1) / 2);
  const GR = makeGremlin(); GR.root.position.set(GX, 0, GZ); L.root.add(GR.root);
  const paperM = (map, e = 0.35) => new THREE.MeshLambertMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: e });
  { const scrawlT = ctex(700, 900, (g, w, h) => { g.fillStyle = '#f3efe2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3d3d42'; g.lineCap = 'round'; g.lineJoin = 'round';
      for (let r = 0; r < 15; r++) { const y = 90 + r * 52; let x = 44 + hash(r, 80) * 30; g.lineWidth = 2.6; while (x < w - 90 - hash(r, 81) * 200) { const ww = 26 + hash(x, r) * 70; g.beginPath(); g.moveTo(x, y); for (let k = 1; k <= 9; k++) g.lineTo(x + ww * k / 9, y + (hash(x + k, r + 3) - 0.5) * 30); g.stroke(); x += ww + 16; } } });
    for (const [x, z, ry] of [[GX - 0.14, GZ + GTZ + 0.03, 0.12], [GX + 0.3, GZ + GTZ + 0.2, 0.7], [GX - 0.5, GZ + GTZ + 0.25, -0.5]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.32), paperM(scrawlT)); m.rotation.set(-PI / 2, 0, ry); m.position.set(x, TABLE_Y + 0.004, z); lib.add(m); }
    const ball = lam(0xf1ede2, { flatShading: true }); for (let i = 0; i < 26; i++) { const x = GX - 0.7 + hash(i, 90) * 1.4, z = TZ0 + 0.35 + hash(i, 91) * 0.9, r = 0.03 + hash(i, 92) * 0.018; if (Math.abs(x - (GX - 0.12)) < 0.24 && Math.abs(z - (GZ + GTZ + 0.03)) < 0.24) continue; const b = mk(new THREE.IcosahedronGeometry(r, 1), ball, lib, x, TABLE_Y + r * 0.85, z); b.rotation.set(hash(i, 94) * 6, hash(i, 95) * 6, 0); }
    const canT = ctex(128, 128, (c, w, h) => { c.fillStyle = '#16161c'; c.fillRect(0, 0, w, h); c.fillStyle = '#b6ff3c'; c.font = '900 38px Inter, Arial'; c.save(); c.translate(w / 2, h / 2); c.rotate(-PI / 2); c.textAlign = 'center'; c.fillText('GRRR', 0, 14); c.restore(); });
    for (const [x, z] of [[GX + 0.42, 0.1], [GX + 0.5, 0.22], [GX - 0.55, 0.05]]) mk(new THREE.CylinderGeometry(0.033, 0.033, 0.12, 16), lam(0xffffff, { map: canT }), lib, x, TABLE_Y + 0.06, z); }
  const flies = new THREE.Group(); L.root.add(flies);
  const FLY = Array.from({ length: 8 }, (_, i) => { const g = new THREE.Group(); flies.add(g); const b = mk(new THREE.SphereGeometry(0.013, 8, 6), basic(0x15130f), g); b.scale.set(1, 0.8, 1.5); b.castShadow = false;
    const wm = basic(0xdfe6ee, { transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false }); const ws = [-1, 1].map((s) => { const p = new THREE.Group(); g.add(p); const w = new THREE.Mesh(new THREE.CircleGeometry(0.016, 8), wm); w.scale.set(1.5, 0.7, 1); w.position.x = s * 0.02; w.rotation.x = -PI / 2; p.add(w); return { p, s }; });
    return { g, ws, r: 0.24 + hash(i, 110) * 0.2, h: -0.04 + hash(i, 111) * 0.36, w: (1.7 + hash(i, 112) * 1.6) * (i % 2 ? 1 : -1), ph: hash(i, 113) * 6.28 }; });
  const stinkT = ctex(64, 256, (g, w, h) => { g.strokeStyle = '#b8d24a'; g.lineWidth = 9; g.lineCap = 'round'; for (let rep = -1; rep <= 1; rep++) { g.beginPath(); for (let i = 0; i <= 40; i++) { const y = rep * h + h * i / 40, x = w / 2 + Math.sin(i / 40 * 2 * PI * 2) * 15; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } });
  const STINK = [[-0.3, 1.9, -0.06, 0], [0.0, 2.0, -0.1, 0.4], [0.3, 1.88, -0.06, 0.75]].map(([x, y, z, ph]) => { const tx = stinkT.clone(); tx.wrapT = THREE.RepeatWrapping; tx.needsUpdate = true; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.42), new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: 0.6, depthWrite: false })); m.position.set(GX + x, y, GZ + z); L.root.add(m); return { m, tx, ph }; });
  const BITS = [0, 1].map((i) => { const m = mk(new THREE.CylinderGeometry(0.0095, 0.0095, 0.05, 6), lam(0xf2c230), L.root); m.visible = false; return { m, v: V(i ? 0.5 : -0.35, 1.9 + i * 0.4, 0.5 + i * 0.3) }; });

  // ---------------------------------------------------------------- handwriting: the physics page (a ramp's free-body diagram) Scribe wrote
  const G = await loadHand('/videos/049-scribe-promo/hand.json'), icon = await loadImg('/videos/049-scribe-promo/scribe-icon.png');
  const RED = '#9a1c25', NOTE = 'Due Fri 8:00 AM  ·  SHOW ALL WORK, HANDWRITTEN';
  const scan = subjectSheet(G, 'physics', { name: 'Sam', note: NOTE }), done = subjectSheet(G, 'physics', { name: 'Sam', note: NOTE });
  scan.draw(scan.total + 1, true);

  // ---------------------------------------------------------------- Vex (087's look + perk) at her tall desk
  const body = await shadeBody('/videos/054-goth-tutor/vex-body2.png');
  const VEX = await makeVroid('/videos/054-goth-tutor/vex.vrm', { textures: { Body_00_SKIN: body }, bust: 1.22, thigh: 1.4, calf: 1.15, head: 1.08, eyes: 1.24 });
  const GOTH = dressGoth(VEX); scene.add(VEX.root);
  const CUFF_R = VEX.H.rightLowerArm.children.filter((o) => !o.isBone && !o.isMesh);   // her spiked wrist cuff: hidden while that wrist is at her brow (it read as a black patch over her eye) VEX.root.rotation.order = 'YXZ';
  const BUST = VEX.springs.filter((sp) => sp.name === 'Bust').map((sp) => ({ n: sp.js[0].n, p0: sp.js[0].n.position.clone() }));
  const PERK = { lift: 0.26, up: 0.014, scale: [1.2, 1.13, 1.18] }, qPerk = new THREE.Quaternion().setFromEuler(new THREE.Euler(-PERK.lift, 0, 0));
  const perk = () => { for (const b of BUST) { b.n.quaternion.multiply(qPerk); b.n.position.copy(b.p0); b.n.position.y += PERK.up; b.n.scale.set(...PERK.scale); } VEX.root.updateMatrixWorld(true); };
  const fill = new THREE.PointLight(0xffdcc4, 1.0, 0, 1.6); scene.add(fill);
  const P0 = { x: 0.32, z: -1.5, y: FY, rotY: 0 };
  VEX.update(0, { ...P0 }); VEX.root.updateMatrixWorld(true);
  const SH0 = VEX.bpos('rightUpperArm'), HEADY = VEX.bpos('head').y;
  const DESK_Y = SH0.y - 0.265, DESK_Z0 = P0.z + 0.13, DESK_D = 0.62;
  const desk = new THREE.Group(); DM.root.add(desk);
  { const wood = toon(0x3a2733), woodD = toon(0x2a1c26);
    mk(new THREE.BoxGeometry(1.7, 0.045, DESK_D), wood, desk, P0.x - 0.08, DESK_Y - 0.0225, DESK_Z0 + DESK_D / 2);
    for (const sx of [-1, 1]) mk(new THREE.BoxGeometry(0.05, DESK_Y - FY - 0.045, DESK_D - 0.06), woodD, desk, P0.x - 0.08 + sx * 0.8, (DESK_Y - 0.045 + FY) / 2, DESK_Z0 + DESK_D / 2);
    mk(new THREE.BoxGeometry(1.6, 0.5, 0.03), woodD, desk, P0.x - 0.08, DESK_Y - 0.3, DESK_Z0 + DESK_D - 0.03);
    const mug = mk(new THREE.CylinderGeometry(0.04, 0.035, 0.09, 20), toon(0x16141a), desk, P0.x + 0.5, DESK_Y + 0.045, P0.z + 0.5); mk(new THREE.TorusGeometry(0.026, 0.007, 8, 16), toon(0x16141a), mug, 0.045, 0, 0); mk(new THREE.CylinderGeometry(0.035, 0.035, 0.004, 20), toon(0x5a3420), mug, 0, 0.04, 0);
    const bk = makeTextbook('PHYS 1', 0x7a3fd0, { w: 0.24, h: 0.035, d: 0.3 }); const bg = bk.g || bk; desk.add(bg); bg.position.set(P0.x + 0.56, DESK_Y, P0.z + 0.25); bg.rotation.y = 0.25;
    const Lp = makeDeskLamp(); const lg = Lp.g || Lp; desk.add(lg); lg.position.set(P0.x - 0.78, DESK_Y, P0.z + 0.62); lg.rotation.y = 0.7; if (Lp.set) Lp.set(1); if (Lp.light) { Lp.light.intensity = 0.3; Lp.light.distance = 1.2; }
    // a stack of graded papers by her left hand
    for (let i = 0; i < 7; i++) { const p = mk(new THREE.BoxGeometry(0.21, 0.0022, 0.28), toon(i % 2 ? 0xf3efe4 : 0xe9e4d6), desk, P0.x + 0.3 + (hash(i, 1) - 0.5) * 0.012, DESK_Y + 0.0012 + i * 0.0023, P0.z + 0.42); p.rotation.y = (hash(i, 2) - 0.5) * 0.16; p.userData.noInk = true; } }
  // her laptop, to her right, open toward her (the "filmed off the screen" shots ride its screen)
  const CW = 2000, CH = 1250, SW = 0.34, SHT = SW * CH / CW;
  const lcv = document.createElement('canvas'); lcv.width = CW; lcv.height = CH; const lg2 = lcv.getContext('2d');
  const lapT = new THREE.CanvasTexture(lcv); lapT.colorSpace = THREE.SRGBColorSpace; lapT.anisotropy = 16;
  const lap = new THREE.Group(); desk.add(lap); lap.position.set(P0.x - 0.4, DESK_Y, P0.z + 0.44); lap.rotation.y = -0.42;
  const keysT = ctex(1024, 660, (g, w, h) => { g.fillStyle = '#b9bcc4'; g.fillRect(0, 0, w, h); g.fillStyle = '#17181c';
    for (let r = 0; r < 5; r++) { const n = r === 4 ? 9 : 13, kw = (w - 80 - (n - 1) * 10) / n; for (let i = 0; i < n; i++) { let x = 40 + i * (kw + 10), ww = kw; if (r === 4 && i === 4) ww = kw; g.beginPath(); g.roundRect(x, 40 + r * 70, ww, 58, 8); g.fill(); } }
    g.fillStyle = '#a9acb4'; g.beginPath(); g.roundRect(w / 2 - 190, 410, 380, 220, 14); g.fill(); g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 3; g.stroke(); });
  mk(new RoundedBoxGeometry(SW + 0.012, 0.014, 0.235, 2, 0.004), toon(0xb9bcc4), lap, 0, 0.007, 0);
  { const k = new THREE.Mesh(new THREE.PlaneGeometry(SW, 0.225), new THREE.MeshLambertMaterial({ map: keysT })); k.rotation.x = -PI / 2; k.position.set(0, 0.0145, 0); lap.add(k); }
  const lid = new THREE.Group(); lid.position.set(0, 0.014, 0.117); lid.rotation.x = 0.3; lap.add(lid);
  mk(new RoundedBoxGeometry(SW + 0.012, SHT + 0.016, 0.006, 2, 0.003), toon(0x23242a), lid, 0, SHT / 2 + 0.008, 0.003);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SW, SHT), new THREE.MeshBasicMaterial({ map: lapT, toneMapped: false })); screen.rotation.y = PI; screen.position.set(0, SHT / 2 + 0.008, -0.0006); lid.add(screen);
  addInk(DM.root, { width: 0.0026 }); addInk(L.root, { width: 0.0026 });
  DM.root.updateMatrixWorld(true);
  const scrPt = (cx, cy) => screen.localToWorld(V((cx / CW - 0.5) * SW, (0.5 - cy / CH) * SHT, 0));
  const scrN = V(0, 0, 1).transformDirection(screen.matrixWorld), scrR = V(1, 0, 0).transformDirection(screen.matrixWorld), scrU = V(0, 1, 0).transformDirection(screen.matrixWorld);

  // ---------------------------------------------------------------- 066's hold kit (her left hand rests on the desk)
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
  const handFrame = (sd) => { const b = (n) => VEX.bpos(sd + n), H = b('Hand'), M = b('MiddleProximal'), I = b('IndexProximal'), Lp = b('LittleProximal');
    const Ax = M.clone().sub(H).normalize(), K2 = I.clone().sub(Lp).normalize(), N = (sd === 'right' ? K2.clone().cross(Ax) : Ax.clone().cross(K2)).normalize();
    return { H, A: Ax, N, palm: H.clone().lerp(M, 0.55).addScaledVector(N, 0.012) }; };
  const twistTo = (Ax, N, Nd) => { const nd = Nd.clone().addScaledVector(Ax, -Nd.dot(Ax)).normalize(), nc = N.clone().addScaledVector(Ax, -N.dot(Ax)).normalize(); return Math.atan2(Ax.dot(nc.clone().cross(nd)), nc.dot(nd)); };
  function holdPose(t, P, sd, { target, axis, palmN, pole, shape, iters = 5 }) {
    const S = sd === 'right' ? 'R' : 'L', key = sd + 'Hand';
    const Wt = target.clone().addScaledVector(axis, -0.085).addScaledVector(palmN, -0.02); let twH = 0, twF = 0;
    const aimH = toHer(axis);
    for (let it = 0; it < iters; it++) {
      const arm = reach(sd, Wt, pole);
      Object.assign(P, { ['arm' + S]: arm, aim: { ...(P.aim || {}), [key]: aimH, ['twist.' + key]: twH, ['twist.' + sd + 'LowerArm']: twF }, hands: { ...(P.hands || {}), [S]: shape } });
      VEX.update(t, P); VEX.root.updateMatrixWorld(true);
      const hf = handFrame(sd), th = twistTo(hf.A, hf.N, palmN); twF += 0.55 * th; twH += 0.45 * th;
      Wt.add(target.clone().sub(hf.palm));
    }
  }
  const FLAT = [0.15, 0.1, 0.12, 0.14, 0.18];
  const nrm = (...vs) => vs.reduce((a, [k, v]) => a.addScaledVector(v, k), V()).normalize();
  /** her right palm on her forehead, fingers up into her hair, elbow down by the desk (the reference's first pose) */
  const forehead = (t, P) => { const E = eyesW(); holdPose(t, P, 'right', { target: E.clone().add(V(-0.018, 0.088, 0.088)), axis: nrm([0.93, V(0, 1, 0)], [0.3, V(1, 0, 0)], [-0.2, V(0, 0, 1)]), palmN: nrm([-1, V(0, 0, 1)], [-0.25, V(0, 1, 0)]), pole: fromHer(-0.55, -0.8, 0.45), shape: [0.2, 0.12, 0.1, 0.12, 0.16], iters: 6 }); };
  const rest = (t, P, sd) => holdPose(t, P, sd, { target: V(P.x + (sd === 'left' ? 0.24 : -0.22), DESK_Y + 0.016, P.z + 0.42), axis: nrm([0.97, V(0, 0, 1)], [sd === 'left' ? -0.24 : 0.24, V(1, 0, 0)]), palmN: V(0, -1, 0), pole: fromHer(sd === 'left' ? 0.5 : -0.5, -1, -0.4), shape: FLAT, iters: 4 });

  // ---------------------------------------------------------------- the laptop: "CourseHub" (made up), a submission + its Writing replay
  const INKT = '#1d1d1d', CREAM = '#f3f1eb';
  const rr = (g, x, y, w, h, r, fillS, strokeS, lw = 2) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fillS) { g.fillStyle = fillS; g.fill(); } if (strokeS) { g.strokeStyle = strokeS; g.lineWidth = lw; g.stroke(); } };
  const txt = (g, s, x, y, font, color = INKT, align = 'left') => { g.font = font; g.fillStyle = color; g.textAlign = align; g.fillText(s, x, y); g.textAlign = 'left'; };
  const PGX = 70, PGW2 = 1080, LH = 54, BF = '500 36px Georgia, serif';
  const CERT = 'Certainly! Here are your answers to Problem Set 5:';
  const BODY = [CERT, '',
    '1. To determine the acceleration of the block, we must',
    'first identify all of the forces acting upon it. Gravity',
    'acts downward (mg = 49 N), the normal force acts',
    'perpendicular to the incline (N = 42.4 N), and kinetic',
    'friction opposes the motion (f = 8.5 N). Applying',
    "Newton's second law along the incline, we find",
    'a = g(sin θ − μ cos θ) = 3.2 m/s².', '',
    '2. In conclusion, because the plane travels at a',
    'constant velocity, the net force acting upon it is zero.',
    'Therefore lift equals weight and thrust equals drag.', '',
    '3. F = ma = (1200)(2.5) = 3.0 × 10³ N. I hope this helps!'];
  const TITLE = 'Problem Set 5';
  const cursor = (g, x, y) => { g.save(); g.translate(x, y); g.fillStyle = '#111'; g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 46); g.lineTo(12, 36); g.lineTo(21, 56); g.lineTo(30, 52); g.lineTo(21, 33); g.lineTo(36, 33); g.closePath(); g.stroke(); g.fill(); g.restore(); };
  const stamp = (g, x, y, s, k, col) => { if (k <= 0) return; const z = lerp(2.6, 1, Math.min(1, k)); g.save(); g.translate(x, y); g.rotate(-0.2); g.scale(z, z); g.globalAlpha = Math.min(1, k * 1.5); g.fillStyle = 'rgba(255,255,255,.88)'; g.beginPath(); g.arc(0, 0, 210, 0, 7); g.fill(); g.strokeStyle = col; g.lineWidth = 22; g.beginPath(); g.arc(0, 0, 210, 0, 7); g.stroke(); g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 178, 0, 7); g.stroke(); txt(g, s, 0, s.length > 1 ? 66 : 92, `900 ${s.length > 1 ? 190 : 270}px Inter, Arial`, col, 'center'); g.restore(); };
  const BTN = [900, 136];   // the Writing replay button
  function chrome(g, n, who, kind, replaying) {
    g.fillStyle = '#eef0f4'; g.fillRect(0, 0, CW, CH);
    g.fillStyle = '#1f2937'; g.fillRect(0, 0, CW, 84); txt(g, 'CourseHub', 40, 56, '800 38px Inter, Arial', '#fff'); txt(g, `PHYS 1  ·  Problem Set 5  ·  Submission ${n} of 2`, 290, 55, '500 30px Inter, Arial', '#cbd5e1');
    g.fillStyle = '#8a4fe0'; g.beginPath(); g.arc(CW - 70, 42, 28, 0, 7); g.fill(); txt(g, 'V', CW - 70, 54, '700 30px Inter, Arial', '#fff', 'center'); txt(g, 'Vex (TA)', CW - 120, 53, '500 28px Inter, Arial', '#cbd5e1', 'right');
    g.fillStyle = '#fff'; g.fillRect(0, 84, CW, 104); g.fillStyle = 'rgba(0,0,0,.1)'; g.fillRect(0, 186, CW, 3);
    g.fillStyle = n === 1 ? '#d97aa0' : '#5a8fd8'; g.beginPath(); g.arc(104, 136, 34, 0, 7); g.fill(); txt(g, who[0], 104, 150, '700 36px Inter, Arial', '#fff', 'center');
    txt(g, who, 156, 128, '700 34px Inter, Arial'); txt(g, kind, 156, 166, '500 26px Inter, Arial', '#6b7280');
    rr(g, BTN[0] - 210, BTN[1] - 38, 420, 76, 38, replaying ? '#5a0e14' : RED); txt(g, replaying ? '▶  Replaying · 60×' : '▶  Writing replay', BTN[0], BTN[1] + 13, '700 34px Inter, Arial', '#fff', 'center');
    // the right-hand column (mostly off camera): the two submissions + the grade box
    rr(g, 1220, 220, 720, 150, 18, n === 1 ? '#fff' : '#f6f7f9', n === 1 ? RED : 'rgba(0,0,0,.12)', n === 1 ? 4 : 2); txt(g, 'G. Remlin', 1250, 282, '700 34px Inter, Arial'); txt(g, 'typed in the editor · 11:58 PM', 1250, 330, '500 28px Inter, Arial', '#6b7280');
    rr(g, 1220, 390, 720, 150, 18, n === 2 ? '#fff' : '#f6f7f9', n === 2 ? RED : 'rgba(0,0,0,.12)', n === 2 ? 4 : 2); txt(g, 'Sam', 1250, 452, '700 34px Inter, Arial'); txt(g, 'scanned PDF · 9:14 PM', 1250, 500, '500 28px Inter, Arial', '#6b7280');
    rr(g, PGX, 216, PGW2, CH, 8, '#fff', 'rgba(0,0,0,.14)', 2);
  }
  /** the typed page at replay progress: nt title characters, body 0|1, sel = how much of the first line is selected, gone = that line deleted (0..1) */
  function typed(g, nt, body, hi, sel, gone, caret) {
    const x0 = PGX + 70; let y = 330;
    txt(g, TITLE.slice(0, nt), x0, y, '700 52px Georgia, serif'); g.font = '700 52px Georgia, serif'; const tw = g.measureText(TITLE.slice(0, nt)).width;
    if (!body && caret) { g.fillStyle = INKT; g.fillRect(x0 + tw + 4, y - 46, 4, 56); }
    if (!body) return;
    y += 92; g.font = BF;
    if (hi > 0) { g.fillStyle = `rgba(255,214,64,${0.55 * hi})`; g.fillRect(PGX + 40, y - 48, PGW2 - 80, BODY.length * LH + 24); }
    BODY.forEach((ln, i) => { const yy = y + (i - (i > 0 ? 2 * gone : 0)) * LH; if (i === 0) { if (gone >= 1) return; g.font = BF; const w = g.measureText(ln).width; if (sel > 0) { g.fillStyle = 'rgba(64,132,255,.38)'; g.fillRect(x0 - 4, yy - 40, (w + 8) * sel, 52); } g.globalAlpha = 1 - gone; txt(g, ln, x0, yy, BF, '#111'); g.globalAlpha = 1; return; } if (ln) txt(g, ln, x0, yy, BF, '#222'); });
  }
  function timeline(g, k, pasteK) {   // the replay's scrubber: a flat line of idle minutes, then one spike
    const x0 = PGX + 60, x1 = PGX + PGW2 - 60, y = 1178; g.fillStyle = 'rgba(255,255,255,.96)'; g.fillRect(PGX + 2, 1090, PGW2 - 4, 160); g.fillStyle = 'rgba(0,0,0,.1)'; g.fillRect(PGX, 1088, PGW2, 3);
    g.strokeStyle = '#c7ccd6'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
    const xs = lerp(x0, x1, 0.78); g.strokeStyle = '#2563eb'; g.lineWidth = 6; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + 30, y - 16); g.lineTo(x0 + 60, y); g.lineTo(Math.min(lerp(x0, x1, k), xs), y); g.stroke();
    if (pasteK > 0) { g.strokeStyle = RED; g.lineWidth = 9; g.beginPath(); g.moveTo(xs, y); g.lineTo(xs, y - 64 * Math.min(1, pasteK * 3)); g.stroke(); txt(g, 'PASTE', xs, y - 76, '800 28px Inter, Arial', RED, 'center'); g.strokeStyle = '#2563eb'; g.lineWidth = 6; g.beginPath(); g.moveTo(xs, y); g.lineTo(lerp(x0, x1, Math.max(0.78, k)), y); g.stroke(); }
    g.fillStyle = '#2563eb'; g.beginPath(); g.arc(lerp(x0, x1, k), y, 16, 0, 7); g.fill();
    txt(g, 'typed the title', x0, y + 52, '500 26px Inter, Arial', '#6b7280'); txt(g, 'idle · 43 min', lerp(x0, xs, 0.5), y + 52, '500 26px Inter, Arial', '#6b7280', 'center');
  }
  function drawLaptop(t) {
    const g = lg2; g.setTransform(1, 0, 0, 1, 0, 0); g.textBaseline = 'alphabetic'; lapT.needsUpdate = true;
    if (t < CUT.lap2) {   // submission 1: the gremlin's typed page → the replay → the zero
      const rp = t >= K.click1 + 0.1; chrome(g, 1, 'G. Remlin', 'typed in the editor · 11:58 PM', rp);
      if (!rp) { typed(g, TITLE.length, 1, 0, 0, 1, false); cursor(g, lerp(640, BTN[0] + 40, ease(u01(t, T.playB - 0.5, K.click1 - 0.05))), lerp(620, BTN[1] + 6, ease(u01(t, T.playB - 0.5, K.click1 - 0.05)))); return; }
      const nt = Math.round(TITLE.length * u01(t, K.type0, K.type1)), body = t >= K.paste ? 1 : 0, hi = body ? 1 - u01(t, K.paste + 0.5, K.paste + 1.5) : 0;
      const sel = u01(t, K.sel0, K.sel1), gone = ease(u01(t, K.del, K.del + 0.22));
      typed(g, nt, body, hi, sel, gone, Math.floor(t * 2.2) % 2 === 0);
      if (!body && t > K.type1 + 0.15) { const m = Math.round(lerp(14, 57, u01(t, K.type1 + 0.15, K.paste - 0.1))); txt(g, `11:${m} PM`, PGX + PGW2 / 2, 700, '700 120px Inter, Arial', '#d5d9e0', 'center'); txt(g, `nothing typed for ${m - 14} min`, PGX + PGW2 / 2, 780, '500 40px Inter, Arial', '#b6bcc8', 'center'); }
      if (body && t < K.paste + 2.2) { const k = boing(u01(t, K.paste, K.paste + 0.22)); g.save(); g.translate(PGX + PGW2 / 2, 262); g.scale(k, k); rr(g, -290, -34, 580, 68, 34, RED); txt(g, 'pasted 631 characters · 0.0 s', 0, 12, '700 32px Inter, Arial', '#fff', 'center'); g.restore(); }
      const k = t < K.paste ? lerp(0.05, 0.76, u01(t, K.type1, K.paste)) * (t > K.type1 ? 1 : u01(t, K.type0, K.type1) * 0.07 / 0.05 * 0.7) : lerp(0.78, 0.97, u01(t, K.paste, K.del + 0.4));
      timeline(g, clamp(k, 0.01, 0.97), body ? (t - K.paste) : 0);
      stamp(g, PGX + PGW2 / 2 + 110, 700, '0', u01(t, K.stamp, K.stamp + 0.14), '#c81e1e');
      return;
    }
    // submission 2: a scan of a handwritten page → no typing history → 100
    chrome(g, 2, 'Sam', 'scanned PDF · 9:14 PM', false);
    const pw = PGW2 - 90, ph = pw * scan.h / scan.w; g.fillStyle = '#e5e7eb'; g.fillRect(PGX + 2, 218, PGW2 - 4, CH); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(PGX + (PGW2 - pw) / 2 + 8, 240, pw, ph); g.drawImage(scan.canvas, PGX + (PGW2 - pw) / 2, 232, pw, ph);
    const pk = boing(u01(t, K.panel, K.panel + 0.25));
    if (pk > 0) { g.save(); g.translate(BTN[0] - 60, 205); g.scale(pk, pk); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 30; rr(g, -330, 0, 640, 250, 22, '#fff'); g.shadowBlur = 0; rr(g, -330, 0, 640, 250, 22, null, RED, 4); txt(g, 'No typing history', -290, 82, '800 46px Inter, Arial'); txt(g, 'This is a scan of handwriting.', -290, 142, '500 34px Inter, Arial', '#4b5563'); txt(g, 'Nothing to replay.', -290, 196, '700 36px Inter, Arial', RED); g.restore(); }
    stamp(g, PGX + PGW2 / 2 + 250, 690, '100', u01(t, K.stamp2, K.stamp2 + 0.14), '#15803d');
    if (t < K.panel + 0.4) cursor(g, lerp(560, BTN[0] + 40, ease(u01(t, T.handB + 0.1, K.click2))), lerp(700, BTN[1] + 6, ease(u01(t, T.handB + 0.1, K.click2))));
  }

  // ---------------------------------------------------------------- the Scribe app (a full-frame "screen recording"): Replay writes the page again → Export PDF
  const ui = document.getElementById('ui');
  const app = document.createElement('canvas'); app.width = 1080; app.height = 1920; Object.assign(app.style, { position: 'absolute', left: '0', top: '0', width: '1080px', height: '1920px', display: 'none' }); ui.insertBefore(app, ui.firstChild);
  const ag = app.getContext('2d');
  const nib = (() => { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.translate(12, 84); g.rotate(-0.8); g.fillStyle = '#1a1b20'; g.fillRect(0, -10, 80, 20); g.fillStyle = '#e0b04a'; g.beginPath(); g.moveTo(0, -10); g.lineTo(-20, 0); g.lineTo(0, 10); g.fill(); return c; })();
  const finger = (g, x, y, k) => { if (k <= 0 || k >= 1) return; const r = 34 + 30 * k; g.fillStyle = `rgba(60,60,70,${0.34 * (1 - k)})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = `rgba(255,255,255,${0.9 * (1 - k)})`; g.lineWidth = 5; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); };
  const status = (g) => { const c = INKT; txt(g, '9:12', 64, 74, '600 36px Inter, Arial', c); g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.roundRect(946, 46, 62, 30, 8); g.stroke(); g.fillStyle = c; g.fillRect(952, 52, 38, 18); g.fillRect(1011, 55, 5, 12); for (let i = 0; i < 4; i++) g.fillRect(858 + i * 14, 72 - 8 - i * 6, 9, 8 + i * 6); };
  const topBar = (g) => { g.fillStyle = CREAM; g.fillRect(0, 0, 1080, 226); status(g); g.drawImage(icon, 44, 112, 78, 78); txt(g, 'Scribe', 140, 172, '56px Georgia, serif'); g.fillStyle = RED; g.beginPath(); g.arc(984, 152, 40, 0, 7); g.fill(); txt(g, 'S', 984, 168, '600 44px Inter, Arial', '#fff', 'center'); g.fillStyle = 'rgba(0,0,0,.09)'; g.fillRect(0, 224, 1080, 3); };
  const KP = 1000 / done.w, PG_Y = 252, PG_H = Math.round(done.h * KP), ROW_Y = PG_Y + PG_H + 18;
  function drawApp(t) {
    const g = ag; g.setTransform(1, 0, 0, 1, 0, 0); g.textBaseline = 'alphabetic';
    const writing = t >= A.w0 - 0.08 && t < A.w1, u = u01(t, A.w0, A.w1), p = t < A.replay + 0.12 || t >= A.w1 ? done.total + 1 : done.total * u, isDone = !writing;
    const zk = ease(u01(t, A.w0 + 0.1, A.w0 + 0.8)) * (1 - ease(u01(t, A.w1 - 0.1, A.w1 + 0.3))), tipY = PG_Y + lerp(420, 1120, ease(u)) * KP;
    const tip = done.draw(Math.max(0, p));
    g.fillStyle = CREAM; g.fillRect(0, 0, 1080, 1920);
    g.save(); g.translate(540, lerp(960, 900, zk)); g.scale(lerp(1, 1.2, zk), lerp(1, 1.2, zk)); g.translate(-540, -lerp(960, tipY, zk));
    rr(g, 34, PG_Y - 6, 1012, PG_H + 12, 6, '#fff'); g.drawImage(done.canvas, 40, PG_Y, 1000, PG_H); g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 2; g.strokeRect(40, PG_Y, 1000, PG_H);
    if (writing && p > 0.01) g.drawImage(nib, 40 + tip[0] * KP - 9, PG_Y + tip[1] * KP - 87, 96, 96);
    txt(g, '1 page', 56, ROW_Y + 46, '500 36px Inter, Arial', '#6a6a6a');
    if (writing) { txt(g, 'Shuffle', 300, ROW_Y + 46, '600 38px Inter, Arial', '#3a3a3a'); rr(g, 470, ROW_Y, 250, 66, 33, RED); txt(g, 'Finish now', 595, ROW_Y + 46, '600 38px Inter, Arial', '#fff', 'center'); txt(g, 'Export PDF', 780, ROW_Y + 46, '600 38px Inter, Arial', '#cfc9bd'); }
    else { txt(g, 'Shuffle', 300, ROW_Y + 46, '600 38px Inter, Arial', '#3a3a3a'); if (t > A.replay - 0.03 && t < A.replay + 0.14) rr(g, 478, ROW_Y, 170, 66, 33, '#e8e2d6'); txt(g, 'Replay', 500, ROW_Y + 46, '600 38px Inter, Arial', '#3a3a3a'); if (t > A.exportTap - 0.03 && t < A.exportTap + 0.5) rr(g, 678, ROW_Y, 240, 66, 33, '#f0d9db'); txt(g, 'Export PDF', 700, ROW_Y + 46, '600 38px Inter, Arial', RED); }
    rr(g, 30, 1690, 1020, 170, 44, '#ffffff', 'rgba(0,0,0,.16)', 3); txt(g, 'Ask Scribe…', 76, 1790, '500 44px Inter, Arial', '#a6a096');
    topBar(g); g.restore();
    finger(g, 563, ROW_Y + 34, u01(t, A.replay - 0.12, A.replay + 0.2)); finger(g, 798, ROW_Y + 34, u01(t, A.exportTap - 0.12, A.exportTap + 0.22));
  }

  // ---------------------------------------------------------------- text layer: the pov text (the reference's one on-screen text), creator captions, a phone banner for the gremlin, her head label
  const stl = document.createElement('style'); stl.textContent = `
    .cap { position: absolute; left: 50%; transform: translate(-50%, -50%); max-width: 920px; padding: 14px 28px 16px; border-radius: 18px; background: #fff; color: #111; font: 600 50px/1.18 Inter, 'Helvetica Neue', Arial, sans-serif; text-align: center; white-space: nowrap; box-shadow: 0 6px 22px rgba(0,0,0,.28); }
    .pov { position: absolute; left: 50%; transform: translate(-50%, -50%); width: 900px; color: #fff; font: 700 47px/1.22 Inter, 'Helvetica Neue', Arial, sans-serif; text-align: center; -webkit-text-stroke: 8px #000; paint-order: stroke fill; text-shadow: 0 4px 10px rgba(0,0,0,.5); }
    .stk { position: absolute; left: 50%; top: 1640px; padding: 16px 30px 18px; border-radius: 16px; background: #e5403a; color: #fff; font: 600 58px/1.16 Inter, 'Helvetica Neue', Arial, sans-serif; text-align: center; white-space: nowrap; box-shadow: 0 8px 26px rgba(0,0,0,.32); }
    .lab { position: absolute; transform: translate(-50%, -50%); color: #fff; font: 700 54px/1 Inter, 'Helvetica Neue', Arial, sans-serif; white-space: nowrap; -webkit-text-stroke: 9px #000; paint-order: stroke fill; text-shadow: 0 4px 10px rgba(0,0,0,.45); }
    .ban { position: absolute; left: 50%; top: 150px; width: 940px; margin-left: -470px; box-sizing: border-box; padding: 26px 34px 30px; border-radius: 40px; background: rgba(250,250,252,.96); color: #111; font: 500 38px/1.25 Inter, 'Helvetica Neue', Arial, sans-serif; box-shadow: 0 14px 40px rgba(0,0,0,.35); }
    .ban b { font-weight: 800; } .ban small { display: block; color: #6b7280; font-size: 30px; margin-bottom: 6px; letter-spacing: .02em; }`;
  document.head.appendChild(stl);
  const mkEl = (cls, html) => { const el = document.createElement('div'); el.className = cls; el.innerHTML = html; el.style.display = 'none'; ui.appendChild(el); return el; };
  const cap = mkEl('cap', ''), labG = mkEl('lab', 'no Scribe');
  const pov1 = mkEl('pov', "pov: when students don't realize<br>you can watch a playback<br>of their typing"), pov2 = mkEl('pov', 'pov: yours is handwritten');
  const stk = mkEl('stk', 'written with Scribe ✓');
  const ban = mkEl('ban', '<small>COURSEHUB · now</small><b>PHYS 1 · Problem Set 5 graded: 0 / 100</b><br>“See me.” — Vex (TA)');
  const CH_ = { hook: [['Baby.', 1], ['You know mommy can', 4], ['replay your typing,', 3], ['right?', 1]],
    play: [['A title.', 2], ['Then the whole thing,', 4], ['pasted at once.', 3]],
    cert: [['“Certainly!', 1], ['Here are your answers.”', 4]], zero: [["That's a zero.", 3]],
    hand: [['But yours?', 2], ['Handwritten.', 1], ['Nothing to replay.', 3]],
    scribe: [['Because Scribe wrote it,', 4], ['in your handwriting.', 3]],
    end: [["It's a homework cheater.", 4], ["Mommy won't tell.", 3]] };
  const CAPS = [];
  for (const id of story.order) { const ch = CH_[id], ws = B[id].w; if (!ch) continue; let i = 0; for (const [text, n] of ch) { if (text) CAPS.push({ text, t0: ws[i][1], t1: ws[i + n - 1][2] }); i += n; } if (i !== ws.length) throw new Error(`captions: beat ${id} has ${ws.length} words, chunks cover ${i}`); }
  CAPS.forEach((c, i) => { const nx = CAPS[i + 1]; c.end = c.t1; c.t1 = nx && nx.t0 - c.t1 < 0.45 ? nx.t0 : c.t1 + 0.25; });
  let capKey = '';
  const scr = V();
  function text(t, sh) {
    const c = CAPS.find((q) => t >= q.t0 && t < q.t1), y = sh.capY ?? 0.87, key = c ? c.text + y : '';
    if (key !== capKey) { capKey = key; cap.style.display = c ? 'block' : 'none'; if (c) { cap.textContent = c.text; cap.style.top = `${y * 1920}px`; } }
    const p1 = t < CUT.lap2 && sh.id !== 'grem' && !(t > T.here - 0.4 && t < K.stamp - 0.1), p2 = t >= CUT.lap2 && t < CUT.app;
    pov1.style.display = p1 ? 'block' : 'none'; pov2.style.display = p2 ? 'block' : 'none'; const py = `${(sh.povY ?? 0.72) * 1920}px`; pov1.style.top = py; pov2.style.top = py;
    { const t0 = T.tell + 0.75, on = t >= t0; stk.style.display = on ? 'block' : 'none'; if (on) stk.style.transform = `translate(-50%, -50%) rotate(-2deg) scale(${boing(u01(t, t0, t0 + 0.22)).toFixed(3)})`; }
    const bk = sh.id === 'grem' ? u01(t, sh.t0 + 0.05, sh.t0 + 0.3) : 0; ban.style.display = bk > 0 ? 'block' : 'none'; if (bk > 0) ban.style.transform = `translateY(${(-260 * (1 - ease(bk))).toFixed(1)}px)`;
  }

  // ---------------------------------------------------------------- shots
  const lips = (t) => { const w = story.words.find((x) => t >= x.t0 && t < x.t1 - 0.03); if (!w) return { mouth: 0 }; const v = (w.w.toLowerCase().match(/[aeiouy]/g) || ['a']).map((c) => (c === 'y' ? 'i' : c)), u = clamp((t - w.t0) / Math.max(0.08, w.t1 - w.t0 - 0.03)) * v.length, i = Math.min(v.length - 1, Math.floor(u)); return { mouth: 0.22 + 0.55 * Math.sin(Math.PI * (u - i)), vowel: v[i] }; };
  const lids = (t, base = 0.03) => ((((t + 0.4) % 3.6) < 0.12) ? 1 : base);
  const CONF = (t, x = {}) => ({ relaxed: 0.1, angry: 0.12, blink: lids(t), ...x });
  const eyesW = () => VEX.bpos('leftEye').add(VEX.bpos('rightEye')).multiplyScalar(0.5);
  function faceFrame(c) { const E = eyesW(), C = V(...c.pos), a = Math.atan2(E.y - C.y, Math.hypot(E.x - C.x, E.z - C.z)), th = a - Math.atan((1 - 2 * c.frac) * Math.tan(c.fov * PI / 360)); return { ...c, look: [c.at[0], C.y + Math.tan(th) * Math.hypot(c.at[0] - C.x, c.at[1] - C.z), c.at[1]] }; }
  const selfie = (t, t0, t1, dx = 0, dz = 0) => ({ pos: [P0.x + 0.05 + dx, HEADY + 0.06, P0.z + 0.98 + dz - 0.07 * u01(t, t0, t1)], at: [P0.x, P0.z + 0.03], frac: 0.33, fov: 50 });
  /** a phone filming the laptop: aimed at canvas point (cx, cy) from d metres, a little right of and above the screen's normal, with a hand's sway */
  const lapCam = (t, cx, cy, d, kick = 0) => { const P = scrPt(cx, cy), C = P.clone().addScaledVector(scrN, d).addScaledVector(scrR, -0.2 * d + 0.004 * Math.sin(t * 1.3)).addScaledVector(scrU, 0.16 * d + 0.003 * Math.sin(t * 1.7 + 1) + kick); return { pos: C.toArray(), look: [P.x, P.y + kick * 0.5, P.z], fov: 36 }; };
  const keyAt = (t, keys) => { let a = keys[0], b = keys[keys.length - 1]; for (let i = 0; i < keys.length - 1; i++) if (t >= keys[i][0]) { a = keys[i]; b = keys[i + 1]; } const u = ease(u01(t, a[0], b[0])); return a.slice(1).map((v, i) => lerp(v, b[i + 1], u)); };
    const gHead = () => GR.st.headW;
  const SH = [
    { id: 'face1', t0: 0, povY: 0.775, capY: 0.895, vex: (t) => { const shut = 1 - ease(u01(t, T.baby + 0.55, T.you - 0.1)), up = ease(u01(t, T.you - 0.2, T.you + 0.25)), rt = ease(u01(t, T.right - 0.15, T.right + 0.15));
        return { pose: { lean: 0.07, tilt: lerp(-0.1, 0.07, up) + 0.06 * rt, nod: lerp(0.32, -0.16, up), turn: 0.05 * Math.sin(t * 2.2) * up, look: [0, 0.12], face: { relaxed: 0.1, angry: 0.26 - 0.1 * rt, surprised: 0.16 * rt, blink: Math.max(shut, lids(t)) } }, hand: 1 - ease(u01(t, T.right - 0.55, T.right - 0.05)) }; },
      cam: (t) => selfie(t, 0, T.playB) },
    { id: 'lap1', t0: CUT.lap1, lap: true, povY: 0.77, capY: 0.89, cam: (t) => { const [cx, cy, d] = keyAt(t, [[CUT.lap1, 640, 960, 0.52], [K.click1 - 0.1, 660, 900, 0.5], [K.type0 + 0.2, 610, 930, 0.5], [T.certB - 0.35, 610, 930, 0.5], [T.here - 0.25, 540, 640, 0.41], [K.del + 0.3, 540, 650, 0.41], [K.stamp, 620, 900, 0.5], [K.grem, 620, 900, 0.48]]);
        const a = t - K.paste, a2 = t - K.stamp - 0.12; return lapCam(t, cx, cy, d, (a > 0 ? 0.006 * Math.exp(-a * 9) * Math.sin(a * 60) : 0) + (a2 > 0 ? 0.008 * Math.exp(-a2 * 9) * Math.sin(a2 * 60) : 0)); } },
    { id: 'grem', t0: CUT.grem, capY: 0.84, g: (t) => { const k = ease(u01(t, CUT.grem + 0.25, CUT.grem + 0.5)); return { scribble: 1 - k, look: [0.1, lerp(-0.7, 0.2, k)], headPitch: lerp(0.22, 0.0, k), jaw: lerp(0.5, 1, k), bulge: k, twitch: k, lidL: 0.42 * (1 - k), snap: t > CUT.grem + 0.55 ? t - CUT.grem - 0.55 : -1 }; },
      cam: (t) => { const h = gHead(), k = u01(t, CUT.grem, CUT.lap2); return { pos: [OX + GX + 0.3, 1.3, 1.22 - 0.12 * k], look: [h.x, h.y + 0.06, h.z], fov: 38 }; } },
    { id: 'lap2', t0: CUT.lap2, lap: true, povY: 0.78, capY: 0.89, cam: (t) => { const [cx, cy, d] = keyAt(t, [[CUT.lap2, 610, 950, 0.52], [K.click2, 640, 900, 0.5], [K.panel + 0.5, 650, 860, 0.48], [T.nothing - 0.1, 600, 930, 0.44], [K.stamp2 + 0.2, 610, 930, 0.46], [CUT.app, 610, 930, 0.44]]);
        const a2 = t - K.stamp2 - 0.12; return lapCam(t, cx, cy, d, a2 > 0 ? 0.008 * Math.exp(-a2 * 9) * Math.sin(a2 * 60) : 0); } },
    { id: 'app', t0: CUT.app, app: true, capY: 0.9 },
    { id: 'face2', t0: CUT.face2, capY: 0.87, vex: (t) => ({ pose: { lean: 0.1, tilt: 0.1, nod: -0.14, turn: -0.04, look: [0, 0.12], face: CONF(t, { relaxed: 0.2, blinkLeft: t > T.tell - 0.02 && t < T.tell + 0.65 ? 1 : 0 }) }, hand: 0 }), cam: (t) => selfie(t, CUT.face2, END, -0.05, -0.12) },
  ];
  SH.forEach((s2, i) => (s2.t1 = SH[i + 1]?.t0 ?? END));
  window.EDSTUDIO_CUTS = SH.slice(1).map((s2) => s2.t0);
  for (const c of CAPS) for (const cut of window.EDSTUDIO_CUTS) if (cut > c.end - 0.2 && cut < c.t1) c.t1 = cut;

  const tmp = V(), gW = V();
  function update(t) {
    const sh = SH.find((s2) => t >= s2.t0 && t < s2.t1) || SH[SH.length - 1];
    app.style.display = sh.app ? 'block' : 'none';
    labG.style.display = 'none';
    if (sh.app) { drawApp(t); text(t, sh); return; }
    const inLib = sh.id === 'grem';
    DM.root.visible = !inLib; L.root.visible = inLib; VEX.root.visible = !!sh.vex;
    DM.setPower(0.8, 0.3); DM.lights.key.intensity = 1.7 * 0.8 * 0.6;
    if (sh.lap) drawLaptop(t);
    if (inLib) {
      GR.set(t, { ...sh.g(t), tableY: TABLE_Y, tz: GTZ }); GR.root.updateMatrixWorld(true);
      const hw = gHead();
      FLY.forEach((f, i) => { const a = f.w * t + f.ph + 0.6 * Math.sin(t * 3.1 + i); f.g.position.set(hw.x - OX + Math.cos(a) * f.r, hw.y + 0.12 + f.h + 0.05 * Math.sin(t * 5.3 + i * 2), hw.z + Math.sin(a) * f.r * 0.7); f.g.rotation.y = -a + (f.w > 0 ? 0 : PI); for (const w of f.ws) w.p.rotation.z = w.s * (0.5 + 0.7 * Math.sin(t * 150 + i * 1.7)); });
      for (const s of STINK) s.tx.offset.y = t * 0.3 + s.ph;
      const b = t - CUT.grem - 0.55; BITS.forEach((p, i) => { const on = b > 0 && b < 1.2; p.m.visible = on; if (!on) return; GR.armR.hand.getWorldPosition(tmp); p.m.position.set(tmp.x - OX + p.v.x * b, tmp.y + 0.03 + p.v.y * b - 4.9 * b * b, tmp.z + p.v.z * b * 0.4); p.m.rotation.set(b * 14 + i, 0, b * 9); });
    }
    if (sh.vex) { const v = sh.vex(t), P = { ...P0, ...lips(t), sway: 0.06, ...v.pose };
      qRoot.identity(); VEX.update(t, P); VEX.root.updateMatrixWorld(true);
      rest(t, P, 'left');
      if (v.hand < 0.02) rest(t, P, 'right');
      else { forehead(t, P); const A1 = P.armR, aim1 = { ...P.aim }, h1 = { ...P.hands };
        if (v.hand < 0.98) { rest(t, P, 'right'); { const sw = Math.sin(PI * v.hand); P.armR = P.armR.map((d, i) => d.map((x, j) => lerp(x, A1[i][j], v.hand) + (j === 0 ? -0.42 : j === 2 ? 0.3 : 0) * sw * (i ? 1 : 0.5))); } if (v.hand > 0.5) { P.aim = aim1; P.hands = h1; } VEX.update(t, P); VEX.root.updateMatrixWorld(true); } }
      for (const c of CUFF_R) c.visible = !(v.hand > 0.02);
      if (GOTH.shades) GOTH.shades.visible = !(v.hand > 0.45);   // her palm covers the hair shades: they come back as the hand leaves
      perk(); }
    let cam = sh.cam(t); if (cam.frac) cam = faceFrame(cam);
    if (DBG === 'side' && sh.vex) cam = { pos: [P0.x - 1.3, HEADY + 0.05, P0.z + 0.5], look: [P0.x, HEADY - 0.1, P0.z + 0.05], fov: 40 };
    studio.camera.up.copy(upY); studio.camera.near = 0.02; studio.camera.far = 80; studio.camera.updateProjectionMatrix();
    studio.setCamera(cam.pos, cam.look, cam.fov, t, sh.lap ? 0.0012 : 0.003);
    studio.camera.updateMatrixWorld();
    { const d = Math.max(0.4, studio.camera.position.distanceTo(V(...cam.look))); fill.position.copy(studio.camera.position).add(V(0, 0.12, 0)); fill.intensity = sh.lap ? 0.0 : (inLib ? 0.5 : 0.6) * Math.min(1.4, 0.24 * Math.pow(d, 1.6)) * (d < 1.2 ? 0.8 : 1); }
    if (inLib) { for (const s of STINK) s.m.lookAt(studio.camera.position); const hw = gHead(); scr.copy(gW.copy(hw).setY(hw.y + 0.4)).project(studio.camera); labG.style.display = 'block'; labG.style.left = `${((scr.x + 1) / 2 * 1080).toFixed(1)}px`; labG.style.top = `${Math.max(500, (1 - scr.y) / 2 * 1920).toFixed(1)}px`; }
    text(t, sh);
  }
  update(0);
  return { update };
}
