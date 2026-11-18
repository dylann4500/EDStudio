// 094 — "Studying like I'm listening to juicy gossip" (Scribe lane, Vex UGC DUPE #6, smooth render, no music). User, Nov 18: "dupe
// this one… make it relevant for Scribe, and then mommy is the character, copy the same camera angles as in the video".
// Reference (structure, staging and camera only; every line, screen and drawing here is ours):
// tiktok.com/@astnstudies/video/7696974182285937950 (2.9M views, 373K likes, 72K saves; posted Oct 15 2026; read Nov 18), 40.5 s:
//   0–32.5 s    ONE fixed shot from a phone standing on his desk, in front of him on his right, low, looking up: he sits facing a
//               screen off frame-right, a notebook at the bottom-right corner, a pen in his hand. A dry AI tutor voice reads about
//               the nucleus; he raises a hand ("wait, wait"), asks for it "like the juiciest middle school gossip ever… and draw it
//               out", then listens with the pen held in both hands at his chin, reacts ("oh word"), lifts the pen, and from ~28.5 s
//               bends over the notebook and writes.
//   32.5–40.5   the screen filmed by hand, a slow push-in: a whiteboard, "The cell's group chat", a drawn cell with labels; the
//               keyboard under it; a sticker "lol thanks <app>". It ends mid-list (it loops).
//   all through a white sticker at the top "Studying like I'm listening to juicy gossip" and small white auto-captions.
// Ours, beat for beat, on 087/092's kit (her desk in the dorm room, the hold kit, the pen, the page): Vex in the teacher outfit at
// her desk, the same low desk camera; she reads Scribe's dry answer out loud, stops, types a FOLLOW-UP (Scribe README §Follow-ups: a
// prompt typed on the desk continues the assignment) and then reads the new page out loud as Scribe writes it; the last shot is her
// laptop filmed by hand: Scribe's desk writing "The cell's group chat" in her handwriting with a pen-drawn labelled cell (README
// §Biology: it draws the diagrams a solution needs). One voice (Scribe has no voice, so nothing on screen talks).
// CUT 2 (user, Nov 18: "fix the script a little bit and then also show the Scribe product earlier… make sure it actually fits Scribe
// more, even if it has to deviate a tiny bit from the original. Camera angle is nice."): the reel is now about HOMEWORK. Desk (she reads
// the dry answer Scribe wrote, "Wait, wait.") → at 6 s her LAPTOP: Scribe's desk with the homework page in her handwriting and the
// follow-up typed into the composer, sent, the waiting page → desk (she reads the gossip version, reacts, writes) → laptop (Scribe
// writes + draws it, Export PDF, "bio-homework-4.pdf · saved") → desk: "Mommy won't tell." The top sticker says "Doing homework…".
// Biology (general cell biology, any intro text): the nucleus holds the DNA and directs the cell; mitochondria make most of the
// cell's ATP; ribosomes build proteins; the Golgi apparatus modifies, sorts and packages them.
import * as THREE from 'three';
import { makeVroid, dressGoth } from '@engine/vroid.js';
import { dressTeacher, teacherLook } from '@engine/vexwear.js';
import { loadHand, loadImg, writeHand, penKit } from '@engine/build/scribe.js';
import { buildDorm, D as DD, makeTextbook, makeDeskLamp, makeMiniFridge } from '@engine/build/dorm.js';

const PI = Math.PI;
const DBG = '';
const SCAN = false;   // true: at build, pose every 0.2 s of the desk shot and log where an arm is inside her bust (user, Nov 18: "her arm going through her breast… make sure that doesn't happen")   // 'side' | 'front' | 'top': checks of her hands and the pen (set by hand for a still batch; never ship a render with it)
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

