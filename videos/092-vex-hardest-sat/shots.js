// 092 — "The hardest question on this year's SAT" (Scribe lane, Vex UGC DUPE #5, smooth render, no music). User, Nov 18: "let's dupe
// this one next, again as close as possible but context relevant for Scribe, but everything else dupe".
// Reference (structure, staging and camera only; every line, number, screen and drawing here is ours):
// tiktok.com/@your.bummy.math.tutor/video/7421618187931815198 (15.5M views, 451K likes, flagged as an ad; read Nov 18), 46.9 s:
//   0–3.3 s     a low selfie, a red sticker at the top: "This is the hardest question on this year's SAT"
//   3.3–8 s     his laptop screen filmed: a search result card with the question (an exponent question, four choices)
//   8–12.2 s    selfie again: "If you don't know how… let me show you a tool"
//   12.2–17.8   his hand holds his phone up to the laptop: the app's camera frames the question, a tap
//   17.8–21.7   the phone's screen close: the answer + a step-by-step explanation
//   21.7–43.7   top-down on a sheet of paper: the question copied at the top, he works it by hand (8 = 2^3, 2^3x / 2^y,
//               x^a / x^b = x^(a−b), 2^(3x−y) = 2^12, circled)
//   43.7–46.9   selfie, a blue sticker at the top: "Download … today"
// Ours, beat for beat, built on 087's kit (the desk in her dorm room, the page POV with her real hands and pen, the creator captions):
// Vex the tutor in the teacher outfit; a laptop on her desk with our own made-up search card; her right hand holding her phone up to it
// (066's hold kit, grip "palm": the phone is placed from the measured palm every frame) with Scribe's scan screen on it (README
// §Scanning); the phone's screen with the page Scribe writes in her handwriting; then she works it on paper. Our numbers:
// 2x − y = 10 → 4^x / 2^y = 2^(2x) / 2^y = 2^(2x−y) = 2^10 (choice A; B 4^4 = 2^8 and C 8^2 = 2^6 are wrong).
import * as THREE from 'three';
import { makeVroid, dressGoth } from '@engine/vroid.js';
import { dressTeacher, teacherLook } from '@engine/vexwear.js';
import { loadHand, loadImg, makeSheet, writeHand, penKit } from '@engine/build/scribe.js';
import { buildDorm, D as DD, makeTextbook, makeDeskLamp, makeMiniFridge } from '@engine/build/dorm.js';

