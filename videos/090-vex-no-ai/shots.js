// 090 — "No AI??" (Scribe lane, Vex UGC DUPE #3, smooth render, no music). User, Nov 18: "dupe this one… a POV camera zooming in
// on someone else in a classroom… take the same angle, same content, same everything… mommy professor in the background… when I say
// clone, I mean clone: copy the camera movements, camera angles, setting, everything as best as we can with our tools."
// Reference (structure, staging and camera only; every drawing, line, screen and name here is ours):
// tiktok.com/@answersai.com/video/7418257439205772586 (45.6M views, 2.4M likes, 453K saves, flagged as an ad; read Nov 18), 13.3 s,
// one phone take from a seat in a tiered lecture hall + one cut:
//   0–1 s     wide: the professor at the blackboard writing NO AI in big chalk letters, a lab bench with a robot arm in front of
//             him, projection screens above, classmates' heads and laptops in the rows ahead, the filmer's own laptop at the bottom;
//             sticker "No AI??"
//   1–2.5 s   a phone zoom onto the professor, then back out
//   3.3–4.6 s the lens tilts down and zooms onto a classmate's laptop in the row ahead (her blonde hair at the left edge)
//   4.6–11.5  pushes in on her screen: a quiz page, the AI tool's popup answering it, her hands on the keys;
//             sticker "half the class is using it😭"
//   11.7–13.3 a cut to a closer shot of a score page: "7 out of 7 … this attempt took 1 minute"; sticker "100%🤦‍♀️"
// Ours: the same seat, lens moves and beats (stretched 10 % to fit her lines); the professor is Vex in the teacher outfit ("mommy professor": she writes
// NO AI, turns to the class and says it); the classmate's laptop shows a made-up course page ("HANDWRITTEN WORK ONLY. No AI tools.")
// and then Scribe solving the economics set and writing the page in her handwriting, stroke by stroke (engine/build/scribe.js
// makeScreen + the economics subject pack: a supply shift and a payoff matrix drawn by the pen); the cut lands on "10 out of 10 ·
// Handwritten ✓ · This attempt took 1 minute." Her voice comes from the front of the hall (narrate.py cast fx "far"). The reference's
// soundtrack is a commercial song: ours has none (room tone, chalk, keys).
import * as THREE from 'three';
import { mat, mk, rng } from '@engine/core.js';
import { makePerson, basePose, applyPose } from '@engine/rig.js';
import { makeVroid, dressGoth } from '@engine/vroid.js';
import { dressTeacher, teacherLook } from '@engine/vexwear.js';
import { loadHand, loadImg } from '@engine/build/scribe.js';
import { subjectSheet } from '@engine/build/subjects.js';

const PI = Math.PI;
const DBG = '';   // 'side' | 'top': a look at the classmate's hands on the keys (set by hand for a still batch; never ship it)
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const u01 = (t, a, b) => clamp((t - a) / (b - a));
const ease = (u) => u * u * (3 - 2 * u);
const lerp = (a, b, k) => a + (b - a) * k;
const boing = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 + Math.sin(u * PI * 1.5) * (1 - u) * 0.35 - (1 - u) * (1 - u) * 0.9 * (1 - u));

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
const ctex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.canvas = c; return t; };