export async function build(studio, story) {
  const { scene } = studio;
  const B = story.beats, W = (b, w, n = 1) => { const hits = B[b].w.filter((x) => x[0] === w); if (hits.length < n) throw new Error(`no '${w}'#${n} in ${b}`); return hits[n - 1][1]; };
  const END = (b) => B[b].w[B[b].w.length - 1][2];
  const T = { controls: W('dry', 'controls'), wait1: W('wait', 'wait'), wait2: W('wait', 'wait', 2), scribe: W('ask', 'scribe'), rewrite: W('ask', 'rewrite'), homework: W('ask', 'homework'), gossip: W('ask', 'gossip'),
    and1: W('draw', 'and'), draw: W('draw', 'draw'), sees: W('draw', 'sees'),
    okay: W('tea', 'okay'), heres: W('tea', 'heres'), tea: W('tea', 'tea'), nuc: W('nucleus', 'nucleus'), she1: W('nucleus', 'she'), place: W('nucleus', 'place'), she2: W('nucleus', 'she', 3), dna: W('nucleus', 'dna'),
    tells: W('nucleus', 'tells'), doW: W('nucleus', 'do'), mm: W('word', 'mm'), would: W('word', 'would'),
    meanwhile: W('mito', 'meanwhile'), mito: W('mito', 'mitochondria'), work: W('mito', 'work'), keeping: W('mito', 'keeping'), alive: W('mito', 'alive'),
    ribo: W('ribo', 'ribosomes'), inW: W('ribo', 'in'), proteins: W('ribo', 'proteins'), day: W('ribo', 'day'), because2: W('ribo', 'because'),
    hw: W('done', 'homeworks'), done: W('done', 'done'), your: W('done', 'your'), handwriting: W('done', 'handwriting'), mommy: W('done', 'mommy'), tell: W('done', 'tell') };
  // cut 2 (user, Nov 18: "show the Scribe product earlier… make sure it actually fits Scribe more, even if it has to deviate a tiny bit
  // from the original. Camera angle is nice."): desk → SCREEN (she types the follow-up under the homework page Scribe wrote) → desk
  // (she reads the gossip version) → SCREEN (Scribe writes + draws it, Export PDF) → desk ("Mommy won't tell.")
  const CUT1 = T.scribe - 0.12, CUT1B = T.heres - 0.12, CUT3 = T.mommy - 0.14;   // "Okay." is said over Scribe's waiting page
  const CUT = T.inW - 0.12;          // the reference's own cut to the screen (at 80 % of its length)
  const SEND = END('draw') + 0.1;   // she hits Enter on the follow-up
  const PAGE_END = T.done + 0.3, PDF_TAP = T.your + 0.1;
  const inScreen = (t) => (t >= CUT1 && t < CUT1B) || (t >= CUT && t < CUT3);

  // ---------------------------------------------------------------- the dorm (073): Vex's goth room upstairs, evening
  const DM = buildDorm(studio), FY = DD.FY;
  scene.fog = null;
  DM.lights.hemi.color.set(0xd6c6f0);
  [['BIO 101', 0x3a8a4a], ['CHEM', 0x8a3a9a], ['CALC', 0xc8462a]].forEach(([tt, c], i) => { const b = makeTextbook(tt, c, { w: 0.4, h: 0.08, d: 0.3 }); const g = b.g || b; DM.ride(g, -1.55, -2.95, i * 0.085); g.rotation.y = 0.2 * (i - 1); });
  { const F = makeMiniFridge(); const g = F.g || F; DM.ride(g, 2.45, -3.1); }
  const toon = (c, x = {}) => new THREE.MeshToonMaterial({ color: c, ...x });
  const mk = (geo, mat, parent, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };

  // ---------------------------------------------------------------- handwriting + canvases
  const G = await loadHand('/videos/049-scribe-promo/hand.json'), icon = await loadImg('/videos/049-scribe-promo/scribe-icon.png');
  const INK = '#26346b', RED = '#9a1c25', CREAM = '#f3f1eb', INKT = '#1d1d1d';
  const rr = (g, x, y, w, h, r, f, s, lw = 2) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = lw; g.stroke(); } };
  const txt = (g, s, x, y, font, color = INKT, align = 'left') => { g.font = font; g.fillStyle = color; g.textAlign = align; g.fillText(s, x, y); g.textAlign = 'left'; };
  const ctex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; if (draw) draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.canvas = c; return t; };
  const keysT = ctex(540, 220, (g, w, h) => { g.fillStyle = '#9da1aa'; g.fillRect(0, 0, w, h); g.fillStyle = '#17181c'; for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) g.fillRect(8 + c * 38 + (r % 2) * 6, 8 + r * 34, 32, 28); g.fillRect(150, 178, 240, 30); });

  // a timed list of pen items (glyphs + strokes) written onto a canvas: [t0, t1, items]
  const wOf = (it) => (it.kind === 'p' ? it.w : 1);
  const tipOf = (it, f) => (it.kind === 'g' ? [it.x + it.w * f, it.y + it.h * 0.6] : it.pts[Math.min(it.pts.length - 1, Math.floor((it.pts.length - 1) * f))]);
  const drawItem = (g, it, f, bold, lineK = 1) => {
    if (it.kind === 'g') { g.save(); if (f < 1) { g.beginPath(); g.rect(it.x - 2, it.y - 4, (it.w + 4) * f, it.h + 8); g.clip(); } for (const [ox, oy] of bold) g.drawImage(it.c, it.x + ox, it.y + oy, it.w, it.h); g.restore(); return; }
    const P = it.pts, n = Math.max(2, Math.ceil(P.length * f));
    g.strokeStyle = INK; g.lineWidth = (it.line ?? 4.2) * lineK; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
    for (let k = 0; k < Math.min(n, P.length); k++) { const [x, y] = P[k]; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  };
  const timed = (list) => list.map(([t0, t1, items]) => ({ t0, t1, items, total: items.reduce((s, it) => s + wOf(it), 0) }));
  /** draws every group up to time t (when `g` is given) and returns the pen's state */
  function writeAt(groups, t, g, bold, lineK) {
    let tip = null, down = false;
    for (const gp of groups) { const fr = u01(t, gp.t0, gp.t1); if (fr <= 0) continue; const p = fr * gp.total; let acc = 0;
      for (const it of gp.items) { const wt = wOf(it); if (acc >= p) break; const f = Math.min(1, (p - acc) / wt); if (g) drawItem(g, it, f, bold, lineK); if (fr < 1) { tip = tipOf(it, f); down = true; } acc += wt; } }
    return { tip, down };
  }
  const keyOf = (groups, t) => groups.map((gp) => Math.round(u01(t, gp.t0, gp.t1) * 500)).join(',');

  // ---------------------------------------------------------------- her notebook page: a few lines already there, then what she jots down
  const PGW = 1100, PGH = 1450, PW = 0.2, PH = PW * PGH / PGW;
  const pg = document.createElement('canvas'); pg.width = PGW; pg.height = PGH; const pgx = pg.getContext('2d');
  const pgT = new THREE.CanvasTexture(pg); pgT.colorSpace = THREE.SRGBColorSpace; pgT.anisotropy = 16;
  const BOLD = [[0, 0], [0.9, 0], [0, 0.9], [-0.6, 0.4]], BOLD2 = [[0, 0], [0.6, 0.3]];
  const kit = penKit(G, 12, { line: 4.6 });
  const PRE = [...writeHand(G, 'bio hw', { x: 150, y: 230, u: 66, seed: 5 }), ...kit.line([140, 262], [470, 256]), ...writeHand(G, 'the cell', { x: 150, y: 400, u: 54, seed: 6 })];
  const NOTES = timed([
    [T.keeping + 0.55, T.ribo - 0.05, writeHand(G, 'mitochondria =', { x: 150, y: 620, u: 54, seed: 3 })],
    [T.ribo + 0.05, CUT + 0.1, writeHand(G, 'does all the work', { x: 150, y: 770, u: 54, seed: 9 })],
  ]);
  const printed = document.createElement('canvas'); printed.width = PGW; printed.height = PGH; { const g = printed.getContext('2d'); g.fillStyle = '#fbf9f2'; g.fillRect(0, 0, PGW, PGH); for (const it of PRE) drawItem(g, it, 1, BOLD); }
  let pgKey = '';
  function drawPaper(t) { const key = keyOf(NOTES, t), redraw = key !== pgKey; pgKey = key; if (redraw) pgx.drawImage(printed, 0, 0); const st = writeAt(NOTES, t, redraw ? pgx : null, BOLD, 1); if (redraw) pgT.needsUpdate = true; return st; }
  drawPaper(0);

  // ---------------------------------------------------------------- her laptop's screen: Scribe's desk, the follow-up's page being written
  const LW = 1440, LH = 900, SX = 130, SY = 164, SW = 1180, SHH = 672;
  const lapT = ctex(LW, LH);
  const PROMPT = 'rewrite it like the juiciest middle school gossip ever + draw it out';
  const scrBase = document.createElement('canvas'); scrBase.width = LW; scrBase.height = LH;
  { const g = scrBase.getContext('2d'); g.fillStyle = CREAM; g.fillRect(0, 0, LW, LH);
    g.drawImage(icon, 34, 12, 46, 46); txt(g, 'Scribe', 92, 48, '36px Georgia, serif'); g.fillStyle = RED; g.beginPath(); g.arc(LW - 52, 36, 24, 0, 7); g.fill(); txt(g, 'V', LW - 52, 46, '600 26px Inter, Arial', '#fff', 'center');
    g.fillStyle = 'rgba(0,0,0,.09)'; g.fillRect(0, 70, LW, 2);
    g.font = '500 25px Inter, Arial'; const bw = g.measureText(PROMPT).width + 48; rr(g, SX + SW - bw, 88, bw, 56, 28, '#e8e2d6'); txt(g, PROMPT, SX + SW - bw + 24, 125, '500 25px Inter, Arial', '#2a2a2a');
    g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(SX + 4, SY + 5, SW, LH); g.fillStyle = '#fffefb'; g.fillRect(SX, SY, SW, LH); g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 2; g.strokeRect(SX, SY, SW, LH); }
  const sk = penKit(G, 41, { u: 30, line: 4.4 });
  const CX = 600, CY = 372;   // the cell (sheet px)
  const arcPts = (cx, cy, rx, ry, a0, a1, n = 14) => { const P = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; P.push([cx + rx * Math.cos(a) + sk.J(1.5), cy + ry * Math.sin(a) + sk.J(1.5)]); } return P; };
  const zig = (x0, y0, x1, y1, n, amp) => { const P = [], dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L; for (let i = 0; i <= n; i++) { const s = (i % 2 ? 1 : -1) * amp; P.push([x0 + dx * i / n + nx * s, y0 + dy * i / n + ny * s]); } return P; };
  const note = (a, b, x, y, seed) => [...sk.text(a, x, y, { u: 25, seed }), ...(b ? sk.text(b, x, y + 42, { u: 25, seed: seed + 1 }) : [])];
  const PAGE = timed([
    [T.heres - 0.05, T.tea + 0.6, [...sk.text("The cell's group chat", 52, 78, { u: 50, seed: 2 }), ...sk.line([50, 104], [640, 98], { line: 3.6 })]],
    [T.tea + 0.65, T.nuc + 0.75, sk.ellipse(CX, CY, 240, 186, { n: 46, wob: 0.02 })],
    [T.nuc + 0.8, T.she1 + 0.35, [...sk.ellipse(CX - 30, CY + 6, 76, 72, { n: 30 }), ...sk.label('nucleus', [46, 196], [CX - 106, CY - 10], { u: 34, seed: 4 })]],
    [T.she1 + 0.4, T.place + 0.7, note('thinks she runs', 'the entire place', 46, 250, 6)],
    [T.dna - 0.35, T.tells + 0.4, [...sk.text('DNA', CX - 30, CY + 8, { u: 32, seed: 8, align: 'center', valign: 'middle' }), ...sk.poly([[CX - 74, CY - 70], [CX - 62, CY - 108], [CX - 46, CY - 80], [CX - 30, CY - 114], [CX - 14, CY - 80], [CX + 2, CY - 108], [CX + 14, CY - 70]], { line: 3.8 })]],
    [T.mito - 0.05, T.work - 0.25, [...sk.ellipse(CX + 132, CY - 78, 58, 28, { rot: -0.45, n: 24 }), { kind: 'p', pts: zig(CX + 92, CY - 60, CX + 172, CY - 98, 9, 9), w: 1.2, line: 3.4 }, ...sk.label('mitochondria', [880, 150], [CX + 186, CY - 96], { u: 34, seed: 10 })]],
    [T.work - 0.2, T.alive + 0.5, note('doing ALL', 'the actual work', 888, 204, 12)],
    [T.ribo - 0.15, T.inW - 0.05, [...[[-150, 96], [-128, 128], [-166, 134], [-112, 94], [-140, 160], [-104, 146], [-176, 104]].flatMap(([dx, dy]) => sk.dot(CX + dx, CY + dy, { r: 5 })), ...sk.label('ribosomes', [46, 452], [CX - 186, CY + 118], { u: 34, seed: 14 })]],
    [T.inW + 0.1, T.day + 0.45, note('in the corner making', 'proteins all day', 46, 506, 16)],
    [T.because2 - 0.1, T.because2 + 1.15, [...[0, 1, 2, 3].map((i) => ({ kind: 'p', pts: arcPts(CX + 126, CY + 150 - i * 17, 52 - i * 5, 26, PI * 0.12, PI * 0.88), w: 0.7, line: 3.8 })), ...sk.label('golgi', [920, 430], [CX + 186, CY + 132], { u: 34, seed: 18 })]],
    [T.because2 + 1.2, PAGE_END, note('packages', 'everything up', 920, 484, 20)],
  ]);
  const nib = (() => { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.translate(12, 84); g.rotate(-0.8); g.fillStyle = '#1a1b20'; g.fillRect(0, -10, 80, 20); g.fillStyle = '#e0b04a'; g.beginPath(); g.moveTo(0, -10); g.lineTo(-20, 0); g.lineTo(0, 10); g.fill(); return c; })();
  // round 1 on the desk: the homework page Scribe wrote from her scan (typed questions, the answers in her handwriting), and the composer.
  // A narrower column than the gossip page (AW of the 1440): the pushed-in lens shows ~80 % of the screen's width.
  const AX = 270, AW = 900, HWH = 700, hwBase = document.createElement('canvas'); hwBase.width = AW; hwBase.height = HWH;
  { const g = hwBase.getContext('2d'); g.fillStyle = '#fffefb'; g.fillRect(0, 0, AW, HWH); g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 2; g.strokeRect(1, 1, AW - 2, HWH - 2);
    txt(g, 'BIO 101  ·  HOMEWORK 4', 48, 60, '600 22px Inter, Arial', '#7a766e'); txt(g, 'Handwritten work only', AW - 48, 60, '500 22px Inter, Arial', '#7a766e', 'right'); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(48, 80, AW - 96, 2);
    txt(g, '3.  What does the nucleus do?', 48, 142, '500 34px Georgia, serif', '#16161a'); txt(g, '4.  What do mitochondria do?', 48, 474, '500 34px Georgia, serif', '#16161a');
    for (const it of [...sk.text("The nucleus contains the cell's", 54, 226, { u: 34, seed: 31 }), ...sk.text('genetic information and controls', 54, 306, { u: 34, seed: 32 }), ...sk.text("the cell's activities.", 54, 386, { u: 34, seed: 36 }),
      ...sk.text('Mitochondria make most of', 54, 558, { u: 34, seed: 33 }), ...sk.text("the cell's ATP.", 54, 638, { u: 34, seed: 34 })]) drawItem(g, it, 1, BOLD2, 1); }
  const WAITING = timed([[SEND + 0.55, SEND + 1.1, sk.text('Be patient', 150, 100, { u: 46, seed: 35 })]]);
  const PFONT = '500 40px Inter, Arial', PLINES = (() => { const g = lapT.canvas.getContext('2d'); g.font = PFONT; const out = ['']; for (const w of PROMPT.split(' ')) { const tryS = out[out.length - 1] ? out[out.length - 1] + ' ' + w : w; if (g.measureText(tryS).width > AW - 150 && out[out.length - 1]) out.push(w); else out[out.length - 1] = tryS; } return out; })();
  const typedN = (t) => (t >= SEND ? 0 : Math.floor(PROMPT.length * u01(t, T.rewrite - 0.15, SEND - 0.4)));
  const COMP_H = 96 + 50 * (PLINES.length - 1), COMP_Y = LH - 28 - COMP_H, CLIP_B = COMP_Y - 18;
  let scKey = '';
  function drawAsk(t) {
    const n = typedN(t), k = ease(u01(t, SEND + 0.08, SEND + 0.55)), caret = Math.floor(t * 2.6) % 2, press = t >= SEND - 0.02 && t < SEND + 0.16, key = `a${n}.${Math.round(k * 60)}.${keyOf(WAITING, t)}.${caret}.${press}`;
    if (key === scKey) return; scKey = key; const g = lapT.canvas.getContext('2d'), dy = -470 * k; g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = CREAM; g.fillRect(0, 0, LW, LH);
    g.save(); g.beginPath(); g.rect(0, 72, LW, CLIP_B - 72); g.clip();
    rr(g, AX + AW - 330, 86 + dy, 330, 58, 29, '#e8e2d6'); g.fillStyle = '#fffefb'; g.fillRect(AX + AW - 312, 96 + dy, 30, 38); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1.5; g.strokeRect(AX + AW - 312, 96 + dy, 30, 38); txt(g, 'Scanned pages  ·  1 page', AX + AW - 268, 124 + dy, '500 22px Inter, Arial', '#2a2a2a');
    g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(AX + 4, SY + dy + 5, AW, HWH); g.drawImage(hwBase, AX, SY + dy);
    if (k > 0) { const by = SY + dy + HWH + 26; g.globalAlpha = k; g.font = '500 25px Inter, Arial'; const bw = g.measureText(PROMPT).width + 48; rr(g, AX + AW - bw, by, bw, 56, 28, '#e8e2d6'); txt(g, PROMPT, AX + AW - bw + 24, by + 37, '500 25px Inter, Arial', '#2a2a2a'); g.globalAlpha = 1;
      const sy = by + 78; g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(AX + 4, sy + 5, AW, LH); g.fillStyle = '#fffefb'; g.fillRect(AX, sy, AW, LH); g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 2; g.strokeRect(AX, sy, AW, LH);
      if (t > SEND + 0.45) { g.drawImage(icon, AX + 60, sy + 48, 64, 64); g.save(); g.translate(AX, sy); writeAt(WAITING, t, g, BOLD2, 1); g.restore(); } }
    g.restore();
    g.fillStyle = CREAM; g.fillRect(0, 0, LW, 72); g.drawImage(icon, AX, 12, 46, 46); txt(g, 'Scribe', AX + 58, 48, '36px Georgia, serif'); g.fillStyle = RED; g.beginPath(); g.arc(AX + AW - 24, 36, 24, 0, 7); g.fill(); txt(g, 'V', AX + AW - 24, 46, '600 26px Inter, Arial', '#fff', 'center'); g.fillStyle = 'rgba(0,0,0,.09)'; g.fillRect(0, 70, LW, 2);
    rr(g, AX, COMP_Y, AW, COMP_H, 34, '#fff', n ? RED : 'rgba(0,0,0,.2)', n ? 3.5 : 2);
    if (n) { let left = n; g.font = PFONT; PLINES.forEach((ln, li) => { if (left <= 0) return; const str = ln.slice(0, left), y = COMP_Y + 62 + li * 50; txt(g, str, AX + 34, y, PFONT, '#1d1d1d'); g.font = PFONT; if (left <= ln.length + 1 && caret) { g.fillStyle = RED; g.fillRect(AX + 37 + g.measureText(str).width, y - 36, 3.5, 46); } left -= ln.length + 1; }); }
    else txt(g, 'Ask Scribe…', AX + 34, COMP_Y + 62, PFONT, '#a6a096');
    const bx = AX + AW - 56, byc = COMP_Y + COMP_H - 50; g.fillStyle = press ? '#5a0e14' : RED; g.beginPath(); g.arc(bx, byc, press ? 29 : 32, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx, byc + 14); g.lineTo(bx, byc - 14); g.moveTo(bx - 12, byc - 2); g.lineTo(bx, byc - 14); g.lineTo(bx + 12, byc - 2); g.stroke();
    lapT.needsUpdate = true;
  }
  function drawScreen(t) {
    if (t < CUT1B) return drawAsk(t);
    const st0 = writeAt(PAGE, t, null), done = t > PAGE_END, tap = t >= PDF_TAP, toast = Math.round(u01(t, PDF_TAP + 0.22, PDF_TAP + 0.5) * 10), key = keyOf(PAGE, t) + (st0.tip ? st0.tip.map((v) => Math.round(v)).join('.') : '') + (done ? 'd' : '') + (tap ? 't' + toast : '');
    if (key === scKey) return; scKey = key; const g = lapT.canvas.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(scrBase, 0, 0);
    g.save(); g.beginPath(); g.rect(SX, SY, SW, LH - SY); g.clip(); g.translate(SX, SY); const st = writeAt(PAGE, t, g, BOLD2, 1);
    if (st.tip) g.drawImage(nib, st.tip[0] - 6, st.tip[1] - 56, 62, 62); g.restore();
    g.fillStyle = CREAM; g.fillRect(0, LH - 62, LW, 62); g.fillStyle = 'rgba(0,0,0,.09)'; g.fillRect(0, LH - 62, LW, 2);
    txt(g, '1 page', SX + 10, LH - 22, '500 24px Inter, Arial', '#6a6a6a');
    if (!done) { txt(g, 'Pause', SX + 150, LH - 22, '600 25px Inter, Arial', '#3a3a3a'); rr(g, SX + 250, LH - 52, 170, 42, 21, RED); txt(g, 'Finish now', SX + 335, LH - 23, '600 24px Inter, Arial', '#fff', 'center'); }
    else { txt(g, 'Shuffle', SX + 150, LH - 22, '600 25px Inter, Arial', '#3a3a3a'); txt(g, 'Replay', SX + 270, LH - 22, '600 25px Inter, Arial', '#3a3a3a'); if (tap) rr(g, SX + 366, LH - 52, 170, 42, 21, t < PDF_TAP + 0.18 ? '#5a0e14' : RED); txt(g, 'Export PDF', SX + 380, LH - 22, '600 25px Inter, Arial', tap ? '#fff' : RED); }
    rr(g, SX + 620, LH - 54, SW - 620, 46, 23, '#fff', 'rgba(0,0,0,.16)'); txt(g, 'Ask Scribe…', SX + 646, LH - 23, '500 23px Inter, Arial', '#a6a096');
    if (tap && toast > 0) { g.globalAlpha = toast / 10; rr(g, SX + 250, LH - 134, 470, 58, 16, '#1d1d1d'); txt(g, 'bio-homework-4.pdf  ·  saved', SX + 485, LH - 96, '600 25px Inter, Arial', '#fff', 'center'); g.globalAlpha = 1; }
    lapT.needsUpdate = true;
  }

  // ---------------------------------------------------------------- Vex (067's look, the teacher outfit), her desk, the page, the laptop, the pen
  const body = await shadeBody('/videos/054-goth-tutor/vex-body2.png');
  const VEX = await makeVroid('/videos/054-goth-tutor/vex.vrm', { textures: { Body_00_SKIN: body }, bust: 1.22, thigh: 1.4, calf: 1.15, head: 1.08, eyes: 1.24 });
  const GOTH = dressGoth(VEX); scene.add(VEX.root); VEX.root.rotation.order = 'YXZ';
  await dressTeacher(VEX, body); teacherLook(VEX, GOTH);
  const BUST = VEX.springs.filter((sp) => sp.name === 'Bust').map((sp) => ({ n: sp.js[0].n, p0: sp.js[0].n.position.clone() }));
  const PERK = { lift: 0.26, up: 0.014, scale: [1.2, 1.13, 1.18] }, qPerk = new THREE.Quaternion().setFromEuler(new THREE.Euler(-PERK.lift, 0, 0));
  const perk = () => { for (const b of BUST) { b.n.quaternion.multiply(qPerk); b.n.position.copy(b.p0); b.n.position.y += PERK.up; b.n.scale.set(...PERK.scale); } VEX.root.updateMatrixWorld(true); };
  const fill = new THREE.PointLight(0xffdcc4, 1.0, 0, 1.6); scene.add(fill);
  const P0 = { x: 0.32, z: -1.5, y: FY, rotY: 0 };
  VEX.update(0, { ...P0 }); VEX.root.updateMatrixWorld(true);
  const headQ0i = VEX.H.head.getWorldQuaternion(new THREE.Quaternion()).invert();
  const CUFFS = ['leftLowerArm', 'rightLowerArm'].flatMap((n) => VEX.H[n].children.filter((o) => !o.isBone && !o.isMesh)); for (const c of CUFFS) c.visible = false;   // dressGoth's spiked cuffs: from the low desk camera they read as dark rings floating at her wrists
  const SH0 = VEX.bpos('rightUpperArm'), HEADY = VEX.bpos('head').y, CH0 = VEX.bpos('rightUpperArm').add(VEX.bpos('leftUpperArm')).multiplyScalar(0.5);
  const DESK_Y = SH0.y - 0.265, DESK_Z0 = P0.z + 0.13, DESK_D = 0.66;   // a tall desk: the top just under her chest (the low camera can't tell she stands)
  const desk = new THREE.Group(); DM.root.add(desk);
  const wood = toon(0x3a2733), woodD = toon(0x2a1c26);
  mk(new THREE.BoxGeometry(1.9, 0.045, DESK_D), wood, desk, P0.x + 0.1, DESK_Y - 0.0225, DESK_Z0 + DESK_D / 2);
  for (const sx of [-1, 1]) mk(new THREE.BoxGeometry(0.05, DESK_Y - FY - 0.045, DESK_D - 0.06), woodD, desk, P0.x + 0.1 + sx * 0.9, (DESK_Y - 0.045 + FY) / 2, DESK_Z0 + DESK_D / 2);
  mk(new THREE.BoxGeometry(1.8, 0.5, 0.03), woodD, desk, P0.x + 0.1, DESK_Y - 0.3, DESK_Z0 + DESK_D - 0.03);
  const PC = V(P0.x - 0.03, DESK_Y + 0.003, P0.z + 0.31);
  const paperBasis = new THREE.Matrix4().makeBasis(V(-1, 0, 0), V(0, 0, 1), V(0, 1, 0));
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshLambertMaterial({ map: pgT, emissive: 0xffffff, emissiveMap: pgT, emissiveIntensity: 0.5 })); paper.quaternion.setFromRotationMatrix(paperBasis); paper.position.copy(PC); paper.receiveShadow = true; desk.add(paper);
  { const under = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.21), new THREE.MeshLambertMaterial({ color: 0xf4efe2, emissive: 0xf4efe2, emissiveIntensity: 0.42 })); under.quaternion.setFromRotationMatrix(paperBasis); under.rotateZ(0.06); under.position.set(PC.x + 0.02, DESK_Y + 0.0015, PC.z + PH / 2 + 0.01); under.receiveShadow = true; desk.add(under); }
  const paperPt = (px, py, lift = 0) => V(PC.x - (px / PGW - 0.5) * PW, PC.y + lift, PC.z + (0.5 - py / PGH) * PH);
  // the laptop: at her left, turned to face her (frame-right of the desk camera and out of its frame, like the reference's monitor)
  const LAP = { x: 0.37, z: 0.37 };
  const lap = new THREE.Group(); desk.add(lap); lap.position.set(P0.x + LAP.x, DESK_Y, P0.z + LAP.z); lap.rotation.y = Math.atan2(-LAP.x, -(LAP.z - 0.07)); lap.scale.setScalar(1.15);
  { const shell = new THREE.MeshStandardMaterial({ color: 0xb9bdc6, roughness: 0.45 });
    mk(new THREE.BoxGeometry(0.31, 0.012, 0.215), shell, lap, 0, 0.006, 0);
    const kb = mk(new THREE.PlaneGeometry(0.285, 0.115), new THREE.MeshBasicMaterial({ map: keysT }), lap, 0, 0.0125, -0.03); kb.rotation.x = -PI / 2;
    const hinge = new THREE.Group(); hinge.position.set(0, 0.012, -0.105); hinge.rotation.x = -0.32; lap.add(hinge);
    mk(new THREE.BoxGeometry(0.31, 0.2, 0.006), shell, hinge, 0, 0.1, -0.003); mk(new THREE.PlaneGeometry(0.298, 0.19), new THREE.MeshBasicMaterial({ color: 0x0d0d10 }), hinge, 0, 0.1, 0.0004);
    lap.disp = mk(new THREE.PlaneGeometry(0.285, 0.178), new THREE.MeshBasicMaterial({ map: lapT, toneMapped: false }), hinge, 0, 0.102, 0.0008); }
  lap.updateMatrixWorld(true);
  const lapPt = (u, v) => lap.disp.localToWorld(V((u - 0.5) * 0.285, (0.5 - v) * 0.178, 0));
  const KEYS_AT = lap.localToWorld(V(0.03, 0.03, 0.0));
  { const mug = mk(new THREE.CylinderGeometry(0.04, 0.035, 0.09, 20), toon(0x16141a), desk, P0.x - 0.52, DESK_Y + 0.045, P0.z + 0.3); mk(new THREE.TorusGeometry(0.026, 0.007, 8, 16), toon(0x16141a), mug, -0.045, 0, 0);
    const L = makeDeskLamp(); const lg = L.g || L; desk.add(lg); lg.position.set(P0.x + 0.82, DESK_Y, P0.z + 0.6); lg.rotation.y = -0.9; if (L.set) L.set(1); if (L.light) { L.light.intensity = 0.35; L.light.distance = 1.2; } }
  // the pen: origin at the tip, +y along the barrel (0.154 long)
  const PEN_L = 0.154;
  const pen = new THREE.Group(); scene.add(pen);
  { mk(new THREE.CylinderGeometry(0.0038, 0.0038, 0.124, 12), toon(0x8a4fe0), pen, 0, 0.08, 0); mk(new THREE.CylinderGeometry(0.004, 0.004, 0.03, 12), toon(0x16141a), pen, 0, 0.031, 0);
    const cone = mk(new THREE.ConeGeometry(0.0038, 0.016, 12), toon(0xd8dbe4), pen, 0, 0.008, 0); cone.rotation.x = PI; mk(new THREE.CylinderGeometry(0.0041, 0.0041, 0.012, 12), toon(0xd8dbe4), pen, 0, 0.148, 0);
    mk(new THREE.BoxGeometry(0.002, 0.04, 0.0014), toon(0xd8dbe4), pen, 0, 0.128, 0.0045); }

  // ---------------------------------------------------------------- 066's hold kit (two-bone reach + palm twist, iterated on the measured grip)
  const SEG = {}; for (const sd of ['left', 'right']) { const u = VEX.bpos(sd + 'UpperArm'), l = VEX.bpos(sd + 'LowerArm'), h = VEX.bpos(sd + 'Hand'); SEG[sd] = [u.distanceTo(l), l.distanceTo(h)]; }
  const qRoot = new THREE.Quaternion();
  const toHer = (w) => w.clone().applyQuaternion(qRoot.clone().invert()).toArray();
  const fromHer = (x, y, z) => V(x, y, z).applyQuaternion(qRoot);
  function reach(sd, Wt, pole) {
    const S = VEX.bpos(sd + 'UpperArm'), [a, b] = SEG[sd], d = Wt.clone().sub(S), L = clamp(d.length(), Math.abs(a - b) + 1e-3, a + b - 1e-3), nn = d.normalize();
    const ca = (a * a + L * L - b * b) / (2 * a * L), sa = Math.sqrt(Math.max(0, 1 - ca * ca)), p = pole.clone().addScaledVector(nn, -pole.dot(nn)).normalize();
    const E = S.clone().addScaledVector(nn, a * ca).addScaledVector(p, a * sa), Wc = S.clone().addScaledVector(nn, L);
    return [toHer(E.clone().sub(S)), toHer(Wc.sub(E))];
  }
  const handFrame = (sd) => {
    const b = (n) => VEX.bpos(sd + n), H = b('Hand'), M = b('MiddleProximal'), I = b('IndexProximal'), Lp = b('LittleProximal');
    const Ax = M.clone().sub(H).normalize(), K = I.clone().sub(Lp).normalize(), N = (sd === 'right' ? K.clone().cross(Ax) : Ax.clone().cross(K)).normalize();
    const tip = (f, prev) => { const d = b(f + 'Distal'); return d.clone().addScaledVector(d.clone().sub(b(f + prev)), 0.75); };
    const pinch = tip('Thumb', 'Proximal').add(tip('Index', 'Intermediate')).multiplyScalar(0.5), palm = H.clone().lerp(M, 0.55).addScaledVector(N, 0.012);
    const web = I.clone().lerp(b('ThumbProximal'), 0.35).addScaledVector(N, -0.012);
    return { H, A: Ax, N, K, pinch, palm, web, I };
  };
  const twistTo = (Ax, N, Nd) => { const nd = Nd.clone().addScaledVector(Ax, -Nd.dot(Ax)).normalize(), nc = N.clone().addScaledVector(Ax, -N.dot(Ax)).normalize(); return Math.atan2(Ax.dot(nc.clone().cross(nd)), nc.dot(nd)); };
  const upd = (t, P) => { VEX.update(t, P); VEX.root.updateMatrixWorld(true); perk(); };   // every pose goes through here: update() resets the bust bones, perk() reshapes them ONCE (it is not idempotent)
  function holdPose(t, P, sd, { target, axis, palmN, grip = 'pinch', pole, shape, iters = 5 }) {
    const S = sd === 'right' ? 'R' : 'L', key = sd + 'Hand';
    const Wt = target.clone().addScaledVector(axis, -0.085).addScaledVector(palmN, -0.02); let twH = 0, twF = 0, hf = null;
    const aimH = toHer(axis);
    for (let it = 0; it < iters; it++) {
      const arm = reach(sd, Wt, pole);
      Object.assign(P, { ['arm' + S]: arm, aim: { ...(P.aim || {}), [key]: aimH, ['twist.' + key]: twH, ['twist.' + sd + 'LowerArm']: twF }, hands: { ...(P.hands || {}), [S]: shape } });
      upd(t, P);
      hf = handFrame(sd); const th = twistTo(hf.A, hf.N, palmN); twF += 0.55 * th; twH += 0.45 * th;
      Wt.add(target.clone().sub(hf[grip]));
    }
    return handFrame(sd);
  }
  const PINCH = [0.62, 0.7, 1.15, 1.3, 1.35], FLAT = [0.15, 0.1, 0.12, 0.14, 0.18], OPEN = [0.02, 0.02, 0.02, 0.03, 0.05], TYPE = [0.3, 0.3, 0.36, 0.4, 0.42];
  const nrm = (...vs) => vs.reduce((a, [k, v]) => a.addScaledVector(v, k), V()).normalize();
  VEX.root.getWorldQuaternion(qRoot);
  const UP = fromHer(0, 1, 0), LF = fromHer(1, 0, 0), FW = fromHer(0, 0, 1);
  const dir = (x, y, z) => nrm([x, LF], [y, UP], [z, FW]);                       // a direction in her frame (x = her left, z = forward)
  const C = (x, y, z) => CH0.clone().addScaledVector(LF, x).addScaledVector(UP, y).addScaledVector(FW, z);   // a point from her chest centre at shoulder height
  const D0 = dir(-0.4, 0.72, -0.56), POLE_R = fromHer(-0.45, -1, -0.5), POLE_L = fromHer(0.5, -1, -0.4);
  const handDirs = (yaw, pitch, roll) => { const axis = nrm([Math.cos(yaw) * Math.cos(pitch), FW], [Math.sin(yaw) * Math.cos(pitch), LF], [Math.sin(pitch), UP]);
    const dn = UP.clone().negate().addScaledVector(axis, UP.clone().negate().dot(axis) * -1).normalize(), palmN = dn.clone().applyAxisAngle(axis, roll); return { axis, palmN }; };
  let HAND = null;   // the writing hand's orientation, searched once (087): barrel on the base of her index finger, wrist not bent hard, nothing in the page
  { const Tm = paperPt(640, 700, 0.001), best = { cost: 9 };
    for (const grip of [0.036]) for (const yaw of [-0.3, 0, 0.3, 0.6, 0.9]) for (const pitch of [-0.6, -0.35, -0.1]) for (const roll of [-1.2, -0.9, -0.6, -0.3, 0, 0.3, 0.6]) {
      const { axis, palmN } = handDirs(yaw, pitch, roll), P = { ...P0, lean: 0.2 };
      const hf = holdPose(0, P, 'right', { target: Tm.clone().addScaledVector(D0, grip), axis, palmN, grip: 'pinch', pole: POLE_R, shape: PINCH, iters: 4 });
      const w = hf.web.clone().sub(Tm), off = w.clone().addScaledVector(D0, -w.dot(D0)).length(), el = VEX.bpos('rightLowerArm'), bend = Math.acos(clamp(hf.H.clone().sub(el).normalize().dot(hf.A), -1, 1));
      const low = Math.min(...['Hand', 'IndexProximal', 'MiddleProximal', 'LittleProximal', 'LittleIntermediate', 'LittleDistal', 'RingDistal', 'MiddleDistal', 'ThumbDistal'].map((n) => VEX.bpos('right' + n).y)) - PC.y;
      const pc = hf.palm.clone().sub(Tm), miss = hf.pinch.distanceTo(Tm.clone().addScaledVector(D0, grip));
      const cost = off + 0.05 * Math.max(0, bend - 0.45) + 3 * Math.max(0, 0.006 - low) + 0.4 * Math.max(0, pc.dot(LF) + 0.01) + 0.4 * Math.max(0, pc.dot(FW) + 0.005) + 2 * miss;
      if (cost < best.cost) Object.assign(best, { cost, yaw, pitch, roll, off, bend, low, miss });
    }
    HAND = best; console.warn('[094] pen hand', JSON.stringify(Object.fromEntries(Object.entries(best).map(([k, v]) => [k, +v.toFixed(3)])))); }
  const HD = handDirs(HAND.yaw, HAND.pitch, HAND.roll), GRIP = 0.036;

  // ---------------------------------------------------------------- her bust as two spheres (fitted to the skinned vertices once) + how deep an arm is inside them
  upd(0, { ...P0 });
  const BSPH = BUST.map((b) => { const pts = [], v = V(); VEX.root.traverse((m) => { if (!m.isSkinnedMesh || !m.geometry.attributes.skinIndex) return; const bi = m.skeleton.bones.indexOf(b.n); if (bi < 0) return;
      const si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight;
      for (let i = 0; i < si.count; i += 1) { let w = 0; for (let k = 0; k < 4; k++) if (si.getComponent(i, k) === bi) w += sw.getComponent(i, k); if (w < 0.5) continue; m.getVertexPosition(i, v); pts.push(v.clone().applyMatrix4(m.matrixWorld)); } });
    if (!pts.length) return null; const c = pts.reduce((a, q) => a.add(q), V()).multiplyScalar(1 / pts.length), ds = pts.map((q) => q.distanceTo(c)).sort((x, y) => x - y);
    return { n: b.n, local: b.n.worldToLocal(c.clone()), r: ds[Math.floor(ds.length * 0.85)], count: pts.length }; }).filter(Boolean);
  console.warn('[094] bust spheres', BSPH.map((q) => `${q.count} verts r ${q.r.toFixed(3)}`).join(' | '));
  const segDist = (c, a, b) => { const ab = b.clone().sub(a), u = clamp(c.clone().sub(a).dot(ab) / Math.max(1e-9, ab.lengthSq())); return a.clone().addScaledVector(ab, u).distanceTo(c); };
  /** the deepest an arm segment sits inside a bust sphere right now (m, ≤ 0 = clear) and which one */
  const ARM_SEGS = (sd) => { const b = (n) => VEX.bpos(sd + n); return [['upper', b('UpperArm'), b('LowerArm'), 0.036, 1], ['fore', b('LowerArm'), b('Hand'), 0.03, 1], ['hand', b('Hand'), b('MiddleProximal'), 0.024, 0], ['fingers', b('MiddleProximal'), b('MiddleDistal'), 0.012, 0], ['index', b('IndexProximal'), b('IndexDistal'), 0.011, 0], ['little', b('LittleProximal'), b('LittleDistal'), 0.01, 0], ['thumb', b('ThumbProximal'), b('ThumbDistal'), 0.011, 0]]; };
  /** one arm's deepest hit: { pen (m), n = unit push direction out of the sphere, arm = true when it is the upper arm / forearm } */
  function armHit(sd) {
    let best = { pen: -1 };
    for (const q of BSPH) { const c = q.n.localToWorld(q.local.clone());
      for (const [nm, a, e, r, isArm] of ARM_SEGS(sd)) { const ab = e.clone().sub(a), u = clamp(c.clone().sub(a).dot(ab) / Math.max(1e-9, ab.lengthSq())), cp = a.clone().addScaledVector(ab, u), d = cp.distanceTo(c), pen = q.r + r - d;
        if (pen > best.pen) best = { pen, n: d > 1e-5 ? cp.sub(c).multiplyScalar(1 / d) : FW.clone(), arm: !!isArm, nm }; } }
    return best;
  }
  function bustPen() {
    let worst = -1, where = '';
    for (const q of BSPH) { const c = q.n.localToWorld(q.local.clone());
      for (const sd of ['left', 'right']) { const b = (n) => VEX.bpos(sd + n);
        for (const [nm, a, e, r] of [['upper', b('UpperArm'), b('LowerArm'), 0.036], ['fore', b('LowerArm'), b('Hand'), 0.03], ['hand', b('Hand'), b('MiddleProximal'), 0.024], ['fingers', b('MiddleProximal'), b('MiddleDistal'), 0.012], ['index', b('IndexProximal'), b('IndexDistal'), 0.011], ['little', b('LittleProximal'), b('LittleDistal'), 0.01], ['thumb', b('ThumbProximal'), b('ThumbDistal'), 0.011]]) {
          const pen = q.r + r - segDist(c, a, e); if (pen > worst) { worst = pen; where = `${sd} ${nm}`; } } } }
    return { pen: worst, where };
  }

  // ---------------------------------------------------------------- her gestures: hand specs blended along two key tracks
  // A spec = where the grip point goes (pinch or palm), the hand's axis (wrist → knuckles) and where the palm faces, + the finger shape.
  // A right-hand spec may fix the pen itself (`pen`: tip + direction), else the pen lies in the pinch along the hand (web − pinch).
  const headQ = new THREE.Quaternion();
  const faceAt = (x, y, z) => VEX.bpos('leftEye').add(VEX.bpos('rightEye')).multiplyScalar(0.5).add(V(x, y, z).applyQuaternion(headQ));   // a point in head space from between her eyes
  const penBoth = (t) => { const d = dir(1, 0.1 * Math.sin(t * 2.3) + 0.05, 0.05 * Math.sin(t * 1.7)), mid = faceAt(-0.04, -0.205, 0.185).addScaledVector(UP, 0.006 * Math.sin(t * 3.1)); return { tip: mid.clone().addScaledVector(d, -PEN_L / 2), dir: d }; };
  // const penChin = (t) => { const tap = 0.012 * Math.max(0, Math.sin(t * 5.2)) ** 2, d = dir(0.3, 0.62, -0.72), cap = faceAt(-0.012, -0.132 - tap * 0.4, 0.075 + tap); return { tip: cap.clone().addScaledVector(d, -PEN_L), dir: d }; };
  let tipNow = REST_TIP();
  function REST_TIP() { return paperPt(640, 620, 0.004); }
  const R_SPEC = {
    idle: (t) => ({ target: paperPt(700, 780, 0.004 + 0.016 * Math.abs(Math.sin(t * 3.4)) ** 3).addScaledVector(D0, GRIP), axis: HD.axis, palmN: HD.palmN, write: true }),   // bored: the pen taps on her page
    gest: (t) => ({ target: C(-0.17, -0.1 + 0.022 * Math.sin(t * 7.3), 0.25 + 0.012 * Math.sin(t * 5.1)), axis: dir(0.2, 0.75, 0.6), palmN: dir(0.9, -0.3, 0.2) }),
    air: (t) => { const ph = (t - T.draw) * 7.5; return { target: C(-0.15 + 0.04 * Math.cos(ph), -0.06 + 0.04 * Math.sin(ph), 0.26), axis: dir(0.2, 0.75, 0.6), palmN: dir(0.9, -0.3, 0.2) }; },
    both: (t) => { const pn = penBoth(t); return { target: pn.tip.clone().addScaledVector(pn.dir, 0.02), axis: dir(0.85, 0.25, 0.15), palmN: dir(0.0, -1, 0.2), pen: pn, pole: dir(-0.8, -0.6, 0.1) }; },   // the pen held level by both hands in front of her collar, each hand pinching one end from the side, palms down (the reference's listening pose; hands AT her collar put both forearms inside her bust)
    cheek: (t) => { const tp = 0.014 * Math.max(0, Math.sin(t * 4.6)) ** 2; return { target: faceAt(-0.108 + tp, -0.115, 0.085), axis: dir(0.1, 0.95, 0.15), palmN: dir(0.75, 0.0, 0.65) }; },   // listening: the pen held up beside her jaw, tapping (the reference holds his pen in both hands at his chin: on Vex that put her forearms through her bust or her hands over her mouth)
    point: (t) => ({ target: C(-0.07, -0.14 + 0.008 * Math.sin(t * 6), 0.28), axis: dir(0.6, 0.15, 0.75), palmN: dir(0.3, -0.9, -0.1) }),
    up: (t) => ({ target: C(-0.17 + 0.01 * Math.sin(t * 9), 0.1 + 0.012 * Math.sin(t * 7.1), 0.06), axis: dir(-0.05, 0.95, 0.2), palmN: dir(0.7, 0.0, 0.7) }),
    write: () => ({ target: tipNow.clone().addScaledVector(D0, GRIP), axis: HD.axis, palmN: HD.palmN, write: true }),
  };
  const L_SPEC = {
    rest: () => ({ target: paperPt(160, 1640, 0.016), axis: dir(-0.2, -0.04, 0.97), palmN: UP.clone().negate(), grip: 'palm', shape: FLAT }),
    stop: (t) => ({ target: C(0.2, 0.0 + 0.008 * Math.sin(t * 11), 0.15), axis: dir(0.15, 0.95, 0.2), palmN: dir(0.45, 0.0, 0.89), grip: 'palm', shape: OPEN, pole: dir(1, -0.4, 0.1) }),
    type: (t) => ({ target: KEYS_AT.clone().addScaledVector(UP, 0.012 + 0.008 * Math.abs(Math.sin(t * 19))).addScaledVector(LF, 0.012 * Math.sin(t * 6.3)), axis: dir(0.62, -0.1, 0.78), palmN: UP.clone().negate(), grip: 'palm', shape: TYPE }),
    pen: (t) => { const pn = penBoth(t); return { target: pn.tip.clone().addScaledVector(pn.dir, PEN_L - 0.022), axis: dir(-0.85, 0.25, 0.15), palmN: dir(0.0, -1, 0.2), grip: 'pinch', shape: PINCH, pole: dir(0.8, -0.6, 0.1), locked: true }; },
  };
  const DEF_POLE = { R: POLE_R, L: POLE_L };
  const R_KEYS = [[0, 'idle'], [T.wait1 + 0.18, 'gest', 0.3], [CUT1B - 0.2, 'cheek', 0.4], [T.mm + 0.4, 'point', 0.42], [T.meanwhile + 0.3, 'up', 0.36], [T.keeping - 0.05, 'gest', 0.32], [T.keeping + 0.5, 'write', 0.5], [CUT3 - 0.1, 'cheek', 0.4]];
  const L_KEYS = [[0, 'rest'], [T.wait1 + 0.14, 'stop', 0.26], [CUT1 + 0.6, 'rest', 0.4], [T.tells + 0.05, 'stop', 0.3], [T.mm + 0.45, 'rest', 0.45]];
  const mixV = (a, b, u) => a.clone().lerp(b, u), mixD = (a, b, u) => a.clone().lerp(b, u).normalize(), mixS = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  function specAt(keys, SPEC, t) {
    let i = 0; for (let k = 0; k < keys.length; k++) if (t >= keys[k][0] - (keys[k][2] ?? 0.4)) i = k;
    const b = keys[i], a = keys[Math.max(0, i - 1)], u = i === 0 ? 1 : ease(u01(t, b[0] - (b[2] ?? 0.4), b[0])), sa = SPEC[a[1]](t), sb = SPEC[b[1]](t);
    return { a: sa, b: sb, u, pole: sa.pole || sb.pole ? mixD(sa.pole || DEF_POLE[SPEC === R_SPEC ? 'R' : 'L'], sb.pole || DEF_POLE[SPEC === R_SPEC ? 'R' : 'L'], u) : DEF_POLE[SPEC === R_SPEC ? 'R' : 'L'], target: mixV(sa.target, sb.target, u), axis: mixD(sa.axis, sb.axis, u), palmN: mixD(sa.palmN, sb.palmN, u), shape: mixS(sa.shape || PINCH, sb.shape || PINCH, u), grip: (u > 0.5 ? sb : sa).grip || 'pinch', locked: !!((sa.pen || sa.write || sa.locked) && u < 0.12) || !!((sb.pen || sb.write || sb.locked) && u > 0.88) };
  }
  /** pose both arms for time t (P = the body pose, already applied once so the head anchors are live); places the pen */
  function poseArms(t, P) {
    VEX.H.head.getWorldQuaternion(headQ).multiply(headQ0i);
    const st = drawPaper(t); tipNow = st.down ? paperPt(st.tip[0], st.tip[1], 0.0006 + 0.0012 * Math.abs(Math.sin(t * 31))) : (t < NOTES[0].t0 ? paperPt(...tipOf(NOTES[0].items[0], 0), 0.004) : t < NOTES[1].t0 ? paperPt(...tipOf(NOTES[1].items[0], 0), 0.004) : paperPt(820, 900, 0.004));
    const rs = specAt(R_KEYS, R_SPEC, t), ls = specAt(L_KEYS, L_SPEC, t);
    holdPose(t, P, 'right', { target: rs.target, axis: rs.axis, palmN: rs.palmN, grip: 'pinch', pole: rs.pole, shape: rs.shape, iters: 5 });
    holdPose(t, P, 'left', { target: ls.target, axis: ls.axis, palmN: ls.palmN, grip: ls.grip, pole: ls.pole, shape: ls.shape, iters: 5 });
    // keep her arms out of her bust (user, Nov 18): where the upper arm or forearm is inside a bust sphere the ELBOW is swung out of it
    // (the hand stays on its target, so a held pen stays held); a hand inside one is moved out along the sphere's normal unless its
    // spec pins it (the pen in both hands, the writing hand)
    const CLEAR = 0.006;
    for (const [sd, sp, grip] of [['right', rs, 'pinch'], ['left', ls, ls.grip]]) { let pole = sp.pole.clone(), target = sp.target.clone();
      for (let k = 0; k < 6; k++) { const h = armHit(sd); if (h.pen < -CLEAR) break; const push = h.pen + CLEAR + 0.004;
        if (h.arm || sp.locked) pole = pole.addScaledVector(h.n, push * 14).normalize(); else target.addScaledVector(h.n, push);
        holdPose(t, P, sd, { target, axis: sp.axis, palmN: sp.palmN, grip, pole, shape: sp.shape, iters: 4 }); } }
    const hf = handFrame('right');
    const penOf = (s) => { if (s.pen) return s.pen; if (s.write) { const tp = hf.pinch.clone().addScaledVector(D0, -GRIP); return { tip: tp, dir: D0.clone().lerp(hf.web.clone().sub(tp).normalize(), 0.5).normalize() }; }
      const d = hf.web.clone().sub(hf.pinch).normalize(); return { tip: hf.pinch.clone().addScaledVector(d, -GRIP), dir: d }; };
    const pa = penOf(rs.a), pb = penOf(rs.b), tip = mixV(pa.tip, pb.tip, rs.u), d = mixD(pa.dir, pb.dir, rs.u);
    pen.position.copy(tip); pen.quaternion.setFromUnitVectors(V(0, 1, 0), d);
    return hf;
  }

  // ---------------------------------------------------------------- her body + face along the lines
  const KF = (t, keys) => { let i = 0; for (let k = 0; k < keys.length; k++) if (t >= keys[k][0]) i = k; const a = keys[i], b = keys[Math.min(keys.length - 1, i + 1)]; if (a === b) return a.slice(1); const d = Math.min(0.5, b[0] - a[0]), u = ease(u01(t, b[0] - d, b[0])); return a.slice(1).map((v, j) => lerp(v, b[j + 1], u)); };
  //            t                 lean  tilt   nod   turn  lookX lookY   (turn/look + = toward her laptop, on her left)
  const BODY = [[0,               0.10, 0.05,  0.12, 0.34, 0.5, -0.45],
    [T.wait1 + 0.15,              0.04, -0.04, 0.0,  0.34, 0.5, -0.4],
    [CUT1,                        0.06, 0.0,   0.02, 0.34, 0.5, -0.4],
    [CUT1B,                       0.20, 0.05,  0.10, 0.38, 0.5, -0.45],     // (off screen meanwhile: she typed the follow-up) leaning in to read it
    [T.place + 0.1,               0.20, -0.05, 0.05, 0.38, 0.5, -0.45],
    [T.dna + 0.3,                 0.22, 0.04,  0.10, 0.38, 0.5, -0.45],
    [T.mm + 0.35,                 0.12, 0.10,  0.04, 0.0, -0.4, -0.6],      // "She would.": side-eye at the lens
    [T.meanwhile + 0.3,           0.10, -0.03, -0.02, 0.34, 0.5, -0.35],
    [T.keeping + 0.25,            0.14, 0.03,  0.48, 0.06, 0.05, -0.8],     // bends over the notebook
    [CUT,                         0.15, 0.03,  0.5, 0.06, 0.05, -0.8],
    [CUT3,                        0.12, 0.10,  0.05, 0.0, -0.4, -0.6],      // "Mommy won't tell.": at the lens
    [story.duration,              0.15, 0.13,  0.08, 0.0, -0.4, -0.6]];
  const lips = (t) => { const w = story.words.find((x) => t >= x.t0 && t < x.t1 - 0.03); if (!w) return { mouth: 0 }; const v = (w.w.toLowerCase().match(/[aeiouy]/g) || ['a']).map((c) => (c === 'y' ? 'i' : c)), u = clamp((t - w.t0) / Math.max(0.08, w.t1 - w.t0 - 0.03)) * v.length, i = Math.min(v.length - 1, Math.floor(u)); return { mouth: (0.2 + 0.46 * Math.sin(Math.PI * (u - i))) * (v[i] === 'e' || v[i] === 'i' ? 0.62 : 1), vowel: v[i] }; };   // her 'e'/'i' shapes bare the teeth: from the low lens they read as a grimace at full strength
  const lids = (t, base = 0.03) => ((((t + 0.4) % 3.6) < 0.12) ? 1 : base);
  const win = (t, a, b, f = 0.2) => ease(u01(t, a, a + f)) * (1 - ease(u01(t, b - f, b)));
  function faceOf(t) {
    const bored = 1 - ease(u01(t, T.wait1 - 0.1, T.wait1 + 0.1)), stop = win(t, T.wait1, CUT1 + 0.3), tea = win(t, T.heres - 0.4, T.mm, 0.4), gasp = win(t, T.place - 0.2, T.she2, 0.25) + win(t, T.tells, T.mm, 0.25),
      smirk = win(t, T.mm + 0.2, T.meanwhile + 0.1, 0.25) + ease(u01(t, CUT3 - 0.2, CUT3)), wow = win(t, T.meanwhile + 0.1, T.keeping, 0.25), down = win(t, T.keeping, CUT + 0.3, 0.4);
    return { relaxed: 0.08 + 0.26 * bored + 0.12 * tea + 0.25 * smirk + 0.1 * down, angry: 0.12 * (1 - bored) * (1 - tea) + 0.1 * smirk, surprised: 0.28 * stop + 0.2 * tea + 0.3 * gasp + 0.34 * wow,
      blink: lids(t, 0.03 + 0.22 * bored + 0.1 * smirk + 0.3 * down), blinkLeft: (t > T.would + 0.3 && t < T.would + 0.7) || (t > T.tell + 0.2 && t < T.tell + 0.65) ? 1 : 0 };
  }

  // ---------------------------------------------------------------- text layer: the reference's top sticker, small white captions, the end sticker
  const ui = document.getElementById('ui');
  const OUT = (w, c = '#000') => { const s = []; for (let a = 0; a < 16; a++) s.push(`${(Math.cos(a * PI / 8) * w).toFixed(1)}px ${(Math.sin(a * PI / 8) * w).toFixed(1)}px 0 ${c}`); s.push('0 4px 10px rgba(0,0,0,.55)'); return s.join(','); };
  const st = document.createElement('style'); st.textContent = `
    .cap { position: absolute; left: 50%; transform: translate(-50%, -50%); color: #fff; font: 600 45px/1.2 Inter, 'Helvetica Neue', Arial, sans-serif; text-align: center; white-space: nowrap; text-shadow: ${OUT(3)}; }
    .stk { position: absolute; left: 50%; color: #fff; font: 700 56px/1.22 Inter, 'Helvetica Neue', Arial, sans-serif; text-align: center; white-space: nowrap; text-shadow: ${OUT(4)}; }`;
  document.head.appendChild(st);
  const cap = document.createElement('div'); cap.className = 'cap'; ui.appendChild(cap);
  const CH = {
    dry: [['The nucleus contains', 3], ["the cell's genetic information", 4], ['and controls', 2]],
    wait: [['Wait, wait.', 2]],
    ask: [['Scribe.', 1], ["Rewrite my baby's homework", 4], ["like it's the juiciest", 4], ['middle school gossip ever.', 4]],
    draw: [['And draw it out,', 4], ['so baby actually sees it.', 5]],
    tea: [['Okay.', 1], ["Here's the tea.", 3]],
    nucleus: [['The nucleus?', 2], ['She thinks she runs', 4], ['the entire place.', 3], ['She has all the DNA,', 5], ['and tells everyone', 3], ['what to do.', 3]],
    word: [['Mm.', 1], ['She would.', 2]],
    mito: [['Meanwhile,', 1], ['mitochondria are doing', 3], ['all the actual work,', 4], ['keeping everyone alive.', 3]],
    ribo: [['And ribosomes?', 2], ['In the corner', 3], ['making proteins all day,', 4], ['because nobody else', 3], ['wants to.', 2]],
    done: [["Homework's done, baby.", 3], ['In your handwriting.', 3], ["Mommy won't tell.", 3]] };
  const CAPS = [];
  for (const id of story.order) { const ch = CH[id], ws = B[id].w; if (!ch) continue; let i = 0; for (const [text, n] of ch) { if (text) CAPS.push({ text, t0: ws[i][1], t1: ws[i + n - 1][2] }); i += n; } if (i !== ws.length) throw new Error(`captions: beat ${id} has ${ws.length} words, chunks cover ${i}`); }
  CAPS.forEach((c, i) => { const nx = CAPS[i + 1]; c.end = c.t1; c.t1 = nx && nx.t0 - c.t1 < 0.45 ? nx.t0 : c.t1 + 0.25; });
  window.EDSTUDIO_CUTS = [CUT1, CUT1B, CUT, CUT3];
  for (const c of CAPS) for (const q of window.EDSTUDIO_CUTS) if (q > c.end - 0.2 && q < c.t1) c.t1 = q;
  const stickers = [
    { lines: ['Doing homework like I’m listening', 'to juicy gossip💅'], t0: 0, t1: 1e9, y: 0.168, size: 52, pop: false },
    { lines: ['lol thanks Scribe'], t0: CUT + 0.05, t1: 1e9, y: 0.872, x: 0.6, size: 50, pop: true },
  ].map((s) => { const el = document.createElement('div'); el.className = 'stk'; el.innerHTML = s.lines.join('<br>'); el.style.top = `${s.y * 1920}px`; if (s.x) el.style.left = `${s.x * 1080}px`; if (s.size) el.style.fontSize = `${s.size}px`; ui.appendChild(el); return { ...s, el }; });
  let capKey = '';
  function text(t, screen) {
    const c = CAPS.find((q) => t >= q.t0 && t < q.t1), y = screen ? 0.8 : 0.64, key = c ? c.text + y : '';
    if (key !== capKey) { capKey = key; cap.style.display = c ? 'block' : 'none'; if (c) { cap.textContent = c.text; cap.style.top = `${y * 1920}px`; } }
    for (const s of stickers) { const on = t >= s.t0 && t < s.t1; s.el.style.display = on ? 'block' : 'none'; if (on) { const k = s.pop ? boing(u01(t, s.t0, s.t0 + 0.22)) : 1; s.el.style.transform = `translate(-50%, -50%) scale(${k.toFixed(3)})`; } }
  }

  // ---------------------------------------------------------------- cameras
  const KFs = (t, keys) => { let i = 0; for (let k = 0; k < keys.length; k++) if (t >= keys[k][0]) i = k; const a = keys[i], b = keys[Math.min(keys.length - 1, i + 1)]; if (a === b) return a.slice(1); const u = ease(u01(t, a[0], b[0])); return a.slice(1).map((v, j) => lerp(v, b[j + 1], u)); };
  // A: the phone standing on her desk, in front of her on her right, low, looking up (fixed for 80 % of the reel, like the reference)
  const eyesW = () => VEX.bpos('leftEye').add(VEX.bpos('rightEye')).multiplyScalar(0.5);
  VEX.update(0, { ...P0, lean: 0.12 }); VEX.root.updateMatrixWorld(true);
  const E0 = eyesW();
  const CAM_A = (() => { const fov = 64, frac = 0.3, pos = [P0.x - 0.2, DESK_Y + 0.1, P0.z + 0.74], at = [P0.x - 0.03, P0.z + 0.03], Cv = V(...pos);
    const a = Math.atan2(E0.y - Cv.y, Math.hypot(E0.x - Cv.x, E0.z - Cv.z)), th = a - Math.atan((1 - 2 * frac) * Math.tan(fov * PI / 360));
    return { pos, look: [at[0], Cv.y + Math.tan(th) * Math.hypot(at[0] - Cv.x, at[1] - Cv.z), at[1]], fov }; })();
  // B: her phone, held up to the laptop from where she sits: the screen across the frame, the keyboard under it, a slow push-in
  const EYE0 = V(E0.x, E0.y + 0.0, E0.z + 0.05), SCR = lapPt(0.5, 0.5);
  const nibUV = (t) => { const st = writeAt(PAGE, t, null); return st.tip ? [(SX + st.tip[0]) / LW, (SY + st.tip[1]) / LH] : null; };
  const AIMS1 = [[CUT1, 0.5, 0.6, 50], [T.rewrite + 0.4, 0.5, 0.63, 44], [SEND, 0.5, 0.64, 43], [CUT1B, 0.5, 0.6, 42]];
  const AIMS2 = [[CUT, 0.5, 0.64, 52], [CUT + 1.1, 0.5, 0.6, 50], [T.day + 0.3, 0.4, 0.47, 39], [T.because2 + 0.3, 0.62, 0.46, 36], [PAGE_END, 0.6, 0.5, 38], [T.your + 0.1, 0.5, 0.67, 48], [CUT3, 0.5, 0.68, 47]];
  const camScr = (t, AIMS, t0, t1) => { const k = u01(t, t0, t1), back = EYE0.clone().sub(SCR).normalize(), [au, av, fv] = KFs(t, AIMS), aim = lapPt(au, av), p = EYE0.clone().addScaledVector(back, 0.03 - 0.085 * k).add(V(0.006 * Math.sin(t * 1.3) + 0.003 * Math.sin(t * 3.1), 0.005 * Math.sin(t * 1.7 + 1), 0.004 * Math.sin(t * 0.9)));
    return { pos: p.toArray(), look: aim.add(V(0.003 * Math.sin(t * 2.1), 0.003 * Math.sin(t * 1.5 + 2), 0)).toArray(), fov: fv, up: V(0.014 * Math.sin(t * 0.8), 1, 0).normalize() }; };

  function poseHer(tt) {
    const [lean, tilt, nod, turn, lx, ly] = KF(tt, BODY);
    VEX.H.head.scale.setScalar(1.08);
    const P = { ...P0, ...lips(tt), sway: 0.05, lean, tilt: tilt + 0.012 * Math.sin(tt * 1.3), nod: nod + 0.015 * Math.sin(tt * 2.1), turn, look: [lx, ly], face: faceOf(tt) };
    upd(tt, P);
    return poseArms(tt, P);
  }
  if (SCAN) { const rows = []; let worst = { pen: -1 }; for (let tt = 0; tt < story.duration; tt += 0.1) { if (inScreen(tt)) continue; poseHer(tt); const q = bustPen(); if (q.pen > worst.pen) worst = { ...q, t: tt }; if (q.pen > 0.004) rows.push(`${tt.toFixed(1)}:${q.where}:${(q.pen * 1000).toFixed(0)}mm`); }
    console.warn('[094] bust scan worst', worst.t?.toFixed(1), worst.where, (worst.pen * 1000).toFixed(0) + 'mm', '|', rows.join(' ')); }
  const upY = V(0, 1, 0);
  function update(t) {
    const screen = inScreen(t);
    DM.setPower(0.8, 0.3); DM.lights.key.intensity = 1.7 * 0.8 * 0.6;
    drawScreen(t);
    VEX.root.visible = !screen || !!DBG;
    let cam, hf = null;
    if (!screen || DBG) {
      hf = poseHer(t);
      cam = CAM_A;
    }
    if (screen) { drawPaper(t); cam = t < CUT1B ? camScr(t, AIMS1, CUT1, CUT1B) : camScr(t, AIMS2, CUT, CUT3); if (!DBG) { pen.position.copy(paperPt(900, 1050, 0.005)); pen.quaternion.setFromUnitVectors(V(0, 1, 0), dir(0.9, 0.02, 0.4)); } }
    if (DBG) { const h = hf ? hf.H.clone().lerp(VEX.bpos('head'), 0.5) : V(...CAM_A.look); cam = DBG === 'side' ? { pos: [h.x - 0.9, h.y + 0.1, h.z + 0.25], look: [h.x, h.y, h.z], fov: 46 } : DBG === 'top' ? { pos: [h.x + 0.01, h.y + 1.3, h.z + 0.3], look: [h.x, h.y - 0.3, h.z + 0.25], fov: 50 } : { pos: [h.x + 0.05, h.y + 0.05, h.z + 0.9], look: [h.x, h.y, h.z], fov: 46 }; }
    studio.camera.up.copy(cam.up || upY);
    studio.camera.near = 0.02; studio.camera.far = 60; studio.camera.updateProjectionMatrix();
    studio.setCamera(cam.pos, cam.look, cam.fov, t, screen ? 0.0 : 0.0012);
    { const d = Math.max(0.4, studio.camera.position.distanceTo(V(...cam.look))); fill.position.copy(studio.camera.position).add(V(0, 0.14, 0)); fill.intensity = screen ? 0.25 : 0.6 * Math.min(1.4, 0.24 * Math.pow(d, 1.6)) * (d < 1.2 ? 0.8 : 1); }
    text(t, screen);
  }
  update(0);
  return { update };
}
