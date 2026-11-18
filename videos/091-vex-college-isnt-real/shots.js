// 091 — "college literally isn't real anymore" (Scribe lane, Vex UGC DUPE #5, smooth render, no music). User, Nov 18: "dupe this one…
// on one side they are doing some total brainrot, degenerate stuff while Scribe on the other hand does their homework instantly… dupe
// everything as close as possible… something really similar [to 090]".
// Reference (structure, staging and camera only; every drawing, line, screen and name here is ours):
// tiktok.com/@quizard.ai/video/7443184838179294495 (29.5M views, 875K likes, 103K saves, flagged as an ad; read Nov 18), 12.5 s, a phone
// held in the row behind a slouched student in a lecture hall, the room's own sound (the professor talking), three jump-zooms:
//   0–4 s      over his shoulder: his laptop (a video playing) and a phone propped beside it, the hall and its projector beyond;
//              text "college literally isn't real anymore😭"
//   4–7.4 s    closer: the laptop + the phone (the app recording the lecture)
//   7.4–9.5 s  closer: the laptop's screen (the app's notes writing themselves)
//   9.5–12.5 s tight on the notes; text "it's listening to the prof and taking notes…🫢"
// Ours: 090's hall and seat (the camera never moves, the phone's zoom does). Kyle slouches in headphones; the LEFT half of his laptop is
// brainrot (an endless runner over a slot machine, both made up), the phone beside it a vertical feed; the RIGHT half is Scribe solving
// his biology problem set and writing it in his handwriting (a Punnett square, a food chain, a cell: engine/build/subjects.js). Vex is
// the professor in the teacher outfit, heard from the front ("Eyes up here, baby. Mommy's talking." … "Handwritten only.").
// Scribe claims (README): solves the set, writes it on screen stroke by stroke in your own handwriting, biology with its figures, PDF out.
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
  const T = { two: W('lec', 'two'), ratio: W('lec', 'ratio'), easy: W('lec', 'easy'), eyes: W('eyes', 'eyes'), baby: W('eyes', 'baby'), mommys: W('eyes', 'mommys'), talking: W('eyes', 'talking'),
    dueB: B.due.t0, tonight: W('due', 'tonight'), handwritten: W('due', 'handwritten'), only: W('due', 'only') };
  const END = story.duration;
  // the take's clock: three jump-zooms from one seat (the reference's cuts at 32 %, 59 % and 76 %)
  const K = { b: T.easy - 0.12, c: T.talking - 0.1, d: T.tonight + 0.2, solve1: 1.15, write0: 1.3, write1: T.handwritten + 0.1, click: T.only + 0.15 };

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
    ['Bb × Bb', '1 BB : 2 Bb : 1 bb', '3 : 1'].forEach((s2, i) => g.fillText(s2, 1480, 110 + i * 84));
    g.fillStyle = 'rgba(244,242,232,.9)'; g.font = "700 92px 'Chalkduster', 'Bradley Hand', 'Marker Felt', cursive"; g.fillText('PS 6 DUE TONIGHT', 150, 170); g.font = "700 70px 'Chalkduster', 'Bradley Hand', 'Marker Felt', cursive"; g.fillText('HANDWRITTEN ONLY', 210, 290); g.fillRect(210, 310, 760, 7); }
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
  const crest = ctex(900, 420, (g, w, h) => { g.fillStyle = '#f4f2ec'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9a227'; g.font = '700 46px Georgia, serif'; g.fillText('MOONVALE', 40, 60);
    g.font = '500 30px Georgia, serif'; g.fillStyle = '#7a7466'; g.fillText('BIO 1  ·  Lecture 9  ·  Monohybrid crosses', 300, 58);
    g.strokeStyle = '#2b3a4a'; g.lineWidth = 5; const x0 = 130, y0 = 130, c2 = 110; g.strokeRect(x0, y0, 2 * c2, 2 * c2); g.beginPath(); g.moveTo(x0 + c2, y0); g.lineTo(x0 + c2, y0 + 2 * c2); g.moveTo(x0, y0 + c2); g.lineTo(x0 + 2 * c2, y0 + c2); g.stroke();
    g.fillStyle = '#2b3a4a'; g.font = '700 46px Georgia, serif'; g.textAlign = 'center'; [['B', x0 + c2 / 2, y0 - 16], ['b', x0 + 1.5 * c2, y0 - 16], ['B', x0 - 34, y0 + c2 / 2 + 16], ['b', x0 - 34, y0 + 1.5 * c2 + 16], ['BB', x0 + c2 / 2, y0 + c2 / 2 + 16], ['Bb', x0 + 1.5 * c2, y0 + c2 / 2 + 16], ['Bb', x0 + c2 / 2, y0 + 1.5 * c2 + 16], ['bb', x0 + 1.5 * c2, y0 + 1.5 * c2 + 16]].forEach(([s2, x, y]) => g.fillText(s2, x, y)); g.textAlign = 'left';
    g.font = '600 54px Georgia, serif'; g.fillText('Bb × Bb', 470, 190); g.font = '500 40px Georgia, serif'; g.fillStyle = '#7a3550'; g.fillText('3 black : 1 white', 470, 262); g.fillStyle = '#7a7466'; g.fillText('1 BB : 2 Bb : 1 bb', 470, 326); });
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
  const sheet = subjectSheet(G, 'biology', { name: 'Kyle', note: 'Due tonight, 11:59 PM  ·  HANDWRITTEN WORK ONLY' });
  sheet.draw(0, true);
  const SW = 1440, SH = 900, RED = '#9a1c25', INK = '#1d1d1f', SPLIT = 610, BAR = 44;
  const nib = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.translate(8, 56); g.rotate(-0.8); g.fillStyle = '#1a1b20'; g.fillRect(0, -7, 54, 14); g.fillStyle = '#e0b04a'; g.beginPath(); g.moveTo(0, -7); g.lineTo(-14, 0); g.lineTo(0, 7); g.fill(); return c; })();
  const rr = (g, x, y, w, h, r, f, s2, lw = 2) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (f) { g.fillStyle = f; g.fill(); } if (s2) { g.strokeStyle = s2; g.lineWidth = lw; g.stroke(); } };
  const tx = (g, s2, x, y, font, color = INK, align = 'left') => { g.font = font; g.fillStyle = color; g.textAlign = align; g.fillText(s2, x, y); g.textAlign = 'left'; };
  const hsh = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  /** brainrot, all made up: RAIL DASH (an endless runner) over MEGA SPIN (a slot machine that only takes) */
  function drawRot(g, t, x0, y0, w, h) {
    g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); g.translate(x0, y0);
    const hh = h * 0.5;
    // --- the runner: three rails to a vanishing point, sleepers rushing at us, a blocky kid hopping lanes, trains + coins
    let gr = g.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, '#ffb347'); gr.addColorStop(0.55, '#ff6f91'); gr.addColorStop(1, '#3a2a5a'); g.fillStyle = gr; g.fillRect(0, 0, w, hh);
    const vx = w / 2, vy = hh * 0.3, X = (lane, z) => vx + lane * (40 + 250 * z), Y = (z) => vy + (hh - vy) * z;
    g.fillStyle = '#5a4a6a'; g.beginPath(); g.moveTo(X(-1.6, 0), Y(0)); g.lineTo(X(1.6, 0), Y(0)); g.lineTo(X(1.6, 1), Y(1)); g.lineTo(X(-1.6, 1), Y(1)); g.fill();
    for (let i = 0; i < 12; i++) { const z = Math.pow(((i / 12 + t * 1.6) % 1), 2); g.strokeStyle = `rgba(30,20,50,${0.25 + 0.5 * z})`; g.lineWidth = 2 + 10 * z; g.beginPath(); g.moveTo(X(-1.6, z), Y(z)); g.lineTo(X(1.6, z), Y(z)); g.stroke(); }
    g.strokeStyle = '#d9d2e6'; g.lineWidth = 4; for (const l of [-1.5, -0.5, 0.5, 1.5]) { g.beginPath(); g.moveTo(X(l, 0), Y(0)); g.lineTo(X(l, 1), Y(1)); g.stroke(); }
    for (let i = 0; i < 5; i++) { const ph = (t * 0.9 + i * 0.37) % 1, z = ph * ph, lane = Math.floor(hsh(i + Math.floor(t * 0.9 + i * 0.37), 3) * 3) - 1, sz = 20 + 150 * z;
      if (i % 2) { g.fillStyle = ['#3fb6ff', '#ff5a5a', '#58d68d'][i % 3]; g.fillRect(X(lane, z) - sz * 0.6, Y(z) - sz * 1.3, sz * 1.2, sz * 1.3); g.fillStyle = '#fff6'; g.fillRect(X(lane, z) - sz * 0.42, Y(z) - sz * 1.1, sz * 0.84, sz * 0.4); }
      else { g.fillStyle = '#ffd43b'; g.beginPath(); g.arc(X(lane, z), Y(z) - sz * 0.5, sz * 0.22, 0, 7); g.fill(); g.strokeStyle = '#b8860b'; g.lineWidth = 3; g.stroke(); } }
    { const step = Math.floor(t / 0.62), lane = Math.floor(hsh(step, 9) * 3) - 1, prev = Math.floor(hsh(step - 1, 9) * 3) - 1, k = Math.min(1, (t / 0.62 - step) * 3.2), lx = prev + (lane - prev) * k, jump = Math.abs(Math.sin(t * 5.1)) * 30, px = X(lx, 0.86), py = Y(0.86) - jump, sw = Math.sin(t * 22) * 12;
      g.fillStyle = '#2b2b3a'; g.fillRect(px - 20 + sw * 0.5, py - 34, 14, 34); g.fillRect(px + 6 - sw * 0.5, py - 34, 14, 34); g.fillStyle = '#35c2ff'; g.fillRect(px - 26, py - 92, 52, 60); g.fillStyle = '#f1c7a0'; g.fillRect(px - 18, py - 126, 36, 34); g.fillStyle = '#ff4f6a'; g.fillRect(px - 20, py - 134, 40, 12); }
    tx(g, 'RAIL DASH', 18, 40, '900 34px Inter, Arial', '#fff'); tx(g, String(48210 + Math.floor(t * 937)).replace(/\B(?=(\d{3})+(?!\d))/g, ','), w - 18, 40, '900 34px Inter, Arial', '#ffd43b', 'right'); tx(g, `x${12 + Math.floor(t / 2)}`, w - 18, 78, '800 26px Inter, Arial', '#fff', 'right');
    // --- the slots: three reels, a near miss every spin, a balance that only goes down
    g.translate(0, hh); gr = g.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, '#2a0f4a'); gr.addColorStop(1, '#0f0a1e'); g.fillStyle = gr; g.fillRect(0, 0, w, hh);
    for (let i = 0; i < 16; i++) { g.fillStyle = (i + Math.floor(t * 6)) % 2 ? '#ffd43b' : '#ff4f6a'; g.beginPath(); g.arc(22 + i * (w - 44) / 15, 22, 8, 0, 7); g.fill(); }
    tx(g, 'MEGA SPIN', w / 2, 84, '900 54px Inter, Arial', '#ffd43b', 'center');
    const spin = Math.floor(t / 2.3), ph = (t / 2.3) % 1, SYM = ['7', 'BAR', '★', '7', '♦', '7'], rw = (w - 120) / 3;
    for (let r = 0; r < 3; r++) { const x = 40 + r * (rw + 20), stopAt = 0.45 + r * 0.16, rolling = ph < stopAt; rr(g, x, 112, rw, 190, 14, '#fbf7ee', '#ffd43b', 5);
      g.save(); g.beginPath(); g.rect(x, 112, rw, 190); g.clip(); const final = r < 2 ? '7' : SYM[1 + Math.floor(hsh(spin, 5) * 4)] === '7' ? 'BAR' : SYM[1 + Math.floor(hsh(spin, 5) * 4)];
      if (rolling) { for (let k = -1; k < 3; k++) { const yy = ((t * 9 + r * 0.37 + k / 3) % 1) * 300 + 60; g.globalAlpha = 0.55; tx(g, SYM[(k + r + Math.floor(t * 9)) % 6 < 0 ? 0 : (k + r + 6 + Math.floor(t * 9)) % 6], x + rw / 2, yy + 112 - 40, '900 86px Inter, Arial', '#7a2a2a', 'center'); g.globalAlpha = 1; } }
      else tx(g, final, x + rw / 2, 240, `900 ${final.length > 1 ? 62 : 100}px Inter, Arial`, final === '7' ? '#d21f3c' : '#2a2a3a', 'center');
      g.restore(); }
    const miss = ph > 0.8; if (miss) { rr(g, w / 2 - 190, 316, 380, 60, 30, '#ff4f6a'); tx(g, 'SO CLOSE!  SPIN AGAIN', w / 2, 357, '900 28px Inter, Arial', '#fff', 'center'); }
    tx(g, 'BALANCE', 40, 412, '700 22px Inter, Arial', '#b9a6e6'); tx(g, `$${Math.max(3, 212 - spin * 25 - Math.floor(ph * 25))}.00`, 160, 414, '900 34px Inter, Arial', '#ff6b6b'); rr(g, w - 250, 384, 210, 46, 23, (Math.floor(t * 3) % 2) ? '#ffd43b' : '#ffb000'); tx(g, 'DEPOSIT', w - 145, 417, '900 26px Inter, Arial', '#2a0f4a', 'center');
    g.restore();
  }
  const scrT = ctex(SW, SH, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, SW, SH); });
  const PX = 884, PW2 = 540, PY = BAR + 74, PH2 = Math.round(PW2 * sheet.h / sheet.w);   // the page, whole, on the Scribe half
  function drawLaptop(t) {
    const g = scrT.canvas.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.textBaseline = 'alphabetic'; scrT.needsUpdate = true;
    g.fillStyle = '#17171c'; g.fillRect(0, 0, SW, BAR); for (let i = 0; i < 3; i++) { g.fillStyle = ['#ee6a5f', '#f5bd4f', '#61c454'][i]; g.beginPath(); g.arc(22 + i * 22, 22, 7, 0, 7); g.fill(); }
    tx(g, 'rail dash + mega spin  (do not close)', 100, 30, '500 20px Inter, Arial', '#b9b9c6'); g.drawImage(icon, SPLIT + 16, 8, 28, 28); tx(g, 'Scribe', SPLIT + 54, 30, '500 20px Inter, Arial', '#e9e9ee');
    drawRot(g, t, 0, BAR, SPLIT, SH - BAR);
    // the other half: Scribe does the problem set
    const x0 = SPLIT; g.fillStyle = '#f3f1eb'; g.fillRect(x0, BAR, SW - x0, SH - BAR); g.fillStyle = '#17171c'; g.fillRect(x0 - 3, BAR, 6, SH - BAR);
    const mode = t < K.write0 ? 'solve' : t < K.write1 ? 'write' : 'done', p = sheet.total * u01(t, K.write0, K.write1), tip = sheet.draw(mode === 'solve' ? 0 : mode === 'done' ? sheet.total + 1 : p);
    g.drawImage(icon, x0 + 24, BAR + 14, 46, 46); tx(g, 'Scribe', x0 + 80, BAR + 50, '36px Georgia, serif');
    rr(g, PX - 5, PY - 5, PW2 + 10, PH2 + 10, 6, '#fff'); g.drawImage(sheet.canvas, PX, PY, PW2, PH2); g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 2; g.strokeRect(PX, PY, PW2, PH2);
    if (mode === 'write' && p > 0.02) g.drawImage(nib, PX + tip[0] * PW2 / sheet.w - 6, PY + tip[1] * PH2 / sheet.h - 58, 64, 64);
    const RX = x0 + 26; tx(g, 'BIOLOGY · PS 6', RX, BAR + 122, '700 19px Inter, Arial', RED);
    if (mode === 'solve') { const sk = u01(t, 0.15, K.solve1); tx(g, sk < 0.98 ? 'Solving…' : 'Solved.', RX, BAR + 178, '40px Georgia, serif'); for (let i = 0; i < 3; i++) { const dn = sk * 3.2 > i + 1; rr(g, RX + i * 76, BAR + 204, 64, 64, 12, dn ? '#2f9e5b' : '#e3ddd0'); tx(g, dn ? '✓' : String(i + 1), RX + i * 76 + 32, BAR + 248, '600 32px Inter, Arial', dn ? '#fff' : '#8a8578', 'center'); } }
    else { ['Writing it', 'in your', 'handwriting…'].forEach((s2, i) => tx(g, mode === 'done' ? ['Done.', '', ''][i] : s2, RX, BAR + 178 + i * 46, '38px Georgia, serif'));
      tx(g, 'Handwriting', RX, BAR + 340, '500 21px Inter, Arial', '#6b665c'); tx(g, "Kyle's hand", RX, BAR + 370, '600 24px Inter, Arial');
      tx(g, 'Ink', RX, BAR + 420, '500 21px Inter, Arial', '#6b665c'); g.fillStyle = '#26346b'; g.beginPath(); g.arc(RX + 12, BAR + 446, 11, 0, 7); g.fill(); tx(g, 'Ballpoint', RX + 32, BAR + 454, '500 22px Inter, Arial', '#6b665c');
      if (mode === 'write') { rr(g, RX, BAR + 500, 200, 54, 27, RED); tx(g, 'Finish now', RX + 100, BAR + 536, '600 25px Inter, Arial', '#fff', 'center'); }
      else { const pr = t > K.click; rr(g, RX, BAR + 500, 212, 64, 14, pr ? '#5a0e14' : RED); tx(g, 'Download PDF', RX + 106, BAR + 541, '600 25px Inter, Arial', '#fff', 'center'); if (pr) { rr(g, RX, BAR + 580, 212, 46, 10, '#e4f4e6'); tx(g, 'PS-6.pdf  ✓', RX + 16, BAR + 611, '600 21px Inter, Arial', '#23763a'); } } }
  }
  // his phone, propped beside the laptop: a vertical feed (a made-up clip of a cat that will not stop dancing)
  const phT = ctex(540, 1100, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 540, 1100); });
  function drawPhone(t) {
    const g = phT.canvas.getContext('2d'), w = 540, h = 1100; phT.needsUpdate = true; g.setTransform(1, 0, 0, 1, 0, 0);
    const hue = (t * 140) % 360, gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, `hsl(${hue},85%,55%)`); gr.addColorStop(1, `hsl(${(hue + 120) % 360},85%,45%)`); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) { g.fillStyle = `hsla(${(hue + i * 45) % 360},90%,70%,.5)`; g.beginPath(); g.moveTo(w / 2, 620); g.arc(w / 2, 620, 900, i * 0.785 + t * 1.2, i * 0.785 + t * 1.2 + 0.3); g.fill(); }
    const b = Math.abs(Math.sin(t * 9)) * 40, lean = Math.sin(t * 9) * 0.25; g.save(); g.translate(w / 2, 720 - b); g.rotate(lean);
    g.fillStyle = '#f4f4f4'; g.beginPath(); g.ellipse(0, 60, 110, 150, 0, 0, 7); g.fill(); g.beginPath(); g.arc(0, -130, 100, 0, 7); g.fill(); g.beginPath(); g.moveTo(-95, -170); g.lineTo(-70, -270); g.lineTo(-20, -205); g.fill(); g.beginPath(); g.moveTo(95, -170); g.lineTo(70, -270); g.lineTo(20, -205); g.fill();
    g.fillStyle = '#17171c'; g.beginPath(); g.arc(-36, -140, 13, 0, 7); g.arc(36, -140, 13, 0, 7); g.fill(); g.strokeStyle = '#17171c'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(0, -108, 22, 0.2, Math.PI - 0.2); g.stroke();
    g.strokeStyle = '#f4f4f4'; g.lineWidth = 34; g.beginPath(); g.moveTo(-90, 10); g.lineTo(-190, -60 + 80 * Math.sin(t * 18)); g.moveTo(90, 10); g.lineTo(190, -60 - 80 * Math.sin(t * 18)); g.stroke(); g.restore();
    g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 10; g.lineJoin = 'round'; g.font = '900 50px Inter, Arial'; g.textAlign = 'center'; for (const [s2, y] of [['POV: you said', 150], ["you'd lock in", 212]]) { g.strokeText(s2, w / 2, y); g.fillText(s2, w / 2, y); } g.textAlign = 'left';
    for (let i = 0; i < 3; i++) { const y = 620 + i * 130; g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(w - 62, y, 40, 0, 7); g.fill(); g.fillStyle = i ? '#fff' : '#ff3b5c'; g.beginPath(); if (i === 0) { g.arc(w - 74, y - 6, 14, 0, 7); g.arc(w - 50, y - 6, 14, 0, 7); g.moveTo(w - 88, y); g.lineTo(w - 62, y + 26); g.lineTo(w - 36, y); } else g.roundRect(w - 82, y - 16, 40, 30, 8); g.fill(); tx(g, ['2.1M', '48K', '9,402'][i], w - 62, y + 66, '700 22px Inter, Arial', '#fff', 'center'); }
    tx(g, '@ratking · original sound', 26, h - 96, '700 26px Inter, Arial', '#fff'); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, h - 44, w, 6); g.fillStyle = '#fff'; g.fillRect(0, h - 44, w * ((t * 0.21) % 1), 6);
  }
  const mineT = ctex(SW, SH, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, SW, SH); g.fillStyle = '#dfe1e6'; g.fillRect(0, 0, SW, 46); tx(g, 'BIO 1 · Lecture 9 notes', 120, 140, '600 50px Inter, Arial'); g.fillStyle = '#4a4b52'; for (let i = 0; i < 9; i++) g.fillRect(120, 200 + i * 56, 500 + hsh(i, 1) * 600, 12); });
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
  // row 1: Kyle (white hoodie, headphones on, sliding down his chair); the filmer looks past his right shoulder at his laptop + phone
  const jess = seat(1, -0.02, { hair: 0x1c1512, hairStyle: 'messy', top: 0xf4f2ec, skin: 0xe7b98f, laptop: true, tex: scrT, lx: 0.22, lr: 0.14, type: false });
  jess.lap.g.position.z += 0.04;
  { const hg = jess.rig.headG, dk = mat(0x1b1b20, 0.5), band = mk(new THREE.TorusGeometry(0.2, 0.016, 8, 24, PI), dk, hg, 0, 0.04, 0); band.rotation.y = 0;
    for (const sx of [-1, 1]) { const cup = mk(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 18), dk, hg, sx * 0.2, 0.02, 0); cup.rotation.z = PI / 2; mk(new THREE.CylinderGeometry(0.045, 0.045, 0.012, 18), mat(0xff4f6a, 0.5), cup, 0, sx * 0.03, 0); }
    const hood = mk(new THREE.SphereGeometry(0.13, 16, 12), jess.rig.mats.top, hg, 0, -0.17, -0.1); hood.scale.set(1.35, 0.7, 1); }
  const phone = new THREE.Group(); root.add(phone); phone.position.set(-0.02 + 0.22 + 0.225, deskY(1) + 0.004, rowZ(1) - 0.46); phone.rotation.y = -0.3;
  { const lean = new THREE.Group(); lean.rotation.x = -0.32; phone.add(lean); mk(new THREE.BoxGeometry(0.076, 0.158, 0.009), mat(0x15151a, 0.4), lean, 0, 0.079, 0);
    phone.disp = mk(new THREE.PlaneGeometry(0.07, 0.07 * 1100 / 540), new THREE.MeshBasicMaterial({ map: phT, toneMapped: false }), lean, 0, 0.079, 0.0048);
    const st2 = mk(new THREE.BoxGeometry(0.05, 0.07, 0.01), mat(0x2a2a30, 0.6), phone, 0, 0.03, -0.045); st2.rotation.x = 0.5; }
  for (const x of [-3.3, -2.5, -1.7, -0.9, 1.55, 2.3, 3.1]) if (R() > 0.12) seat(1, x + (R() - 0.5) * 0.12);
  seat(2, 1.2, { hair: 0x1c1512, hairStyle: 'short', top: 0xf4f2ec, laptop: true, lx: -0.05 });
  for (const x of [-3.4, -2.6, -1.9, -1.1, -0.3, 2.0, 2.8, 3.5]) if (R() > 0.15) seat(2, x + (R() - 0.5) * 0.12);
  for (const r of [3, 4]) for (let x = -3.5; x <= 3.5; x += 0.78) if (R() > 0.22) seat(r, x + (R() - 0.5) * 0.14);
  // the filmer's own desk: their laptop at the bottom of the frame
  const mine = makeLaptop(mineT); mine.g.position.set(0.86, deskY(0), rowZ(0) - 0.44); mine.g.rotation.y = -0.06; root.add(mine.g);
  function poseStudents(t) {
    for (const s of students) {
      const ty = s.type ? 0.05 * Math.sin(t * 9 + s.ph) : 0, nod = 0.04 * Math.sin(t * 0.9 + s.ph);
      applyPose(s.rig, { ...basePose(), x: 0, z: 0, rotY: PI, y: s === jess ? -0.43 : -0.375, footFwd: s === jess ? 0.6 : 0.42, lean: s === jess ? -0.2 : 0.12, headPitch: s === jess ? 0.3 + 0.03 * Math.sin(t * 9) : (s.lap ? 0.22 : -0.05) + nod, headYaw: s === jess ? 0.16 : 0.1 * Math.sin(t * 0.5 + s.ph * 2),
        armA: s === jess ? { sx: -0.25, sz: 0.1, el: -0.75, twist: 0.4 } : { sx: -0.62 + ty, sz: 0.06, el: -1.0 - ty, twist: -0.25 },
        armB: s === jess ? { sx: -0.25, sz: 0.1, el: -0.75, twist: -0.4 } : { sx: -0.62 - ty, sz: 0.06, el: -1.0 + ty, twist: 0.25 } });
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
    const pt = 1 - ease(u01(t, T.easy + 0.2, T.eyes - 0.05)), eye = ease(u01(t, T.eyes - 0.15, T.eyes + 0.2)) * (1 - ease(u01(t, T.dueB - 0.3, T.dueB + 0.1))), bd = ease(u01(t, T.tonight - 0.2, T.tonight + 0.2));
    const base = { x: 0.62, z: VZ, y: 0, rotY: 0.1 * pt - 0.5 * bd, sway: 0.08, ...lips(t), pose: 'hip', tilt: 0.06 + 0.08 * eye, nod: -0.04 - 0.1 * eye, lean: 0.03 + 0.05 * eye, face: { relaxed: 0.14, angry: 0.12 + 0.14 * eye, blink: ((t + 0.4) % 3.4) < 0.12 ? 1 : 0.03 } };
    const UPL = [[0.5, 0.74, -0.1], [0.44, 0.88, -0.14]], RESTL = [[0.62, -0.72, -0.18], [-0.72, -0.62, 0.22]], BRD = [[-0.5, 0.2, -0.6], [-0.45, 0.35, -0.8]];   // up at the slide (her left) · hand on her hip · back at the board
    const aL = UPL.map((d, i) => d.map((v, j) => lerp(RESTL[i][j], v, pt)));
    VEX.update(t, { ...base, armL: aL, armR: bd > 0.02 ? BRD.map((d, i) => d.map((v, j) => lerp([[-0.62, -0.72, -0.18], [0.72, -0.62, 0.22]][i][j], v, bd))) : undefined, hands: { L: pt > 0.5 ? 'point' : 'relax', R: bd > 0.5 ? 'point' : 'relax' } });
    perk();
  }

  // ---------------------------------------------------------------- the phone: one seat, the lens does the moving
  const CAM = V(0.62, TIER(0) + 1.33, 0.16);
  jess.lap.g.updateMatrixWorld(true);
  const scrPt = (u, v) => jess.lap.disp.localToWorld(V((u - 0.5) * 0.285, (0.5 - v) * 0.178, 0));
  phone.updateMatrixWorld(true);
  const WIDE = V(0.05, 1.5, -6.2), PHC = phone.disp.getWorldPosition(V()), SCRC = scrPt(0.62, 0.5), PAGE = scrPt((PX + PW2 / 2) / SW, (PY + PH2 * 0.42) / SH), OVER = scrPt(0.42, 0.3).lerp(WIDE, 0.1);
  const mix = (a, b, k) => a.clone().lerp(b, k);
  const SHOTS = [   // [t0, look0, look1, fov0, fov1]: the lens only (a phone's pinch-zoom between "cuts")
    [0, OVER, mix(OVER, scrPt(0.46, 0.42), 0.6), 64, 47], [K.b, mix(scrPt(0.55, 0.5), PHC, 0.36), mix(scrPt(0.55, 0.5), PHC, 0.3), 21.5, 19.8], [K.c, scrPt(0.5, 0.52), scrPt(0.53, 0.5), 17, 15.8], [K.d, scrPt((PX + PW2 / 2 + 6) / SW, (PY + PH2 * 0.4) / SH), scrPt((PX + PW2 / 2 + 6) / SW, (PY + PH2 * 0.46) / SH), 6.6, 6.35]];   // the page alone, edge to edge: at fov 8 the status column's cut-off words lined the left of the frame
  function camAt(t) {
    const sway = V(0.012 * Math.sin(t * 1.9) + 0.006 * Math.sin(t * 5.3), 0.01 * Math.sin(t * 2.3 + 1) + 0.005 * Math.sin(t * 6.1), 0);
    let i = 0; for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k][0]) i = k;
    const S0 = SHOTS[i], t1 = SHOTS[i + 1]?.[0] ?? END, u = u01(t, S0[0], t1); let look = mix(S0[1], S0[2], u), fov = lerp(S0[3], S0[4], u);
    if (i > 0) { const P = SHOTS[i - 1], k = ease(u01(t, S0[0], S0[0] + 0.2)); look = mix(P[2], look, k); fov = lerp(P[4], fov, k); }   // the jump: a fast pinch, not a hard cut
    const sc = fov / 56; return { pos: CAM.clone(), look: look.add(sway.multiplyScalar(fov < 10 ? 0.2 : 0.6 + 5 * sc)), fov, up: V(0.012 * Math.sin(t * 1.3), 1, 0).normalize() };
  }

  // ---------------------------------------------------------------- stickers (the reference's plain white captions with a black edge)
  const ui = document.getElementById('ui');
  const st = document.createElement('style'); st.textContent = `.tk { position: absolute; transform: translate(-50%, -50%); white-space: nowrap; color: #fff; font: 700 54px/1.14 Inter, 'Helvetica Neue', Arial, sans-serif; text-align: center;
    -webkit-text-stroke: 7px #000; paint-order: stroke fill; text-shadow: 0 3px 10px rgba(0,0,0,.45); }`; document.head.appendChild(st);
  const STK = [["college literally isn't real<br>anymore😭", 0.5, 0.69, 0.04, K.d - 0.04], ["it's doing his homework<br>in his handwriting…🫢", 0.5, 0.125, K.d + 0.1, 1e9]]
    .map(([s, x, y, t0, t1]) => { const el = document.createElement('div'); el.className = 'tk'; el.innerHTML = s; el.style.left = `${x * 1080}px`; el.style.top = `${y * 1920}px`; ui.appendChild(el); return { el, t0, t1 }; });

  function update(t) {
    poseStudents(t); poseVex(t); drawLaptop(t); drawPhone(t);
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