export async function build(studio, story) {
  const { scene } = studio;
  const B = story.beats, W = (b, w, n = 1) => { const hits = B[b].w.filter((x) => x[0] === w); if (hits.length < n) throw new Error(`no '${w}'#${n} in ${b}`); return hits[n - 1][1]; };
  const T = { no: W('rule', 'no'), classW: W('rule', 'class'), handwritten: W('rule', 'handwritten'), only: W('rule', 'only'), and: W('knows', 'and'), baby: W('knows', 'baby'),
    mommy: W('knows', 'mommy'), knows: W('knows', 'knows'), perfect: W('score', 'perfect'), good: W('score', 'good') };
  // the take's clock (the reference's lens moves, stretched ~10 %)
  const K = { zoomIn: 0.95, zoomHold: 1.35, zoomOut: 2.55, wide2: 2.95, tilt: 3.3, onLaptop: 4.5, tight: 5.5, cut: T.perfect - 0.15,
    spinner: 4.6, toScribe: 5.15, write0: 5.6, write1: 9.45, done: 9.6, click: 9.95, turn0: 2.5, turn1: 3.15 };

  // ---------------------------------------------------------------- the lecture hall (tiers fall 0.16 m per row toward the front)
  scene.background = new THREE.Color(0xcfc8ba); scene.fog = null;
  const root = new THREE.Group(); scene.add(root);
  const NROW = 5, ROWD = 1.05, TIER = (r) => 0.16 * (NROW - 1 - r), rowZ = (r) => -ROWD * r, FRONT_Z = -8.2, HALF = 4.4;
  const wallM = mat(0xd8d1c2, 0.95), woodM = mat(0xa9743f, 0.7), woodD = mat(0x8a5c30, 0.75), darkM = mat(0x232327, 0.6), carpetM = mat(0x5a5f6a, 0.98), chairM = mat(0x1d1e22, 0.8);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9a917f, 1.25));
  const key = new THREE.DirectionalLight(0xfff6e6, 1.3); key.position.set(1.5, 6, 2); scene.add(key);
  const front = new THREE.PointLight(0xfff2dc, 1.6, 9, 1.2); front.position.set(0, 3.4, -6.2); scene.add(front);
  // floor: the front apron + one slab per tier
  mk(new THREE.BoxGeometry(HALF * 2, 0.1, 3.9), carpetM, root, 0, -0.05, FRONT_Z + 1.95);
  for (let r = 0; r < NROW; r++) mk(new THREE.BoxGeometry(HALF * 2, TIER(r) + 0.1, ROWD), carpetM, root, 0, (TIER(r) - 0.1) / 2, rowZ(r) - 0.02);
  mk(new THREE.BoxGeometry(HALF * 2, 1.0, 3), carpetM, root, 0, TIER(0) - 0.5, 2.0);
  // walls + ceiling with light panels
  for (const s of [-1, 1]) mk(new THREE.BoxGeometry(0.2, 5.2, 13), wallM, root, s * (HALF + 0.1), 2.4, -3);
  mk(new THREE.BoxGeometry(HALF * 2 + 0.4, 5.2, 0.2), wallM, root, 0, 2.4, FRONT_Z - 0.1);
  mk(new THREE.BoxGeometry(HALF * 2 + 0.4, 0.2, 13), mat(0xe9e5dc, 0.95), root, 0, 4.9, -3);
  for (let i = 0; i < 4; i++) for (const sx of [-2.1, 0, 2.1]) mk(new THREE.BoxGeometry(1.2, 0.03, 0.5), new THREE.MeshBasicMaterial({ color: 0xfffdf2 }), root, sx, 4.78, -7 + i * 2.2);
  // the front wall: wood wainscot, three blackboards with a light strip, two projection screens
  mk(new THREE.BoxGeometry(HALF * 2, 1.0, 0.06), woodM, root, 0, 0.5, FRONT_Z + 0.03);
  mk(new THREE.BoxGeometry(HALF * 2, 0.14, 0.1), darkM, root, 0, 2.72, FRONT_Z + 0.06);
  mk(new THREE.BoxGeometry(HALF * 2 - 0.3, 0.035, 0.05), new THREE.MeshBasicMaterial({ color: 0xfff6d8 }), root, 0, 2.63, FRONT_Z + 0.12);
  // the board (8.4 × 1.6 m): chalk dust, old half-wiped notes on the right panel, NO AI written as the take runs
  const BW = 8.4, BH = 1.6, BY = 1.8, BCW = 2048, BCH = 390;
  const LET = [   // chalk strokes, canvas px
    [[700, 262], [702, 112], [800, 262], [802, 110]],
    Array.from({ length: 25 }, (_, i) => { const a = -1.7 - (i / 24) * (2 * PI + 0.25); return [905 + Math.cos(a) * 56, 186 + Math.sin(a) * 78]; }),
    [[1042, 262], [1096, 110], [1152, 262]], [[1064, 206], [1130, 204]],
    [[1232, 110], [1230, 262]],
  ];
  const segLen = (P) => { let L = 0; for (let k = 1; k < P.length; k++) L += Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]); return L; };
  const LLEN = LET.map(segLen), LTOT = LLEN.reduce((a, b) => a + b, 0);
  const boardBase = document.createElement('canvas'); boardBase.width = BCW; boardBase.height = BCH;
  { const g = boardBase.getContext('2d'), R = rng(41); g.fillStyle = '#3d3a33'; g.fillRect(0, 0, BCW, BCH);
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${0.012 + R() * 0.025})`; g.beginPath(); g.ellipse(R() * BCW, R() * BCH, 60 + R() * 160, 14 + R() * 40, R() * 0.6 - 0.3, 0, 7); g.fill(); }
    g.fillStyle = '#2a2824'; for (const x of [BCW / 3, 2 * BCW / 3]) g.fillRect(x - 3, 0, 6, BCH);
    g.strokeStyle = 'rgba(235,232,220,.32)'; g.lineWidth = 3; g.font = '44px Georgia, serif'; g.fillStyle = 'rgba(235,232,220,.3)';
    ['supply ↑  →  P ↓', 'Qd = 120 − 2P', 'elasticity = %ΔQ / %ΔP'].forEach((s, i) => g.fillText(s, 1480, 110 + i * 84)); }
  const boardT = ctex(BCW, BCH, (g) => g.drawImage(boardBase, 0, 0));
  mk(new THREE.PlaneGeometry(BW, BH), new THREE.MeshBasicMaterial({ map: boardT, toneMapped: false }), root, 0, BY, FRONT_Z + 0.07);
  const boardPt = (px, py) => V((px / BCW - 0.5) * BW, BY + (0.5 - py / BCH) * BH, FRONT_Z + 0.07);
  let boardKey = -1, penPx = [1042, 262];
  function drawBoard(p) {   // p = fraction of the chalk path written
    let acc = 0; const want = p * LTOT; penPx = LET[0][0];
    const key2 = Math.round(p * 600); const redraw = key2 !== boardKey; boardKey = key2;
    const g = boardT.canvas.getContext('2d'); if (redraw) { g.drawImage(boardBase, 0, 0); g.lineCap = 'round'; g.lineJoin = 'round'; }
    for (let li = 0; li < LET.length; li++) {
      const P = LET[li], L = LLEN[li]; if (acc >= want) break;
      const f = Math.min(1, (want - acc) / L); let run = f * L; const pts = [P[0]];
      for (let k = 1; k < P.length && run > 0; k++) { const d = Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]), u = Math.min(1, run / d); pts.push([P[k - 1][0] + (P[k][0] - P[k - 1][0]) * u, P[k - 1][1] + (P[k][1] - P[k - 1][1]) * u]); run -= d; }
      penPx = pts[pts.length - 1];
      if (redraw) for (const [dx, dy, a, w] of [[0, 0, 0.9, 11], [2, -1, 0.35, 5], [-2, 2, 0.3, 4]]) { g.strokeStyle = `rgba(244,242,232,${a})`; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy))); g.stroke(); }
      acc += L;
    }
    if (redraw) boardT.needsUpdate = true;
  }
  // projection screens (our own crest: a crescent in a shield, a made-up school)
  const crest = ctex(900, 420, (g, w, h) => { g.fillStyle = '#f4f2ec'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9a227'; g.font = '700 86px Georgia, serif'; g.save(); g.translate(96, 60); g.fillText('MOONVALE', 0, 70); g.restore();
    g.font = '500 34px Georgia, serif'; g.fillStyle = '#7a7466'; g.fillText('ECON 101  ·  Lecture 12', 100, 190);
    g.fillStyle = '#7fb9c9'; g.beginPath(); g.moveTo(110, 240); g.lineTo(230, 240); g.lineTo(230, 320); g.quadraticCurveTo(170, 396, 170, 396); g.quadraticCurveTo(110, 330, 110, 320); g.closePath(); g.fill();
    g.fillStyle = '#f4f2ec'; g.beginPath(); g.arc(170, 300, 34, 0, 7); g.fill(); g.fillStyle = '#7fb9c9'; g.beginPath(); g.arc(184, 290, 30, 0, 7); g.fill(); });
  mk(new THREE.PlaneGeometry(3.6, 1.68), new THREE.MeshBasicMaterial({ map: crest, toneMapped: false }), root, 2.0, 3.68, FRONT_Z + 0.09);
  mk(new THREE.PlaneGeometry(3.6, 1.68), new THREE.MeshBasicMaterial({ color: 0xeeece6 }), root, -2.0, 3.68, FRONT_Z + 0.09);
  for (const sx of [-2.0, 2.0]) mk(new THREE.BoxGeometry(3.74, 0.1, 0.08), darkM, root, sx, 4.57, FRONT_Z + 0.1);
  mk(new THREE.BoxGeometry(0.12, 1.8, 0.06), darkM, root, 0, 3.68, FRONT_Z + 0.09);
  // the demo bench: wood body, black top, outlets, papers, a white robot arm, a glass dome
  const BZ = -6.25;
  mk(new THREE.BoxGeometry(3.5, 0.92, 0.82), woodM, root, 0, 0.46, BZ);
  mk(new THREE.BoxGeometry(3.64, 0.05, 0.94), darkM, root, 0, 0.945, BZ);
  for (const x of [-1.3, -0.45, 0.45, 1.3]) mk(new THREE.BoxGeometry(0.012, 0.86, 0.01), woodD, root, x, 0.46, BZ + 0.412);
  for (const [x, y] of [[-0.9, 0.62], [-0.72, 0.62], [0.95, 0.3]]) mk(new THREE.BoxGeometry(0.11, 0.11, 0.012), darkM, root, x, y, BZ + 0.416);
  for (const [x, r] of [[-0.9, 0.1], [-0.55, -0.15], [-0.2, 0.05]]) { const p = mk(new THREE.BoxGeometry(0.22, 0.004, 0.3), mat(0xf4f2ec, 0.9), root, x, 0.973, BZ + 0.05); p.rotation.y = r; }
  { const white = mat(0xf2f2f0, 0.45), arm = new THREE.Group(); arm.position.set(1.7, 0.97, BZ); root.add(arm);
    mk(new THREE.CylinderGeometry(0.075, 0.09, 0.12, 20), white, arm, 0, 0.06, 0); mk(new THREE.CylinderGeometry(0.05, 0.05, 0.26, 16), white, arm, 0, 0.25, 0);
    const j1 = new THREE.Group(); j1.position.y = 0.38; j1.rotation.z = 1.15; arm.add(j1); mk(new THREE.SphereGeometry(0.062, 16, 12), white, j1);
    mk(new THREE.CylinderGeometry(0.045, 0.045, 0.42, 16), white, j1, 0, 0.21, 0);
    const j2 = new THREE.Group(); j2.position.y = 0.42; j2.rotation.z = 0.5; j1.add(j2); mk(new THREE.SphereGeometry(0.055, 16, 12), white, j2); mk(new THREE.CylinderGeometry(0.038, 0.038, 0.3, 16), white, j2, 0, 0.15, 0);
    mk(new THREE.CylinderGeometry(0.02, 0.03, 0.08, 12), darkM, j2, 0, 0.33, 0);
    const dome = mk(new THREE.SphereGeometry(0.15, 24, 12, 0, PI * 2, 0, PI / 2), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.32, roughness: 0.1 }), root, 2.45, 0.97, BZ); dome.castShadow = false;
    mk(new THREE.CylinderGeometry(0.16, 0.17, 0.03, 24), white, root, 2.45, 0.985, BZ); }

  // ---------------------------------------------------------------- screens: the classmate's laptop (live), the filmer's, three stock ones
  const G = await loadHand('/videos/049-scribe-promo/hand.json'), icon = await loadImg('/videos/049-scribe-promo/scribe-icon.png');
  const sheet = subjectSheet(G, 'economics', { name: 'Jess', title: 'ECON 101 · PROBLEM SET 7', note: 'Due today, 11:59 PM  ·  HANDWRITTEN WORK ONLY' });
  const blank = document.createElement('canvas'); blank.width = sheet.canvas.width; blank.height = sheet.canvas.height; sheet.draw(0, true); blank.getContext('2d').drawImage(sheet.canvas, 0, 0);
  const full = document.createElement('canvas'); full.width = sheet.canvas.width; full.height = sheet.canvas.height; sheet.draw(sheet.total + 1, true); full.getContext('2d').drawImage(sheet.canvas, 0, 0); sheet.draw(0, true);
  const SW = 1440, SH = 900, CY = 100, RED = '#9a1c25', INK = '#1d1d1f';
  const nib = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.translate(8, 56); g.rotate(-0.8); g.fillStyle = '#1a1b20'; g.fillRect(0, -7, 54, 14); g.fillStyle = '#e0b04a'; g.beginPath(); g.moveTo(0, -7); g.lineTo(-14, 0); g.lineTo(0, 7); g.fill(); return c; })();
  const rr = (g, x, y, w, h, r, f, s, lw = 2) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = lw; g.stroke(); } };
  const tx = (g, s, x, y, font, color = INK, align = 'left') => { g.font = font; g.fillStyle = color; g.textAlign = align; g.fillText(s, x, y); g.textAlign = 'left'; };
  function chrome(g, active, url) {   // a plain browser frame: two tabs + an address pill (no real browser's marks)
    g.fillStyle = '#dfe1e6'; g.fillRect(0, 0, SW, 46); g.fillStyle = '#f6f6f8'; g.fillRect(0, 46, SW, 54);
    [['Problem Set 7 · ClassHub', 0], ['Scribe', 1]].forEach(([name, i]) => { const x = 86 + i * 300; rr(g, x, 6, 288, 40, 10, i === active ? '#f6f6f8' : '#cfd2d9'); if (i === 1) g.drawImage(icon, x + 12, 12, 26, 26); else { g.fillStyle = '#e8a6b8'; g.fillRect(x + 14, 14, 22, 22); } tx(g, name, x + 46, 34, '500 20px Inter, Arial', '#3a3a3e'); });
    for (let i = 0; i < 3; i++) { g.fillStyle = ['#ee6a5f', '#f5bd4f', '#61c454'][i]; g.beginPath(); g.arc(24 + i * 22, 24, 7, 0, 7); g.fill(); }
    rr(g, 150, 56, SW - 300, 34, 17, '#e9eaee'); tx(g, url, 176, 80, '500 19px Inter, Arial', '#55565c');
  }
  function lmsShell(g, crumb) {
    g.fillStyle = '#ffffff'; g.fillRect(0, CY, SW, SH - CY); g.fillStyle = '#2b3a4a'; g.fillRect(0, CY, 84, SH - CY);
    for (let i = 0; i < 6; i++) { g.fillStyle = i === 2 ? '#f6c9d6' : '#5d6f82'; g.beginPath(); g.roundRect(24, CY + 30 + i * 74, 36, 36, 9); g.fill(); }
    g.fillStyle = '#f9d3de'; g.fillRect(84, CY, SW - 84, 58); tx(g, crumb, 116, CY + 38, '500 22px Inter, Arial', '#7a3550');
  }
  function drawAssign(g, spin) {
    chrome(g, 0, 'classhub.edu/courses/econ-101/assignments/7'); lmsShell(g, 'ECON 101   ›   Homework   ›   Problem Set 7');
    tx(g, 'Problem Set 7', 130, CY + 128, '600 50px Inter, Arial'); tx(g, 'Due today at 11:59pm   ·   10 points', 130, CY + 168, '500 22px Inter, Arial', '#6a6b72');
    tx(g, 'Homework Instructions', 130, CY + 228, '600 34px Inter, Arial');
    rr(g, 130, CY + 250, 760, 96, 12, '#fdecec', '#e6a3a3'); tx(g, 'HANDWRITTEN WORK ONLY.  No AI tools.', 154, CY + 292, '700 28px Inter, Arial', '#a3212b'); tx(g, 'Upload a photo or PDF of your own handwritten work.', 154, CY + 328, '500 22px Inter, Arial', '#7a3a40');
    rr(g, 130, CY + 372, 760, 392, 10, '#fafafa', '#d9dae0'); g.fillStyle = '#eceef2'; g.fillRect(131, CY + 373, 758, 52); tx(g, 'Question 1', 152, CY + 408, '600 24px Inter, Arial'); tx(g, '5 pts', 820, CY + 408, '500 20px Inter, Arial', '#6a6b72');
    tx(g, 'A frost destroys half of the orange crop. Show the effect on', 152, CY + 462, '500 22px Inter, Arial', '#33343a'); tx(g, 'the market for oranges and explain.', 152, CY + 494, '500 22px Inter, Arial', '#33343a');
    g.fillStyle = '#eceef2'; g.fillRect(131, CY + 540, 758, 52); tx(g, 'Question 2', 152, CY + 575, '600 24px Inter, Arial');
    tx(g, 'Two firms each pick a High or Low price. Find the Nash equilibrium.', 152, CY + 630, '500 22px Inter, Arial', '#33343a');
    rr(g, 940, CY + 110, 380, 500, 10, '#ffffff', '#d9dae0'); g.drawImage(blank, 956, CY + 126, 348, 450); tx(g, 'Problem-Set-7.pdf', 956, CY + 600, '500 20px Inter, Arial', '#55565c');
    if (spin >= 0) { rr(g, 1010, CY + 420, 330, 210, 16, '#fbfaf6', 'rgba(0,0,0,.25)', 3); g.drawImage(icon, 1030, CY + 438, 44, 44); tx(g, 'Scribe', 1084, CY + 472, '32px Georgia, serif');
      g.strokeStyle = RED; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(1175, CY + 556, 30, spin * 9, spin * 9 + 4.4); g.stroke(); }
  }
  function drawGrade(g) {
    chrome(g, 0, 'classhub.edu/courses/econ-101/assignments/7/submissions'); lmsShell(g, 'ECON 101   ›   Grades   ›   Problem Set 7');
    tx(g, 'Score for this attempt: ', 130, CY + 150, '500 36px Inter, Arial'); g.font = '500 36px Inter, Arial'; const w0 = g.measureText('Score for this attempt: ').width;
    tx(g, '10', 130 + w0, CY + 150, '700 44px Inter, Arial'); g.font = '700 44px Inter, Arial'; const w1 = g.measureText('10').width; tx(g, ' out of 10', 130 + w0 + w1, CY + 150, '500 36px Inter, Arial');
    tx(g, 'Submitted Nov 18 at 3:19pm', 130, CY + 208, '500 34px Inter, Arial');
    tx(g, 'This attempt took ', 130, CY + 266, '500 34px Inter, Arial'); g.font = '500 34px Inter, Arial'; const w2 = g.measureText('This attempt took ').width, w3 = g.measureText('1 minute.').width;
    g.fillStyle = '#b9d2ff'; g.fillRect(130 + w2 - 3, CY + 232, w3 + 6, 44); tx(g, '1 minute.', 130 + w2, CY + 266, '500 34px Inter, Arial');
    rr(g, 130, CY + 300, 330, 54, 27, '#e4f4e6'); tx(g, 'Handwritten work  ✓', 156, CY + 337, '600 26px Inter, Arial', '#23763a');
    rr(g, 130, CY + 392, 900, 400, 10, '#fafafa', '#d9dae0'); g.fillStyle = '#eceef2'; g.fillRect(131, CY + 393, 898, 56); tx(g, 'Question 1', 156, CY + 432, '600 30px Inter, Arial'); tx(g, '5 / 5 pts', 900, CY + 432, '500 24px Inter, Arial', '#23763a');
    tx(g, 'A frost destroys half of the orange crop. Show the effect on', 156, CY + 500, '500 26px Inter, Arial', '#33343a'); tx(g, 'the market for oranges and explain.', 156, CY + 538, '500 26px Inter, Arial', '#33343a');
    g.drawImage(full, 560, CY + 566, 300, 388); rr(g, 1080, CY + 110, 250, 330, 10, '#fff', '#d9dae0'); g.drawImage(full, 1092, CY + 122, 226, 292);
  }
  const scrT = ctex(SW, SH, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, SW, SH); });
  let scrKey = '';
  function drawTarget(t) {
    const g = scrT.canvas.getContext('2d');
    if (t >= K.cut) { if (scrKey !== 'grade') { scrKey = 'grade'; drawGrade(g); scrT.needsUpdate = true; } return; }
    if (t < K.toScribe) { const sp = t < K.spinner ? -1 : t - K.spinner, k2 = 'a' + Math.round(sp * 30); if (k2 !== scrKey) { scrKey = k2; drawAssign(g, sp); scrT.needsUpdate = true; } return; }
    const p = sheet.total * u01(t, K.write0, K.write1), mode = t < K.write0 ? 'solve' : t < K.done ? 'write' : 'done', sk = u01(t, K.toScribe, K.write0 - 0.08), k2 = mode + Math.round(p * 4) + Math.round(sk * 30) + (t > K.click ? 'c' : '');
    if (k2 === scrKey) return; scrKey = k2;
    const tip = sheet.draw(mode === 'solve' ? 0 : mode === 'done' ? sheet.total + 1 : p);
    chrome(g, 1, 'tryscribe.ink'); g.fillStyle = '#f3f1eb'; g.fillRect(0, CY, SW, SH - CY);
    g.drawImage(icon, 40, CY + 16, 50, 50); tx(g, 'Scribe', 102, CY + 56, '38px Georgia, serif'); g.fillStyle = RED; g.beginPath(); g.arc(SW - 60, CY + 42, 26, 0, 7); g.fill(); tx(g, 'J', SW - 60, CY + 52, '600 28px Inter, Arial', '#fff', 'center');
    const PX = 790, PY = CY + 84, PW2 = 548, PH2 = Math.round(548 * sheet.h / sheet.w);   // the page (it runs off the bottom of the screen, like a document does)
    rr(g, PX - 5, PY - 5, PW2 + 10, PH2 + 10, 6, '#fff'); g.drawImage(sheet.canvas, PX, PY, PW2, PH2); g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 2; g.strokeRect(PX, PY, PW2, PH2);
    if (mode === 'write' && p > 0.02) g.drawImage(nib, PX + tip[0] * PW2 / sheet.w - 6, PY + tip[1] * PH2 / sheet.h - 58, 64, 64);
    const RX = 150; tx(g, 'ECONOMICS · PROBLEM SET 7', RX, CY + 150, '700 22px Inter, Arial', RED);
    if (mode === 'solve') { tx(g, sk < 0.95 ? `Solving… ${Math.min(2, Math.floor(sk * 2.4))}/2` : 'Both solved.', RX, CY + 214, '46px Georgia, serif');
      for (let i = 0; i < 2; i++) { const dn = sk * 2.4 > i + 1; rr(g, RX + i * 150, CY + 250, 130, 130, 16, dn ? '#2f9e5b' : '#e3ddd0'); tx(g, dn ? '✓' : String(i + 1), RX + i * 150 + 65, CY + 334, '600 54px Inter, Arial', dn ? '#fff' : '#8a8578', 'center'); } }
    else { tx(g, mode === 'done' ? 'Done.' : 'Writing it in', RX, CY + 214, '46px Georgia, serif'); if (mode !== 'done') tx(g, 'your handwriting…', RX, CY + 270, '46px Georgia, serif');
      tx(g, 'Handwriting', RX, CY + 350, '500 26px Inter, Arial', '#6b665c'); tx(g, "Jess's hand", RX + 190, CY + 350, '600 26px Inter, Arial');
      tx(g, 'Ink', RX, CY + 400, '500 26px Inter, Arial', '#6b665c'); g.fillStyle = '#26346b'; g.beginPath(); g.arc(RX + 202, CY + 391, 13, 0, 7); g.fill(); tx(g, 'Ballpoint · navy', RX + 226, CY + 400, '500 26px Inter, Arial', '#6b665c');
      if (mode === 'write') { tx(g, 'Pause', RX, CY + 500, '600 30px Inter, Arial', '#3a3a3a'); rr(g, RX + 130, CY + 462, 220, 58, 29, RED); tx(g, 'Finish now', RX + 240, CY + 501, '600 28px Inter, Arial', '#fff', 'center'); }
      else { const pr = t > K.click; tx(g, 'Shuffle', RX, CY + 500, '600 30px Inter, Arial', '#3a3a3a'); tx(g, 'Replay', RX + 150, CY + 500, '600 30px Inter, Arial', '#3a3a3a');
        rr(g, RX, CY + 540, 420, 84, 16, pr ? '#5a0e14' : RED); tx(g, 'Download PDF', RX + 210, CY + 594, '600 32px Inter, Arial', '#fff', 'center');
        if (pr) { rr(g, RX, CY + 650, 420, 60, 12, '#e4f4e6'); tx(g, 'Problem-Set-7.pdf  ·  downloaded', RX + 22, CY + 689, '600 22px Inter, Arial', '#23763a'); }
        const cx = RX + 250, cy = CY + 590; g.fillStyle = '#111'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + 22, cy + 22); g.lineTo(cx + 9, cy + 23); g.lineTo(cx + 2, cy + 34); g.closePath(); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); } }
    scrT.needsUpdate = true;
  }
  const mineT = ctex(SW, SH, (g) => { drawAssign(g, -1); });
  const stockT = [0, 1, 2].map((k) => ctex(720, 450, (g, w, h) => { g.fillStyle = ['#ffffff', '#1f2430', '#f7f3e8'][k]; g.fillRect(0, 0, w, h); g.fillStyle = ['#dfe1e6', '#2c3342', '#e6dfcf'][k]; g.fillRect(0, 0, w, 44);
    const R = rng(7 + k); g.fillStyle = k === 1 ? '#8fa3c8' : '#4a4b52'; for (let i = 0; i < 12; i++) g.fillRect(60, 80 + i * 28, 200 + R() * 380, k === 1 ? 6 : 8); if (k === 0) { g.fillStyle = '#c9d8f5'; g.fillRect(420, 90, 240, 150); } }));
  const keysT = ctex(540, 220, (g, w, h) => { g.fillStyle = '#9da1aa'; g.fillRect(0, 0, w, h); g.fillStyle = '#17181c'; for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) g.fillRect(8 + c * 38 + (r % 2) * 6, 8 + r * 34, 32, 28); g.fillRect(150, 178, 240, 30); g.fillStyle = '#b6bac2'; g.fillRect(190, 214, 160, 6); });
  function makeLaptop(tex) {   // the student sits on its +z side: keyboard near, screen at the far (−z) edge facing +z
    const g = new THREE.Group(), shell = mat(0xb9bdc6, 0.45);
    mk(new THREE.BoxGeometry(0.31, 0.012, 0.215), shell, g, 0, 0.006, 0);
    const kb = mk(new THREE.PlaneGeometry(0.285, 0.115), new THREE.MeshBasicMaterial({ map: keysT }), g, 0, 0.0125, -0.03); kb.rotation.x = -PI / 2;
    const hinge = new THREE.Group(); hinge.position.set(0, 0.012, -0.105); hinge.rotation.x = -0.3; g.add(hinge);
    mk(new THREE.BoxGeometry(0.31, 0.2, 0.006), shell, hinge, 0, 0.1, -0.003);
    mk(new THREE.PlaneGeometry(0.298, 0.19), new THREE.MeshBasicMaterial({ color: 0x0d0d10 }), hinge, 0, 0.1, 0.0004);
    const disp = mk(new THREE.PlaneGeometry(0.285, 0.178), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), hinge, 0, 0.102, 0.0008);
    return { g, disp };
  }

  // ---------------------------------------------------------------- desks, chairs, students
  const deskY = (r) => TIER(r) + 0.74;
  for (let r = 0; r < NROW; r++) {
    mk(new THREE.BoxGeometry(HALF * 2 - 0.3, 0.035, 0.42), darkM, root, 0, deskY(r) - 0.0175, rowZ(r) - 0.47);
    if (r < NROW - 1) mk(new THREE.BoxGeometry(HALF * 2 - 0.3, 0.9, 0.03), woodM, root, 0, deskY(r) - 0.47, rowZ(r) - 0.67);
    else mk(new THREE.BoxGeometry(HALF * 2 - 0.3, 0.72, 0.03), woodM, root, 0, deskY(r) - 0.38, rowZ(r) - 0.67);
  }
  const R = rng(90), SKIN = [0xf1c7a0, 0xd9a878, 0x8d5a3c, 0xf6d7b8, 0xb9825a], HAIR = [0x2a1c14, 0x4a2f1c, 0x1a1a1e, 0x7a4a26, 0x8a8f98], TOP = [0xf2efe6, 0x6a7fa8, 0x2f4f3a, 0xa33a3a, 0x3a3a44, 0xd9b84a, 0x7a5aa8];
  const students = [];
  function seat(r, x, o = {}) {
    const car = new THREE.Group(); car.position.set(x, TIER(r), rowZ(r) + 0.02); root.add(car);
    mk(new THREE.BoxGeometry(0.46, 0.05, 0.42), chairM, car, 0, 0.4, 0.04); mk(new THREE.BoxGeometry(0.46, 0.5, 0.05), chairM, car, 0, 0.68, 0.27);
    const rig = makePerson({ skin: o.skin ?? SKIN[Math.floor(R() * SKIN.length)], top: o.top ?? TOP[Math.floor(R() * TOP.length)], pants: 0x2b3440, hair: o.hair ?? HAIR[Math.floor(R() * HAIR.length)], hairStyle: o.hairStyle ?? ['bob', 'short', 'messy'][Math.floor(R() * 3)] });
    car.add(rig.root);
    const st = { rig, car, r, x, ph: R() * 6, type: o.type ?? R() > 0.25, lap: null };
    if (o.laptop !== false && (o.laptop || R() > 0.3)) { const L = makeLaptop(o.tex ?? stockT[Math.floor(R() * 3)]); L.g.position.set(x + (o.lx ?? 0), deskY(r), rowZ(r) - 0.44); L.g.rotation.y = o.lr ?? (R() - 0.5) * 0.16; root.add(L.g); st.lap = L; }
    students.push(st); return st;
  }
  // row 1: the classmate (blonde, a bun), the filmer looks past her right shoulder; row 2: the student in white at the right
  const jess = seat(1, -0.12, { hair: 0xe0b94e, hairStyle: 'bob', top: 0x8fa58a, skin: 0xf3d2b4, laptop: true, tex: scrT, lx: 0.32, lr: 0.14, type: true });
  jess.lap.g.position.z += 0.04;
  // Her hands on the keys are their own little props on the laptop (a film cheat: seated where the lens can see past her shoulder, the
  // toy rig's arms can't reach a laptop 30 cm to her right; the sleeves run back toward her and leave the frame at its lower-left).
  const typing = [-1, 1].map((sd) => { const h = new THREE.Group(), skin = jess.rig.mats.skin, sleeve = jess.rig.mats.top; jess.lap.g.add(h);
    h.position.set(sd < 0 ? -0.062 : 0.05, 0.03, sd < 0 ? -0.012 : -0.004); h.rotation.y = sd < 0 ? -0.5 : -0.32;
    const palm = mk(new THREE.SphereGeometry(0.04, 16, 12), skin, h, 0, 0, 0.012); palm.scale.set(1, 0.42, 1.15);
    for (let f = 0; f < 4; f++) { const fg = mk(new THREE.CapsuleGeometry(0.0075, 0.03, 4, 8), skin, h, -0.026 + f * 0.0175, -0.004, -0.045 - (f === 1 || f === 2 ? 0.006 : 0)); fg.rotation.x = PI / 2 - 0.35; }
    const th = mk(new THREE.CapsuleGeometry(0.008, 0.024, 4, 8), skin, h, sd < 0 ? 0.04 : -0.04, -0.004, -0.012); th.rotation.set(PI / 2, 0, sd < 0 ? -0.7 : 0.7);
    const arm = mk(new THREE.CapsuleGeometry(0.031, 0.26, 6, 12), sleeve, h, 0, 0.004, 0.2); arm.rotation.x = PI / 2 - 0.06;
    return h; });
  { const bun = mk(new THREE.SphereGeometry(0.075, 16, 12), jess.rig.mats.hair, jess.rig.headG, 0, 0.2, -0.13); bun.scale.set(1, 0.9, 1); }
  for (const x of [-3.3, -2.5, -1.7, -0.9, 1.55, 2.3, 3.1]) if (R() > 0.12) seat(1, x + (R() - 0.5) * 0.12);
  seat(2, 1.2, { hair: 0x1c1512, hairStyle: 'short', top: 0xf4f2ec, laptop: true, lx: -0.05 });
  for (const x of [-3.4, -2.6, -1.9, -1.1, -0.3, 2.0, 2.8, 3.5]) if (R() > 0.15) seat(2, x + (R() - 0.5) * 0.12);
  for (const r of [3, 4]) for (let x = -3.5; x <= 3.5; x += 0.78) if (R() > 0.22) seat(r, x + (R() - 0.5) * 0.14);
  // the filmer's own desk: their laptop at the bottom of the frame
  const mine = makeLaptop(mineT); mine.g.position.set(0.86, deskY(0), rowZ(0) - 0.44); mine.g.rotation.y = -0.06; root.add(mine.g);
  const JA = { sx: -0.5, sz: 0.1, el: -0.9, tw: 0.3 };
  function poseStudents(t) {
    typing.forEach((h, i) => { h.position.y = 0.03 + 0.004 * Math.max(0, Math.sin(t * 13 + i * 2.1)) + 0.002 * Math.sin(t * 7.3 + i); h.rotation.z = 0.05 * Math.sin(t * 6.1 + i * 1.7); });
    for (const s of students) {
      const ty = s.type ? 0.05 * Math.sin(t * 9 + s.ph) : 0, nod = 0.04 * Math.sin(t * 0.9 + s.ph);
      applyPose(s.rig, { ...basePose(), x: 0, z: 0, rotY: PI, y: -0.375, footFwd: 0.42, lean: s === jess ? 0.2 : 0.12, headPitch: (s.lap ? 0.22 : -0.05) + nod, headYaw: 0.1 * Math.sin(t * 0.5 + s.ph * 2),
        armA: s === jess ? { sx: JA.sx + ty * 0.5, sz: JA.sz, el: JA.el - ty, twist: JA.tw } : { sx: -0.62 + ty, sz: 0.06, el: -1.0 - ty, twist: -0.25 },
        armB: s === jess ? { sx: JA.sx - ty * 0.5, sz: JA.sz, el: JA.el + ty, twist: -JA.tw } : { sx: -0.62 - ty, sz: 0.06, el: -1.0 + ty, twist: 0.25 } });
    }
  }

  // ---------------------------------------------------------------- Vex, the professor
  const body = await shadeBody('/videos/054-goth-tutor/vex-body2.png');
  const VEX = await makeVroid('/videos/054-goth-tutor/vex.vrm', { textures: { Body_00_SKIN: body }, bust: 1.22, thigh: 1.4, calf: 1.15, head: 1.08, eyes: 1.24 });
  const GOTH = dressGoth(VEX); scene.add(VEX.root);
  await dressTeacher(VEX, body); teacherLook(VEX, GOTH);   // the professor wears 089's teacher outfit (user, Nov 18: "instead of bikini")
  const BUST = VEX.springs.filter((sp) => sp.name === 'Bust').map((sp) => ({ n: sp.js[0].n, p0: sp.js[0].n.position.clone() }));
  const qPerk = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.26, 0, 0));
  const perk = () => { for (const b of BUST) { b.n.quaternion.multiply(qPerk); b.n.position.copy(b.p0); b.n.position.y += 0.014; b.n.scale.set(1.2, 1.13, 1.18); } VEX.root.updateMatrixWorld(true); };
  const lips = (t) => { const w = story.words.find((x) => t >= x.t0 && t < x.t1 - 0.03); if (!w) return { mouth: 0 }; const v = (w.w.toLowerCase().match(/[aeiouy]/g) || ['a']).map((c) => (c === 'y' ? 'i' : c)), u = clamp((t - w.t0) / Math.max(0.08, w.t1 - w.t0 - 0.03)) * v.length, i = Math.min(v.length - 1, Math.floor(u)); return { mouth: 0.25 + 0.6 * Math.sin(Math.PI * (u - i)), vowel: v[i] }; };
  const VZ = FRONT_Z + 0.5;
  function poseVex(t) {
    const p = lerp(0.5, 1, u01(t, 0.0, 2.3)); drawBoard(p);
    const pen = boardPt(penPx[0], penPx[1]), turn = ease(u01(t, K.turn0, K.turn1)), rotY = PI * (1 - turn), x = lerp(pen.x - 0.3, 0.55, turn);
    const base = { x, z: VZ, y: 0, rotY, sway: 0.08, ...lips(t), face: { relaxed: 0.14, angry: 0.12, blink: ((t + 0.4) % 3.4) < 0.12 ? 1 : 0.03 } };
    if (turn < 0.5) {   // writing: the right arm reaches for the chalk point (two passes: measure the shoulder, then aim)
      VEX.update(t, { ...base, pose: 'hip' }); VEX.root.updateMatrixWorld(true);
      const sh = VEX.bpos('rightUpperArm'), d = pen.clone().add(V(0, 0.02 * Math.sin(t * 14), 0.1)).sub(sh).normalize().applyAxisAngle(V(0, 1, 0), -rotY);
      const up = [d.x - 0.25, d.y - 0.15, d.z], lo = [d.x + 0.12, d.y + 0.25, d.z];
      VEX.update(t, { ...base, pose: 'hip', armR: [up, lo], hands: { R: 'point' }, nod: -0.12 });
    } else VEX.update(t, { ...base, pose: 'hip', tilt: 0.08, nod: -0.02, lean: 0.03 });
    perk();
  }

  // ---------------------------------------------------------------- the phone: one seat, the lens does the moving
  const CAM = V(0.62, TIER(0) + 1.33, 0.16);
  jess.lap.g.updateMatrixWorld(true);
  const scrPt = (u, v) => jess.lap.disp.localToWorld(V((u - 0.5) * 0.285, (0.5 - v) * 0.178, 0));
  const WIDE = V(0.05, 1.5, -6.2), PROF = () => V(VEX.root.position.x + 0.05, 1.72, FRONT_Z), SCRC = scrPt(0.56, 0.62), PAGE = scrPt(0.725, 0.5), KEYS = scrPt(0.52, 0.85);
  const mix = (a, b, k) => a.clone().lerp(b, k);
  function camAt(t) {
    const sway = V(0.012 * Math.sin(t * 1.9) + 0.006 * Math.sin(t * 5.3), 0.01 * Math.sin(t * 2.3 + 1) + 0.005 * Math.sin(t * 6.1), 0);
    if (t >= K.cut) { const k = u01(t, K.cut, story.duration); return { pos: CAM.clone().add(V(-0.14, 0.05, -0.2)), look: scrPt(0.25 - 0.004 * k, 0.345).add(sway.multiplyScalar(0.25)), fov: 8.6, up: V(0.07, 1, 0).normalize() }; }
    let look, fov;
    if (t < K.zoomIn) { look = WIDE.clone(); fov = 58 - 2 * u01(t, 0, K.zoomIn); }
    else if (t < K.zoomOut) { const k = ease(u01(t, K.zoomIn, K.zoomHold)); look = mix(WIDE, PROF(), k); fov = lerp(56, 21, k) - 1.5 * u01(t, K.zoomHold, K.zoomOut); }
    else if (t < K.tilt) { const k = ease(u01(t, K.zoomOut, K.wide2)); look = mix(PROF(), WIDE, k); fov = lerp(19.5, 56, k); }
    else if (t < K.onLaptop) { const k = ease(u01(t, K.tilt, K.onLaptop)); look = mix(WIDE, KEYS, k); fov = lerp(56, 23, Math.pow(k, 1.3)); }
    else { const k = ease(u01(t, K.onLaptop, K.tight)), k2 = ease(u01(t, K.tight, K.cut)); look = mix(mix(KEYS, SCRC, k), PAGE, k2); fov = lerp(23, 13.2, k) - 4.0 * k2; }
    const sc = fov / 56; return { pos: CAM.clone(), look: look.add(sway.multiplyScalar(0.6 + 5 * sc)), fov, up: V(0.012 * Math.sin(t * 1.3), 1, 0).normalize() };
  }

  // ---------------------------------------------------------------- stickers (the reference's plain white captions with a black edge)
  const ui = document.getElementById('ui');
  const st = document.createElement('style'); st.textContent = `.tk { position: absolute; transform: translate(-50%, -50%); white-space: nowrap; color: #fff; font: 700 58px/1.1 Inter, 'Helvetica Neue', Arial, sans-serif;
    -webkit-text-stroke: 7px #000; paint-order: stroke fill; text-shadow: 0 3px 10px rgba(0,0,0,.45); }`; document.head.appendChild(st);
  const STK = [['No AI??', 0.5, 0.5, 0.04, K.onLaptop - 0.05], ['half the class is using it😭', 0.5, 0.775, K.onLaptop + 0.1, K.cut], ['100%🤦‍♀️', 0.74, 0.612, K.cut + 0.08, 1e9]]
    .map(([s, x, y, t0, t1]) => { const el = document.createElement('div'); el.className = 'tk'; el.textContent = s; el.style.left = `${x * 1080}px`; el.style.top = `${y * 1920}px`; ui.appendChild(el); return { el, t0, t1 }; });

  function update(t) {
    poseStudents(t); poseVex(t); drawTarget(t);
    const c = camAt(t);
    studio.camera.up.copy(c.up); studio.camera.near = 0.08; studio.camera.far = 60; studio.camera.updateProjectionMatrix();
    if (DBG) { const h = jess.rig.arms[0].hand.getWorldPosition(V()); Object.assign(c, DBG === 'side' ? { pos: V(h.x + 0.9, h.y + 0.25, h.z + 0.1), look: h, fov: 40 } : { pos: V(h.x, h.y + 0.9, h.z + 0.25), look: h, fov: 40 }, { up: V(0, 1, 0) }); }
    studio.setCamera(c.pos.toArray(), c.look.toArray(), c.fov, t, 0.0012);
    for (const s of STK) s.el.style.display = t >= s.t0 && t < s.t1 ? 'block' : 'none';
    void boing;
  }
  update(0);
  return { update };
}