const PI = Math.PI;
const DBG = '';   // 'side' | 'front' | 'over': prop checks of the pen hand (set by hand for a still batch; never ship a render with it; the engine's --cam hides everything above y 2.65 = her whole room)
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
  const T = { ifW: W('read', 'if'), what: W('read', 'what'), over: W('read', 'over'), dont: W('stuck', 'dont'), aww: W('stuck', 'aww'), let: W('stuck', 'let'), cheat: W('stuck', 'cheat'),
    open: W('snap', 'open'), scribe1: W('snap', 'scribe'), and1: W('snap', 'and'), snap: W('snap', 'snap'), question: W('snap', 'question'),
    it: W('cook', 'it'), solves: W('cook', 'solves'), writes: W('cook', 'writes'), handwriting: W('cook', 'handwriting'),
    heres: W('explain', 'heres'), baby: W('explain', 'baby'), four1: W('explain', 'four'), squared: W('explain', 'squared'), so1: W('explain', 'so'), x2: W('explain', 'x', 2),
    dividing: W('explain', 'dividing'), exponents: W('explain', 'exponents'), two3: W('explain', 'two', 4), y1: W('explain', 'y'), and2: W('explain', 'and'), ten: W('explain', 'ten'),
    so2: W('explain', 'so', 2), tenth: W('explain', 'tenth'), stuck: W('cta', 'stuck'), tryW: W('cta', 'try') };
  const A = { camTap: T.and1 - 0.1, shutter: T.snap + 0.3, keepTap: T.question + 0.35 };   // the phone's own clock
  A.scanIn = A.shutter + 0.28;

  // ---------------------------------------------------------------- the dorm (073): Vex's goth room upstairs, evening
  const DM = buildDorm(studio), FY = DD.FY;
  scene.fog = null;
  DM.lights.hemi.color.set(0xd6c6f0);
  [['BIO 101', 0x3a8a4a], ['CHEM', 0x8a3a9a], ['CALC', 0xc8462a]].forEach(([tt, c], i) => { const b = makeTextbook(tt, c, { w: 0.4, h: 0.08, d: 0.3 }); const g = b.g || b; DM.ride(g, -1.55, -2.95, i * 0.085); g.rotation.y = 0.2 * (i - 1); });
  { const F = makeMiniFridge(); const g = F.g || F; DM.ride(g, 2.45, -3.1); }
  const toon = (c, x = {}) => new THREE.MeshToonMaterial({ color: c, ...x });
  const mk = (geo, mat, parent, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };

  // ---------------------------------------------------------------- handwriting, the page Scribe writes, canvases
  const G = await loadHand('/videos/049-scribe-promo/hand.json'), icon = await loadImg('/videos/049-scribe-promo/scribe-icon.png');
  const INK = '#26346b', RED = '#9a1c25', CREAM = '#f3f1eb', INKT = '#1d1d1d';
  const ringFig = (cx, dy, rx, ry, seed) => ({ y }) => penKit(G, seed).ellipse(cx, y + dy, rx, ry);
  const sheetS = makeSheet(G, { rich: true, seed: 31, name: 'Vex', title: 'SAT PRACTICE · MATH', note: 'Hardest questions  ·  no calculator  ·  show your work', page: 'p. 3', qFont: '500 36px Georgia, serif', qLineH: 46, problems: [
    { q: 'If 2x − y = 10, what is the value of 4ˣ / 2ʸ ?', h: 1, a: '4^x = (2^2)^x = 2^{2x}\n2^{2x} / 2^y = 2^{2x-y}\n= 2^{10}     → A', at: [120, 160], au: 46, lineH: 2.1, fig: ringFig(216, 86 + 2 * 2.1 * 46 + 40, 124, 56, 7) }] });
  const rr = (g, x, y, w, h, r, f, s, lw = 2) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = lw; g.stroke(); } };
  const txt = (g, s, x, y, font, color = INKT, align = 'left') => { g.font = font; g.fillStyle = color; g.textAlign = align; g.fillText(s, x, y); g.textAlign = 'left'; };
  const ctex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; if (draw) draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.canvas = c; return t; };
  // the printed question, typeset (used on the laptop card and in the phone's viewfinder)
  function question(g, x, y, s) {   // baseline y, size s; returns the width
    const f = `500 ${s}px Georgia, serif`, fi = `italic 500 ${s}px Georgia, serif`, sm = `italic 500 ${Math.round(s * 0.62)}px Georgia, serif`; let cx = x;
    const put = (str, font) => { g.font = font; g.fillText(str, cx, y); cx += g.measureText(str).width; };
    g.fillStyle = '#16161a'; put('If  2', f); put('x', fi); put(' − ', f); put('y', fi); put(' = 10,  what is the value of  ', f);
    const fx = cx, pw = (b, e, yy) => { g.font = f; g.fillText(b, fx + 4, yy); const w = g.measureText(b).width; g.font = sm; g.fillText(e, fx + 4 + w + 1, yy - s * 0.42); };
    pw('4', 'x', y - s * 0.52); pw('2', 'y', y + s * 0.7); g.fillRect(fx, y - s * 0.3, s * 1.1, Math.max(2, s * 0.05)); cx = fx + s * 1.3; put(' ?', f); return cx - x;
  }
  const LW = 1440, LH = 900;
  const lapT = ctex(LW, LH, (g) => {   // a made-up search page in a dark browser: one result card with the question
    g.fillStyle = '#202124'; g.fillRect(0, 0, LW, LH); g.fillStyle = '#2b2c30'; g.fillRect(0, 0, LW, 96);
    for (let i = 0; i < 3; i++) { g.fillStyle = ['#ee6a5f', '#f5bd4f', '#61c454'][i]; g.beginPath(); g.arc(26 + i * 22, 24, 7, 0, 7); g.fill(); }
    rr(g, 150, 50, LW - 300, 36, 18, '#3a3b40'); txt(g, 'hardest sat math questions this year', 178, 75, '500 20px Inter, Arial', '#d6d7dc');
    ['All', 'Images', 'Videos', 'Grade 10', 'Year 9', 'Common'].forEach((s, i) => { rr(g, 60 + i * 150, 116, 130, 44, 22, i === 0 ? '#3d4f7a' : '#2f3034'); txt(g, s, 125 + i * 150, 145, '500 20px Inter, Arial', '#e6e7ea', 'center'); });
    rr(g, 50, 184, LW - 100, 560, 18, '#ffffff'); txt(g, 'PrepHub Guidance', 104, 236, '600 26px Inter, Arial', '#4a4b52'); g.fillStyle = '#2f7d46'; g.beginPath(); g.arc(78, 227, 13, 0, 7); g.fill();
    question(g, 84, 338, 50);
    [['A)', '2', '10'], ['B)', '4', '4'], ['C)', '8', '2']].forEach(([l, b, e], i) => { const y = 440 + i * 70; txt(g, l, 100, y, '500 46px Georgia, serif', '#16161a'); g.font = '500 46px Georgia, serif'; g.fillText(b, 184, y); const w = g.measureText(b).width; g.font = '500 29px Georgia, serif'; g.fillText(e, 186 + w, y - 20); });
    txt(g, 'D)', 100, 650, '500 46px Georgia, serif', '#16161a'); txt(g, 'The value cannot be determined from the', 184, 650, '500 40px Georgia, serif', '#16161a'); txt(g, 'information given.', 184, 700, '500 40px Georgia, serif', '#16161a');
    txt(g, '15 Hardest SAT Math Questions  ·  PrepHub Blog', 60, 800, '500 30px Inter, Arial', '#8ab4f8'); txt(g, 'Images may be subject to copyright.', 60, 840, '500 20px Inter, Arial', '#9a9ba2');
  });
  const keysT = ctex(540, 220, (g, w, h) => { g.fillStyle = '#9da1aa'; g.fillRect(0, 0, w, h); g.fillStyle = '#17181c'; for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) g.fillRect(8 + c * 38 + (r % 2) * 6, 8 + r * 34, 32, 28); g.fillRect(150, 178, 240, 30); });

  // ---------------------------------------------------------------- the sheet of paper on her desk: the question copied at the top, then her working
  const PGW = 1100, PGH = 1450, PW = 0.2, PH = PW * PGH / PGW;
  const pg = document.createElement('canvas'); pg.width = PGW; pg.height = PGH; const pgx = pg.getContext('2d');
  const pgT = new THREE.CanvasTexture(pg); pgT.colorSpace = THREE.SRGBColorSpace; pgT.anisotropy = 16;
  const BOLD = [[0, 0], [0.9, 0], [0, 0.9], [-0.6, 0.4]];
  const drawItem = (g, it, f = 1) => {
    if (it.kind === 'g') { g.save(); if (f < 1) { g.beginPath(); g.rect(it.x - 2, it.y - 4, (it.w + 4) * f, it.h + 8); g.clip(); } for (const [ox, oy] of BOLD) g.drawImage(it.c, it.x + ox, it.y + oy, it.w, it.h); g.restore(); return; }
    const P = it.pts, n = Math.max(2, Math.ceil(P.length * f));
    g.strokeStyle = INK; g.lineWidth = it.line ?? 4.2; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
    for (let k = 0; k < Math.min(n, P.length); k++) { const [x, y] = P[k]; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  };
  const tipOf = (it, f) => (it.kind === 'g' ? [it.x + it.w * f, it.y + it.h * 0.6] : it.pts[Math.min(it.pts.length - 1, Math.floor((it.pts.length - 1) * f))]);
  const wOf = (it) => (it.kind === 'p' ? it.w : 1);
  const PRE = [...writeHand(G, 'If 2x-y = 10', { x: 170, y: 250, u: 58, seed: 5 }), ...writeHand(G, 'what is  4^x / 2^y', { x: 150, y: 372, u: 58, seed: 6 })];
  const kit = penKit(G, 12, { line: 4.6 });
  const GROUPS = [   // [t0, t1, items]: her working, timed to the line it belongs to
    [T.four1 - 0.05, T.squared + 0.6, writeHand(G, '4 = 2^2', { x: 150, y: 590, u: 58, seed: 3 })],
    [T.so1 + 0.1, T.x2 + 0.7, writeHand(G, '2^{2x} / 2^y', { x: 590, y: 590, u: 58, seed: 9 })],
    [T.dividing, T.exponents + 0.9, writeHand(G, 'x^a / x^b = x^{a-b}', { x: 150, y: 790, u: 52, seed: 2 })],
    [T.two3, T.y1 + 0.5, writeHand(G, '2^{2x-y}', { x: 230, y: 1010, u: 70, seed: 4 })],
    [T.and2 + 0.25, T.ten + 0.1, kit.line([226, 276], [640, 270])],
    [T.so2 - 0.3, T.tenth, writeHand(G, '= 2^{10}', { x: 560, y: 1010, u: 70, seed: 8 })],
    [T.tenth + 0.02, T.tenth + 0.45, kit.ellipse(748, 968, 118, 70)],
  ].map(([t0, t1, items]) => ({ t0, t1, items, total: items.reduce((s, it) => s + wOf(it), 0) }));
  const printed = document.createElement('canvas'); printed.width = PGW; printed.height = PGH; { const g = printed.getContext('2d'); g.fillStyle = '#fbf9f2'; g.fillRect(0, 0, PGW, PGH); for (const it of PRE) drawItem(g, it, 1); }
  let pgKey = '';
  function drawPaper(t) {
    let tip = null, down = false; const fr = GROUPS.map((gp) => u01(t, gp.t0, gp.t1));
    const key = fr.map((f) => Math.round(f * 400)).join(','), redraw = key !== pgKey; pgKey = key;
    if (redraw) pgx.drawImage(printed, 0, 0);
    GROUPS.forEach((gp, gi) => { const p = fr[gi] * gp.total; let acc = 0;
      for (const it of gp.items) { const wt = wOf(it); if (acc >= p) break; const f = Math.min(1, (p - acc) / wt); if (redraw) drawItem(pgx, it, f); if (fr[gi] < 1) { tip = tipOf(it, f); down = true; } acc += wt; } });
    if (redraw) pgT.needsUpdate = true;
    return { tip, down };
  }
  drawPaper(0);
  const groupStart = (gi) => tipOf(GROUPS[gi].items[0], 0), groupEnd = (gi) => { const its = GROUPS[gi].items; return tipOf(its[its.length - 1], 1); };

  // ---------------------------------------------------------------- Vex (067's look), her desk, the page, the pen
  const body = await shadeBody('/videos/054-goth-tutor/vex-body2.png');
  const VEX = await makeVroid('/videos/054-goth-tutor/vex.vrm', { textures: { Body_00_SKIN: body }, bust: 1.22, thigh: 1.4, calf: 1.15, head: 1.08, eyes: 1.24 });
  const GOTH = dressGoth(VEX); scene.add(VEX.root); VEX.root.rotation.order = 'YXZ';
  await dressTeacher(VEX, body); teacherLook(VEX, GOTH);   // the tutor wears the teacher outfit (089's, engine/vexwear.js)
  const CUFFS = ['leftLowerArm', 'rightLowerArm'].flatMap((n) => VEX.H[n].children.filter((o) => !o.isBone && !o.isMesh));   // dressGoth's spiked cuffs: hidden in the page POV (at 40 cm they read as dark blobs over the page)
  // user, Nov 17 (on the first stills): "her chest area looks a little bit saggy… better shape / perky". The bust bones (VRoid's spring
  // chain roots, scaled 1.22 in makeVroid) are tipped up, raised a little and scaled less in y, after every pose (update() resets them).
  const BUST = VEX.springs.filter((sp) => sp.name === 'Bust').map((sp) => ({ n: sp.js[0].n, p0: sp.js[0].n.position.clone() }));
  const PERK = { lift: 0.26, up: 0.014, scale: [1.2, 1.13, 1.18] }, qPerk = new THREE.Quaternion().setFromEuler(new THREE.Euler(-PERK.lift, 0, 0));
  const perk = () => { for (const b of BUST) { b.n.quaternion.multiply(qPerk); b.n.position.copy(b.p0); b.n.position.y += PERK.up; b.n.scale.set(...PERK.scale); } VEX.root.updateMatrixWorld(true); };
  const fill = new THREE.PointLight(0xffdcc4, 1.0, 0, 1.6); scene.add(fill);
  const P0 = { x: 0.32, z: -1.5, y: FY, rotY: 0 };
  VEX.update(0, { ...P0 }); VEX.root.updateMatrixWorld(true);
  const SH0 = VEX.bpos('rightUpperArm'), HEADY = VEX.bpos('head').y;
  const DESK_Y = SH0.y - 0.265, DESK_Z0 = P0.z + 0.13, DESK_D = 0.62;   // a tall desk: the top just under her chest, so her forearms rest on it
  const desk = new THREE.Group(); DM.root.add(desk);
  const wood = toon(0x3a2733), woodD = toon(0x2a1c26);
  mk(new THREE.BoxGeometry(1.5, 0.045, DESK_D), wood, desk, P0.x, DESK_Y - 0.0225, DESK_Z0 + DESK_D / 2);
  for (const sx of [-1, 1]) mk(new THREE.BoxGeometry(0.05, DESK_Y - FY - 0.045, DESK_D - 0.06), woodD, desk, P0.x + sx * 0.7, (DESK_Y - 0.045 + FY) / 2, DESK_Z0 + DESK_D / 2);
  mk(new THREE.BoxGeometry(1.4, 0.5, 0.03), woodD, desk, P0.x, DESK_Y - 0.3, DESK_Z0 + DESK_D - 0.03);
  // the sheet of paper in front of her; her laptop behind it at the back of the desk, facing her
  const PC = V(P0.x - 0.03, DESK_Y + 0.003, P0.z + 0.31);
  const paperBasis = new THREE.Matrix4().makeBasis(V(-1, 0, 0), V(0, 0, 1), V(0, 1, 0));
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshLambertMaterial({ map: pgT, emissive: 0xffffff, emissiveMap: pgT, emissiveIntensity: 0.5 })); paper.quaternion.setFromRotationMatrix(paperBasis); paper.position.copy(PC); paper.receiveShadow = true; desk.add(paper);
  { const under = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.21), new THREE.MeshLambertMaterial({ color: 0xf4efe2, emissive: 0xf4efe2, emissiveIntensity: 0.42 })); under.quaternion.setFromRotationMatrix(paperBasis); under.rotateZ(0.06); under.position.set(PC.x + 0.02, DESK_Y + 0.0015, PC.z + PH / 2 + 0.01); under.receiveShadow = true; desk.add(under); }   // a second sheet under the page's far edge (the bare desk there read as a black band)
  const paperPt = (px, py, lift = 0) => V(PC.x - (px / PGW - 0.5) * PW, PC.y + lift, PC.z + (0.5 - py / PGH) * PH);
  const lap = new THREE.Group(); desk.add(lap); lap.position.set(P0.x + 0.02, DESK_Y, P0.z + 0.6); lap.rotation.y = PI;   // built for a user on its +z side, turned to face her
  { const shell = new THREE.MeshStandardMaterial({ color: 0xb9bdc6, roughness: 0.45 });
    mk(new THREE.BoxGeometry(0.31, 0.012, 0.215), shell, lap, 0, 0.006, 0);
    const kb = mk(new THREE.PlaneGeometry(0.285, 0.115), new THREE.MeshBasicMaterial({ map: keysT }), lap, 0, 0.0125, -0.03); kb.rotation.x = -PI / 2;
    const hinge = new THREE.Group(); hinge.position.set(0, 0.012, -0.105); hinge.rotation.x = -0.32; lap.add(hinge);
    mk(new THREE.BoxGeometry(0.31, 0.2, 0.006), shell, hinge, 0, 0.1, -0.003); mk(new THREE.PlaneGeometry(0.298, 0.19), new THREE.MeshBasicMaterial({ color: 0x0d0d10 }), hinge, 0, 0.1, 0.0004);
    lap.disp = mk(new THREE.PlaneGeometry(0.285, 0.178), new THREE.MeshBasicMaterial({ map: lapT, toneMapped: false }), hinge, 0, 0.102, 0.0008); }
  lap.updateMatrixWorld(true);
  const lapPt = (u, v) => lap.disp.localToWorld(V((u - 0.5) * 0.285, (0.5 - v) * 0.178, 0));
  { const mug = mk(new THREE.CylinderGeometry(0.04, 0.035, 0.09, 20), toon(0x16141a), desk, P0.x - 0.45, DESK_Y + 0.045, P0.z + 0.5); mk(new THREE.TorusGeometry(0.026, 0.007, 8, 16), toon(0x16141a), mug, -0.045, 0, 0);
    const L = makeDeskLamp(); const lg = L.g || L; desk.add(lg); lg.position.set(P0.x + 0.6, DESK_Y, P0.z + 0.3); lg.rotation.y = -0.6; if (L.set) L.set(1); if (L.light) { L.light.intensity = 0.35; L.light.distance = 1.2; } }
  // the pen: origin at the tip, +y along the barrel
  const pen = new THREE.Group(); scene.add(pen);
  { mk(new THREE.CylinderGeometry(0.0038, 0.0038, 0.124, 12), toon(0x8a4fe0), pen, 0, 0.08, 0); mk(new THREE.CylinderGeometry(0.004, 0.004, 0.03, 12), toon(0x16141a), pen, 0, 0.031, 0);
    const cone = mk(new THREE.ConeGeometry(0.0038, 0.016, 12), toon(0xd8dbe4), pen, 0, 0.008, 0); cone.rotation.x = PI; mk(new THREE.CylinderGeometry(0.0041, 0.0041, 0.012, 12), toon(0xd8dbe4), pen, 0, 0.148, 0);
    mk(new THREE.BoxGeometry(0.002, 0.04, 0.0014), toon(0xd8dbe4), pen, 0, 0.128, 0.0045); }

  // her phone (a 540 × 1100 screen): Scribe's home, the camera on the question, the scan screen
  const PHW = 540, PHH = 1100, PHONE_W = 0.072, PHONE_H = 0.148;
  const phT = ctex(PHW, PHH);
  const phone = new THREE.Group(); scene.add(phone); phone.visible = false;
  { mk(new THREE.BoxGeometry(PHONE_W + 0.006, PHONE_H + 0.008, 0.008), toon(0x2a1a34), phone, 0, 0, 0); const sc = mk(new THREE.PlaneGeometry(PHONE_W, PHONE_H), new THREE.MeshBasicMaterial({ map: phT, toneMapped: false }), phone, 0, 0, 0.0043); sc.castShadow = false; }
  let phKey = '';
  function drawPhone(t) {
    const st = t < A.camTap + 0.12 ? 'home' : t < A.scanIn ? 'cam' : 'scan', key = st + (st === 'home' ? (t > A.camTap ? 'p' : '') : st === 'cam' ? Math.round(u01(t, A.shutter, A.shutter + 0.22) * 12) : Math.round(u01(t, A.scanIn, A.scanIn + 0.3) * 20) + (t > A.keepTap ? 'k' : ''));
    if (key === phKey) return; phKey = key; const g = phT.canvas.getContext('2d');
    if (st === 'home') { g.fillStyle = CREAM; g.fillRect(0, 0, PHW, PHH); g.drawImage(icon, 30, 60, 52, 52); txt(g, 'Scribe', 94, 100, '38px Georgia, serif');
      txt(g, 'What are we', PHW / 2, 400, '46px Georgia, serif', INKT, 'center'); txt(g, 'solving today?', PHW / 2, 458, '46px Georgia, serif', INKT, 'center');
      rr(g, 30, 540, PHW - 60, 300, 26, '#fff', 'rgba(0,0,0,.14)'); txt(g, 'Ask Scribe…', 60, 610, '500 28px Inter, Arial', '#a6a096'); txt(g, '+', 58, 800, '600 40px Inter, Arial', '#6a6a6a');
      const pr = t > A.camTap; rr(g, 110, 760, 62, 50, 12, pr ? '#e8d2d4' : null, '#6a6a6a', 3); g.strokeStyle = '#6a6a6a'; g.lineWidth = 3; g.beginPath(); g.arc(141, 786, 11, 0, 7); g.stroke();
      g.fillStyle = RED; g.beginPath(); g.arc(PHW - 78, 786, 30, 0, 7); g.fill(); }
    else { const fl = st === 'cam' ? 1 - u01(t, A.shutter, A.shutter + 0.22) : 0;   // the viewfinder: the laptop's card, a little askew
      g.fillStyle = '#16171a'; g.fillRect(0, 0, PHW, PHH); g.save(); g.translate(PHW / 2, 470); g.rotate(-0.04); g.drawImage(lapT.canvas, 40, 176, 1360, 580, -330, -150, 660, 281); g.restore();
      if (st === 'cam') { g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, 0, PHW, 110); g.fillRect(0, 880, PHW, 220); txt(g, 'PHOTO', PHW / 2, 905, '600 22px Inter, Arial', '#ffd43b', 'center');
        const pr = t > A.shutter - 0.08 && t < A.shutter + 0.1 ? 0.86 : 1; g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(PHW / 2, 990, 52, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(PHW / 2, 990, 42 * pr, 0, 7); g.fill();
        if (t >= A.shutter && fl > 0) { g.fillStyle = `rgba(255,255,255,${fl})`; g.fillRect(0, 0, PHW, PHH); } }
      else { const k = ease(u01(t, A.scanIn, A.scanIn + 0.3)), m = 26 * (1 - k), X0 = 16 - m, X1 = PHW - 16 + m, Y0 = 314 - m, Y1 = 608 + m;
        g.fillStyle = 'rgba(20,12,18,.5)'; g.fillRect(0, 0, PHW, Y0); g.fillRect(0, Y1, PHW, PHH - Y1);
        g.strokeStyle = RED; g.lineWidth = 4; g.strokeRect(X0, Y0, X1 - X0, Y1 - Y0); g.lineWidth = 9; g.beginPath(); g.moveTo(X0, Y0); g.lineTo(X1, Y0); g.stroke();
        for (const [x, y] of [[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill(); g.fillStyle = RED; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); }
        g.fillStyle = CREAM; g.fillRect(0, 0, PHW, 120); txt(g, 'Scan', PHW / 2, 92, '40px Georgia, serif', INKT, 'center'); g.fillRect(0, 900, PHW, 200);
        rr(g, 26, 940, 160, 80, 40, null, '#3a3a3a', 3); txt(g, 'Rotate', 106, 992, '600 26px Inter, Arial', '#3a3a3a', 'center'); rr(g, 206, 940, 308, 80, 40, t > A.keepTap ? '#5a0e14' : RED); txt(g, 'Keep page', 360, 992, '600 28px Inter, Arial', '#fff', 'center'); } }
    phT.needsUpdate = true;
  }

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
    const web = I.clone().lerp(b('ThumbProximal'), 0.35).addScaledVector(N, -0.012);   // where a pen's barrel rests: over the base of the index finger
    return { H, A: Ax, N, K, pinch, palm, web, I };
  };
  const twistTo = (Ax, N, Nd) => { const nd = Nd.clone().addScaledVector(Ax, -Nd.dot(Ax)).normalize(), nc = N.clone().addScaledVector(Ax, -N.dot(Ax)).normalize(); return Math.atan2(Ax.dot(nc.clone().cross(nd)), nc.dot(nd)); };
  function holdPose(t, P, sd, { target, axis, palmN, grip = 'pinch', pole, shape, iters = 5 }) {
    const S = sd === 'right' ? 'R' : 'L', key = sd + 'Hand';
    const Wt = target.clone().addScaledVector(axis, -0.085).addScaledVector(palmN, -0.02); let twH = 0, twF = 0, hf = null;
    const aimH = toHer(axis);
    for (let it = 0; it < iters; it++) {
      const arm = reach(sd, Wt, pole);
      Object.assign(P, { ['arm' + S]: arm, aim: { ...(P.aim || {}), [key]: aimH, ['twist.' + key]: twH, ['twist.' + sd + 'LowerArm']: twF }, hands: { ...(P.hands || {}), [S]: shape } });
      VEX.update(t, P); VEX.root.updateMatrixWorld(true);
      hf = handFrame(sd); const th = twistTo(hf.A, hf.N, palmN); twF += 0.55 * th; twH += 0.45 * th;
      Wt.add(target.clone().sub(hf[grip]));
    }
    return handFrame(sd);
  }
  const PINCH = [0.62, 0.7, 1.15, 1.3, 1.35], FLAT = [0.15, 0.1, 0.12, 0.14, 0.18];
  const nrm = (...vs) => vs.reduce((a, [k, v]) => a.addScaledVector(v, k), V()).normalize();
  // The pen leans back toward her right shoulder (D0); the fingers pinch it GRIP above the tip. The hand's orientation (yaw + pitch of
  // the wrist→knuckle axis, the palm's roll about it) is searched once at build so the barrel rests on the base of her index finger,
  // the wrist isn't bent hard, nothing dips into the page and the hand sits below-right of the tip (it must not cover the line).
  VEX.root.getWorldQuaternion(qRoot);
  const UP = fromHer(0, 1, 0), LF = fromHer(1, 0, 0), FW = fromHer(0, 0, 1);
  const D0 = nrm([-0.4, LF], [0.72, UP], [-0.56, FW]), POLE = fromHer(-0.45, -1, -0.5);
  const handDirs = (yaw, pitch, roll) => { const axis = nrm([Math.cos(yaw) * Math.cos(pitch), FW], [Math.sin(yaw) * Math.cos(pitch), LF], [Math.sin(pitch), UP]);
    const dn = UP.clone().negate().addScaledVector(axis, UP.clone().negate().dot(axis) * -1).normalize(), palmN = dn.clone().applyAxisAngle(axis, roll); return { axis, palmN }; };
  let HAND = null;
  { const Tm = paperPt(640, 800, 0.001), best = { cost: 9 };
    for (const grip of [0.036]) for (const yaw of [-0.3, 0, 0.3, 0.6, 0.9]) for (const pitch of [-0.6, -0.35, -0.1]) for (const roll of [-1.2, -0.9, -0.6, -0.3, 0, 0.3, 0.6]) {
      const { axis, palmN } = handDirs(yaw, pitch, roll), P = { ...P0, lean: 0.06 };
      const hf = holdPose(0, P, 'right', { target: Tm.clone().addScaledVector(D0, grip), axis, palmN, grip: 'pinch', pole: POLE, shape: PINCH, iters: 4 });
      const w = hf.web.clone().sub(Tm), off = w.clone().addScaledVector(D0, -w.dot(D0)).length(), el = VEX.bpos('rightLowerArm'), bend = Math.acos(clamp(hf.H.clone().sub(el).normalize().dot(hf.A), -1, 1));
      const low = Math.min(...['Hand', 'IndexProximal', 'MiddleProximal', 'LittleProximal', 'LittleIntermediate', 'LittleDistal', 'RingDistal', 'MiddleDistal', 'ThumbDistal'].map((n) => VEX.bpos('right' + n).y)) - PC.y;
      const pc = hf.palm.clone().sub(Tm), miss = hf.pinch.distanceTo(Tm.clone().addScaledVector(D0, grip));
      const cost = off + 0.05 * Math.max(0, bend - 0.45) + 3 * Math.max(0, 0.006 - low) + 0.4 * Math.max(0, pc.dot(LF) + 0.01) + 0.4 * Math.max(0, pc.dot(FW) + 0.005) + 2 * miss;
      if (cost < best.cost) Object.assign(best, { cost, yaw, pitch, roll, off, bend, low, miss });
    }
    HAND = best; console.warn('[087] pen hand', JSON.stringify(Object.fromEntries(Object.entries(best).map(([k, v]) => [k, +v.toFixed(3)])))); }
  const HD = handDirs(HAND.yaw, HAND.pitch, HAND.roll);
  /** pose her (P = the body pose) with the pen's tip at world point `tipW` (grip = how far up the barrel the fingers sit) and her left
   *  hand resting at the page's bottom-left corner; places the pen */
  function poseHands(t, P, tipW, grip = 0.036) {
    let hf = holdPose(t, P, 'right', { target: tipW.clone().addScaledVector(D0, grip), axis: HD.axis, palmN: HD.palmN, grip: 'pinch', pole: POLE, shape: PINCH, iters: 5 });
    holdPose(t, P, 'left', { target: paperPt(190, 1650, 0.016), axis: nrm([-0.2, LF], [-0.04, UP], [0.97, FW]), palmN: UP.clone().negate(), grip: 'palm', pole: fromHer(0.5, -1, -0.4), shape: FLAT, iters: 4 });
    hf = handFrame('right');
    const tipNow = hf.pinch.clone().addScaledVector(D0, -grip), D = D0.clone().lerp(hf.web.clone().sub(tipNow).normalize(), 0.5).normalize();
    pen.position.copy(tipNow); pen.quaternion.setFromUnitVectors(V(0, 1, 0), D);
    return { hf, D, tipNow };
  }

  // her right hand holding the phone up to the laptop (grip "palm": the palm behind the phone, the thumb round its edge)
  const PGRIP = [0.42, 0.06, 0.06, 0.08, 0.1];
  function posePhone(t, P, at) {
    const eye = VEX.bpos('head').add(V(0, 0.11, 0.06)), toEye = eye.clone().sub(at).normalize(), upA = UP.clone().addScaledVector(toEye, -UP.dot(toEye)).normalize();
    const hf0 = holdPose(t, P, 'right', { target: at.clone().addScaledVector(upA, -0.066).addScaledVector(toEye, -0.024), axis: upA, palmN: toEye, grip: 'palm', pole: fromHer(-0.6, -1, -0.3), shape: PGRIP, iters: 5 });
    holdPose(t, P, 'left', { target: paperPt(190, 1650, 0.016), axis: nrm([-0.2, LF], [-0.04, UP], [0.97, FW]), palmN: UP.clone().negate(), grip: 'palm', pole: fromHer(0.5, -1, -0.4), shape: FLAT, iters: 4 });
    const hf = handFrame('right'); void hf0;
    const zA = hf.N.clone(), yA = hf.A.clone().addScaledVector(zA, -hf.A.dot(zA)).normalize(), xA = yA.clone().cross(zA).normalize();
    phone.position.copy(hf.palm).addScaledVector(zA, 0.024).addScaledVector(yA, 0.066); phone.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xA, yA, zA));
    pen.position.copy(paperPt(900, 1150, 0.005)); pen.quaternion.setFromUnitVectors(V(0, 1, 0), nrm([0.9, LF], [0.02, UP], [0.4, FW]));   // the pen lies on the desk meanwhile
    return hf;
  }

  // ---------------------------------------------------------------- the pen tip's path over the page (px)
  const HOVER = 0.004;
  const pathAt = (t, keys) => { let a = keys[0]; for (const k of keys) { if (t >= k[0]) a = k; } const i = keys.indexOf(a), b = keys[Math.min(keys.length - 1, i + 1)]; const u = b === a ? 0 : ease(u01(t, Math.max(a[0], b[0] - 0.28), b[0])); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3] ?? HOVER, b[3] ?? HOVER, u)]; };
  const tap = (t, t0) => { const a = t - t0; return a > -0.07 && a < 0.1 ? 1 - Math.abs((a - 0.015) / 0.085) : 0; };
  const REST_TIP = () => paperPt(760, 1010, 0.001);
  function tipS(t) {   // point at the copied question, then write the working
    const st = drawPaper(t);
    if (st.down) return paperPt(st.tip[0], st.tip[1], 0.0006 + 0.0012 * Math.abs(Math.sin(t * 31)));
    const keys = [[T.heres - 1, 760, 1010], [T.heres + 0.2, 330, 300], [T.baby, 640, 420]];
    GROUPS.forEach((gp, gi) => { const s = groupStart(gi), e = groupEnd(gi); keys.push([gp.t0, s[0], s[1], 0.001], [gp.t1 + 0.02, e[0], e[1], 0.004]); });
    keys.push([T.tenth + 0.7, 900, 1220, HOVER]); keys.sort((a, b) => a[0] - b[0]);
    const [x, y, l] = pathAt(t, keys); return paperPt(x, y, l * (1 - Math.max(tap(t, T.heres + 0.35), tap(t, T.baby + 0.15))));
  }

  // ---------------------------------------------------------------- the phone's screen, close: the page Scribe writes (a full-frame canvas with the phone's edge)
  const ui = document.getElementById('ui');
  const app = document.createElement('canvas'); app.width = 1080; app.height = 1920; Object.assign(app.style, { position: 'absolute', left: '0', top: '0', width: '1080px', height: '1920px', display: 'none' }); ui.insertBefore(app, ui.firstChild);
  const ag = app.getContext('2d');
  const nib = (() => { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.translate(12, 84); g.rotate(-0.8); g.fillStyle = '#1a1b20'; g.fillRect(0, -10, 80, 20); g.fillStyle = '#e0b04a'; g.beginPath(); g.moveTo(0, -10); g.lineTo(-20, 0); g.lineTo(0, 10); g.fill(); return c; })();
  function drawApp(t) {
    const g = ag; g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#2a1c26'; g.fillRect(0, 0, 1080, 1920);                       // her desk behind the phone
    const X = 70, Y = 96, Wd = 940, Hd = 1728; rr(g, X - 22, Y - 22, Wd + 44, Hd + 44, 96, '#17131c'); rr(g, X, Y, Wd, Hd, 76, CREAM);
    g.save(); g.beginPath(); g.roundRect(X, Y, Wd, Hd, 76); g.clip();
    txt(g, '8:14', X + 60, Y + 66, '600 32px Inter, Arial'); g.strokeStyle = INKT; g.lineWidth = 3; g.beginPath(); g.roundRect(X + Wd - 120, Y + 40, 58, 28, 8); g.stroke(); g.fillStyle = INKT; g.fillRect(X + Wd - 114, Y + 46, 36, 16);
    g.drawImage(icon, X + 40, Y + 100, 70, 70); txt(g, 'Scribe', X + 124, Y + 152, '50px Georgia, serif'); g.fillStyle = RED; g.beginPath(); g.arc(X + Wd - 84, Y + 136, 36, 0, 7); g.fill(); txt(g, 'V', X + Wd - 84, Y + 150, '600 40px Inter, Arial', '#fff', 'center');
    g.fillStyle = 'rgba(0,0,0,.09)'; g.fillRect(X, Y + 198, Wd, 3);
    rr(g, X + Wd - 420, Y + 226, 392, 150, 28, '#e8e2d6'); g.drawImage(lapT.canvas, 40, 176, 1360, 580, X + Wd - 400, Y + 246, 170, 110); txt(g, 'Scanned pages', X + Wd - 216, Y + 296, '600 26px Inter, Arial'); txt(g, '1 page', X + Wd - 216, Y + 334, '500 24px Inter, Arial', '#6a6a6a');
    const p = sheetS.total * u01(t, T.solves, T.handwriting + 0.7), tip = sheetS.draw(p), PX = X + 24, PY = Y + 404, PWd = Math.round(Wd * 1.3), PHd = Math.round(PWd * sheetS.h / sheetS.w);
    rr(g, PX - 5, PY - 5, PWd + 10, PHd + 10, 6, '#fff'); g.drawImage(sheetS.canvas, PX, PY, PWd, PHd); g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 2; g.strokeRect(PX, PY, PWd, PHd);
    if (p > 0.01 && p < sheetS.total - 0.3) g.drawImage(nib, PX + tip[0] * PWd / sheetS.w - 9, PY + tip[1] * PHd / sheetS.h - 87, 96, 96);
    g.fillStyle = CREAM; g.fillRect(X, Y + Hd - 150, Wd, 150); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(X, Y + Hd - 150, Wd, 3);
    const done = p >= sheetS.total - 0.01; txt(g, '1 page', X + 50, Y + Hd - 66, '500 32px Inter, Arial', '#6a6a6a');
    if (!done) { txt(g, 'Pause', X + 250, Y + Hd - 66, '600 34px Inter, Arial', '#3a3a3a'); rr(g, X + 400, Y + Hd - 110, 230, 64, 32, RED); txt(g, 'Finish now', X + 515, Y + Hd - 66, '600 34px Inter, Arial', '#fff', 'center'); }
    else { txt(g, 'Shuffle', X + 250, Y + Hd - 66, '600 34px Inter, Arial', '#3a3a3a'); txt(g, 'Replay', X + 420, Y + Hd - 66, '600 34px Inter, Arial', '#3a3a3a'); txt(g, 'Export PDF', X + 600, Y + Hd - 66, '600 34px Inter, Arial', RED); }
    g.restore();
  }

  // ---------------------------------------------------------------- text layer: creator captions + the reference's two stickers (red at the start, blue at the end)
  const st = document.createElement('style'); st.textContent = `
    .cap { position: absolute; left: 50%; transform: translate(-50%, -50%); max-width: 880px; padding: 14px 28px 16px; border-radius: 18px; background: #fff; color: #111; font: 600 50px/1.18 Inter, 'Helvetica Neue', Arial, sans-serif; text-align: center; white-space: nowrap; box-shadow: 0 6px 22px rgba(0,0,0,.28); }
    .stk { position: absolute; left: 50%; padding: 16px 30px 18px; border-radius: 16px; background: #e5403a; color: #fff; font: 600 56px/1.16 Inter, 'Helvetica Neue', Arial, sans-serif; text-align: center; white-space: nowrap; box-shadow: 0 8px 26px rgba(0,0,0,.32); }`;
  document.head.appendChild(st);
  const cap = document.createElement('div'); cap.className = 'cap'; ui.appendChild(cap);
  const CH = { hook: null,
    read: [['If two x minus y is ten,', 7], ['what is four to the x,', 6], ['over two to the y?', 5]],
    stuck: [["Don't know how?", 3], ['Aww.', 1], ['Let mommy show you', 4], ['a little cheat.', 3]],
    snap: [['Open Scribe,', 2], ['and snap a picture', 4], ['of the question.', 3]],
    cook: [['It solves it,', 3], ['and writes every step', 4], ['in your own handwriting.', 4]],
    explain: [["Here's the trick, baby.", 4], ['Four is two squared,', 4], ['so four to the x', 5], ['is two to the two x.', 6], ['Dividing?', 1], ['Subtract the exponents.', 3], ['Two to the two x minus y.', 7], ['And two x minus y is ten.', 7], ['So, two to the tenth.', 5]],
    cta: [['Stuck on your homework like that?', 6], ['Try Scribe.', 2]] };
  const CAPS = [];
  for (const id of story.order) { const ch = CH[id], ws = B[id].w; if (!ch) continue; let i = 0; for (const [text, n] of ch) { if (text) CAPS.push({ text, t0: ws[i][1], t1: ws[i + n - 1][2] }); i += n; } if (i !== ws.length) throw new Error(`captions: beat ${id} has ${ws.length} words, chunks cover ${i}`); }
  CAPS.forEach((c, i) => { const nx = CAPS[i + 1]; c.end = c.t1; c.t1 = nx && nx.t0 - c.t1 < 0.45 ? nx.t0 : c.t1 + 0.25; });

  // ---------------------------------------------------------------- shots
  const lips = (t) => { const w = story.words.find((x) => t >= x.t0 && t < x.t1 - 0.03); if (!w) return { mouth: 0 }; const v = (w.w.toLowerCase().match(/[aeiouy]/g) || ['a']).map((c) => (c === 'y' ? 'i' : c)), u = clamp((t - w.t0) / Math.max(0.08, w.t1 - w.t0 - 0.03)) * v.length, i = Math.min(v.length - 1, Math.floor(u)); return { mouth: 0.22 + 0.55 * Math.sin(Math.PI * (u - i)), vowel: v[i] }; };
  const lids = (t, base = 0.03) => ((((t + 0.4) % 3.6) < 0.12) ? 1 : base);
  const CONF = (t, x = {}) => ({ relaxed: 0.08, angry: 0.12, blink: lids(t), ...x });
  const eyesW = () => VEX.bpos('leftEye').add(VEX.bpos('rightEye')).multiplyScalar(0.5);
  function faceFrame(c) { const E = eyesW(), C = V(...c.pos), a = Math.atan2(E.y - C.y, Math.hypot(E.x - C.x, E.z - C.z)), th = a - Math.atan((1 - 2 * c.frac) * Math.tan(c.fov * PI / 360)); return { ...c, look: [c.at[0], C.y + Math.tan(th) * Math.hypot(c.at[0] - C.x, c.at[1] - C.z), c.at[1]] }; }
  // the reference's selfies are held low, looking up at him; three slightly different framings
  const selfie = (t, t0, t1, o = {}) => ({ pos: [P0.x + (o.dx ?? 0.04), HEADY - (o.low ?? 0.16), P0.z + (o.d ?? 0.86) - 0.05 * u01(t, t0, t1)], at: [P0.x, P0.z + 0.03], frac: o.frac ?? 0.37, fov: o.fov ?? 52 });
  const EYE = () => VEX.bpos('head').add(V(0, 0.11, 0.07));
  const povPaper = (t, t0, t1, cx, cy) => { const c = paperPt(cx, cy), k = u01(t, t0, t1); return { pos: [c.x + 0.004 * Math.sin(t * 0.9), c.y + 0.405 - 0.022 * k, c.z + 0.003 * Math.sin(t * 0.7 + 1)], look: [c.x, c.y, c.z], fov: 48, up: V(0, 0, 1) }; };
  const LAPC = lapPt(0.5, 0.56), PHONE_AT = () => EYE().lerp(lapPt(0.5, 0.45), 0.46).add(V(-0.015, -0.01, 0));
  const SH = [
    { id: 'face1', t0: 0, vex: (t) => ({ lean: 0.08, tilt: 0.08, nod: -0.16, turn: 0.04, look: [0, 0.05], face: CONF(t, { surprised: 0.12 }) }), tip: REST_TIP, cam: (t) => selfie(t, 0, T.ifW) },
    { id: 'laptop', t0: T.ifW - 0.12, pov: true, vex: () => ({ lean: 0.04 }), tip: REST_TIP, cam: (t) => { const e = EYE(), k = u01(t, T.ifW, T.dont); return { pos: [e.x + 0.004 * Math.sin(t), e.y, e.z], look: lapPt(0.4, 0.6).toArray(), fov: 29 - 2.5 * k, up: V(0, 1, 0) }; } },
    { id: 'face2', t0: T.dont - 0.12, vex: (t) => { const aw = ease(u01(t, T.aww - 0.15, T.aww + 0.15)) * (1 - ease(u01(t, T.let - 0.2, T.let))); return { lean: 0.08, tilt: lerp(-0.08, 0.1, ease(u01(t, T.let - 0.2, T.let + 0.1))) - 0.08 * aw, nod: -0.16 + 0.08 * aw, turn: -0.04, look: [0, 0.05],
      face: CONF(t, { relaxed: 0.1 + 0.2 * aw + (t > T.let ? 0.14 : 0), angry: 0.16 * (1 - aw), blinkLeft: t > T.cheat + 0.1 && t < T.cheat + 0.55 ? 1 : 0 }) }; }, tip: REST_TIP, cam: (t) => selfie(t, T.dont, T.open, { dx: -0.07, low: 0.22, d: 0.95, frac: 0.34 }) },
    { id: 'snap', t0: T.open - 0.1, pov: true, phone: true, vex: () => ({ lean: 0.04 }), cam: (t) => { const e = EYE(), k = u01(t, T.open, T.it); return { pos: [e.x, e.y, e.z], look: PHONE_AT().lerp(LAPC, 0.25).toArray(), fov: 50 - 4 * k, up: V(0, 1, 0) }; } },
    { id: 'solution', t0: T.it - 0.1, app: true, capY: 0.86 },
    { id: 'paper', t0: T.heres - 0.1, pov: true, grip: (t) => lerp(0.066, 0.036, ease(u01(t, T.four1 - 0.55, T.four1 - 0.15))), vex: () => ({ lean: 0.06 }), tip: tipS, cam: (t) => povPaper(t, T.heres, T.stuck, 560, 660) },
    { id: 'face3', t0: T.stuck - 0.12, vex: (t) => ({ lean: 0.08, tilt: -0.09, nod: -0.16, turn: 0.05, look: [0, 0.05], face: CONF(t, { relaxed: 0.16, blinkLeft: t > T.tryW + 0.55 && t < T.tryW + 1.1 ? 1 : 0 }) }), tip: REST_TIP, cam: (t) => selfie(t, T.stuck, story.duration, { dx: 0.1, low: 0.12, d: 0.82 }) },
  ];
  SH.forEach((s2, i) => (s2.t1 = SH[i + 1]?.t0 ?? story.duration));
  window.EDSTUDIO_CUTS = SH.slice(1).map((s2) => s2.t0);
  for (const c of CAPS) for (const cut of window.EDSTUDIO_CUTS) if (cut > c.end - 0.2 && cut < c.t1) c.t1 = cut;
  const stickers = [
    { lines: ['This is the hardest', 'question on this', "year's SAT"], t0: 0.05, t1: SH[1].t0, y: 0.125, bg: '#e5403a' },
    { lines: ['Try Scribe', 'today'], t0: SH[6].t0 + 0.05, t1: 1e9, y: 0.12, bg: '#3f8ef0' },
  ].map((s) => { const el = document.createElement('div'); el.className = 'stk'; el.innerHTML = s.lines.join('<br>'); el.style.top = `${s.y * 1920}px`; el.style.background = s.bg; ui.appendChild(el); return { ...s, el }; });
  let capKey = '';
  function text(t, sh) {
    const c = CAPS.find((q) => t >= q.t0 && t < q.t1), y = sh.app ? (sh.capY ?? 0.705) : sh.pov ? (sh.id === 'laptop' ? 0.8 : sh.id === 'snap' ? 0.86 : 0.745) : 0.72, key = c ? c.text + y : '';
    if (key !== capKey) { capKey = key; cap.style.display = c ? 'block' : 'none'; if (c) { cap.textContent = c.text; cap.style.top = `${y * 1920}px`; } }
    for (const s of stickers) { const on = t >= s.t0 && t < s.t1; s.el.style.display = on ? 'block' : 'none'; if (on) { const k = boing(u01(t, s.t0, s.t0 + 0.22)); s.el.style.transform = `translate(-50%, -50%) scale(${k.toFixed(3)})`; } }
  }

  const upY = V(0, 1, 0);
  function update(t) {
    const sh = SH.find((s2) => t >= s2.t0 && t < s2.t1) || SH[SH.length - 1];
    DM.setPower(0.8, 0.3); DM.lights.key.intensity = 1.7 * 0.8 * 0.6;
    drawPaper(t); drawPhone(t);
    app.style.display = sh.app ? 'block' : 'none';
    if (sh.app) { drawApp(t); text(t, sh); return; }
    VEX.H.head.scale.setScalar(sh.pov && !DBG ? 0.001 : 1.08); for (const c of CUFFS) c.visible = !sh.pov;
    const v = sh.vex(t), P = { ...P0, ...lips(t), sway: 0.06, ...v };
    phone.visible = !!sh.phone; lap.visible = !!sh.pov;   // the selfie lens sits where the laptop's lid is: the laptop is only in the POV shots
    let hf;
    if (sh.phone) hf = posePhone(t, P, PHONE_AT()); else hf = poseHands(t, P, sh.tip(t), typeof sh.grip === 'function' ? sh.grip(t) : sh.grip ?? 0.036).hf;
    perk();
    let cam = sh.cam(t); if (cam.frac) cam = faceFrame(cam);
    if (DBG) { const h = hf.H; cam = DBG === 'side' ? { pos: [h.x - 0.6, h.y + 0.12, h.z + 0.05], look: [h.x, h.y, h.z], fov: 40 } : { pos: [h.x + 0.1, h.y + 0.25, h.z + 0.6], look: [h.x, h.y, h.z], fov: 40 }; }
    studio.camera.up.copy(cam.up || upY);
    studio.camera.near = 0.02; studio.camera.far = 60; studio.camera.updateProjectionMatrix();
    studio.setCamera(cam.pos, cam.look, cam.fov, t, sh.pov ? 0.0015 : 0.003);
    { const d = Math.max(0.4, studio.camera.position.distanceTo(V(...cam.look))); fill.position.copy(studio.camera.position).add(sh.pov ? V(0, 0, -0.1) : V(0, 0.12, 0)); fill.intensity = sh.pov ? 0.2 : 0.6 * Math.min(1.4, 0.24 * Math.pow(d, 1.6)) * (d < 1.2 ? 0.8 : 1); }
    text(t, sh);
  }
  update(0);
  return { update };
}
