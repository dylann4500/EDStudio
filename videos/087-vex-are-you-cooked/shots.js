// 087 — "Let's play: are you cooked?" (Scribe lane, Vex UGC DUPE, SMOOTH render: no pixel pass — user, Nov 17: "don't do the
// pixel goth mommy… the regular, properly rendered goth mommy… clone it, but in our animation style… for Scribe").
// Reference (structure only; every line, problem, screen and drawing here is ours): a tutor's 50 s creator ad for a homework app,
// tiktok.com/@your.big.brain.tutor/video/7421611286431190318 (23.3M views, checked Nov 17):
//   0–2 s    selfie at her desk, a red sticker "Let's play are you cooked"
//   2–10 s   top-down on a workbook page, her pen pointing at question 14 (an exponent-rule SAT question, A–D)
//   10–11 s  back to her face: "I don't have to worry because I have the app…"
//   11–31 s  a screen recording of the app: icon → splash → snap the question → the answer → ask for more → other subjects → tutor
//   31–47 s  back to the page: she solves it by hand (x^a · x^b = x^(a+b)), circles the choice
//   47–50 s  the app's answer again, a red sticker "your answer is verified with…"
// Ours, beat for beat: Vex at a tall desk in her dorm room (engine/build/dorm.js, 073's smooth toon look), a POV top-down on her
// workbook with her REAL hands (066's hold kit: a two-bone reach + palm twist, the pen placed from the hand bones every frame; the
// head bone is scaled away so the lens sits where her eyes are), the Scribe app as a full-frame "screen recording" canvas
// (README §Scanning: the phone's camera → the scan screen with four corners → Keep page; §The writing desk: the page is written on
// screen stroke by stroke; §Follow-ups: "show more steps" continues the assignment; subjects: engine/build/subjects.js packs;
// Replay, a feature no Vex reel had shown), then her own working on the page and "my answer matches Scribe".
// Text layer (script.json "mode": "pov" → the engine draws none): the reference's creator-caption look, white rounded boxes with
// black text, and its red stickers. No end card: the dupe ends like the reference, on the product + her face.
// Math: 2^3 · 2^7 · 2^5 · 2^4 · 2^1 = 2^(3+7+5+4+1) = 2^20 → choice C (A 2^7, B 2^19, D 2^420 = the exponents multiplied).
import * as THREE from 'three';
import { makeVroid, dressGoth } from '@engine/vroid.js';
import { loadHand, loadImg, makeSheet, writeHand, penKit } from '@engine/build/scribe.js';
import { subjectSheet } from '@engine/build/subjects.js';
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
  const T = {
    cooked1: W('hook', 'cooked'), number: W('q', 'number'), fourteen: W('q', 'fourteen'), evaluate: W('q', 'evaluate'),
    two: [1, 2, 3, 4, 5].map((n) => W('q', 'two', n)), pw: ['third', 'seventh', 'fifth', 'fourth', 'first'].map((w) => W('q', w)),
    no: W('q', 'no'), calc: W('q', 'calculator'), cant: W('q', 'cant'), ten: W('q', 'ten'), aww: W('q', 'aww'), baby: W('q', 'baby'), youre: W('q', 'youre'), cooked2: W('q', 'cooked'),
    me: B.me.t0, idont: W('me', 'because'), because: W('me', 'because'), scribe1: W('me', 'scribe'),
    snapB: B.snap.t0, snap: W('snap', 'snap'), question: W('snap', 'question'),
    writeB: B.write.t0, solves: W('write', 'solves'), written: W('write', 'written'), handwriting: W('write', 'handwriting'),
    moreB: B.more.t0, type: W('more', 'type'), show: W('more', 'show'), steps1: W('more', 'steps'), and2: W('more', 'and'), extra: W('more', 'extra'),
    subB: B.subjects.t0, math: W('subjects', 'math'), chem: W('subjects', 'chemistry'), phys: W('subjects', 'physics'), bio: W('subjects', 'bio'), econ: W('subjects', 'econ'), youName: W('subjects', 'you'),
    tutorB: B.tutor.t0, cheater: W('tutor', 'cheater'), hw2: W('tutor', 'handwriting'),
    solveB: B.solve.t0, trick: W('solve', 'trick'), same: W('solve', 'same'), base: W('solve', 'base'), just: W('solve', 'just'), exponents: W('solve', 'exponents'),
    three: W('solve', 'three'), seven: W('solve', 'seven'), five: W('solve', 'five'), four: W('solve', 'four'), one: W('solve', 'one'), twenty: W('solve', 'twenty'),
    so: W('solve', 'so'), twentieth: W('solve', 'twentieth'), thats: W('solve', 'thats'), c: W('solve', 'c'),
    endB: B.end.t0, matches: W('end', 'matches'), scribe2: W('end', 'scribe'), not: W('bye', 'mommys'), cooked3: W('bye', 'cooked'),
  };
  // the app's own clock (taps and transitions)
  const A = { tapIcon: T.because + 0.3, shutter: T.snap + 0.12, keepTap: T.question + 0.3, sendTap: T.writeB - 0.2, typeA: T.type + 0.12, typeB: T.steps1 + 0.38,
    send2: T.steps1 + 0.5, scrollA: T.and2 - 0.05, scrollB: T.and2 + 0.42, writeB0: T.and2 + 0.35, replayTap: T.tutorB + 0.32 };
  A.open = A.tapIcon + 0.12; A.scanIn = A.shutter + 0.3; A.composer = A.keepTap + 0.2;

  // ---------------------------------------------------------------- the dorm (073): Vex's goth room upstairs, evening
  const DM = buildDorm(studio), FY = DD.FY;
  scene.fog = null;
  DM.lights.hemi.color.set(0xd6c6f0);
  [['BIO 101', 0x3a8a4a], ['CHEM', 0x8a3a9a], ['CALC', 0xc8462a]].forEach(([tt, c], i) => { const b = makeTextbook(tt, c, { w: 0.4, h: 0.08, d: 0.3 }); const g = b.g || b; DM.ride(g, -1.55, -2.95, i * 0.085); g.rotation.y = 0.2 * (i - 1); });
  { const F = makeMiniFridge(); const g = F.g || F; DM.ride(g, 2.45, -3.1); }
  const toon = (c, x = {}) => new THREE.MeshToonMaterial({ color: c, ...x });
  const mk = (geo, mat, parent, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };

  // ---------------------------------------------------------------- handwriting + Scribe sheets
  const G = await loadHand('/videos/049-scribe-promo/hand.json'), icon = await loadImg('/videos/049-scribe-promo/scribe-icon.png');
  const INK = '#26346b', RED = '#9a1c25';
  const ringFig = (cx, dy, rx, ry, seed) => ({ y }) => penKit(G, seed).ellipse(cx, y + dy, rx, ry);
  const sheetOpts = { rich: true, name: 'Vex', title: 'SAT PRACTICE · MATH', note: 'Section 3  ·  no calculator  ·  show your work', page: 'p. 214', qFont: '500 36px Georgia, serif', qLineH: 46 };
  const QTEXT = '14. Evaluate  2³ · 2⁷ · 2⁵ · 2⁴ · 2¹';
  const sheetA = makeSheet(G, { ...sheetOpts, seed: 31, problems: [
    { q: QTEXT, h: 1, a: '2^3·2^7·2^5·2^4·2^1\n= 2^{3+7+5+4+1}\n= 2^{20}     → C', at: [120, 160], au: 46, lineH: 2.1, fig: ringFig(216, 86 + 2 * 2.1 * 46 + 40, 124, 56, 7) }] });
  const sheetB = makeSheet(G, { ...sheetOpts, seed: 47, problems: [
    { q: QTEXT, h: 1, a: 'same base → add the exponents\nx^a·x^b = x^{a+b}\n2^3·2^7·2^5·2^4·2^1 = 2^{3+7+5+4+1}\n3+7+5+4+1 = 20\n= 2^{20}     → C', at: [120, 150], au: 35, lineH: 2.15, fig: ringFig(192, 76 + 4 * 2.15 * 35 + 52, 100, 45, 9) }] });
  const PACKS = [['Chemistry', 'chemistry'], ['Physics', 'physics'], ['Biology', 'biology'], ['Economics', 'economics']].map(([label, key]) => { const s = subjectSheet(G, key, { name: 'Vex' }); s.draw(s.total + 1, true); return { label, s }; });

  // ---------------------------------------------------------------- the workbook page on her desk (a canvas: print + her own pen work)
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
  // what was already on the page (question 13, done earlier) + the four strokes of this reel's working
  const PRE = [...writeHand(G, '2^{x+1} = 2^7', { x: 470, y: 150, u: 46, seed: 5 }), ...writeHand(G, 'x+1 = 7', { x: 520, y: 252, u: 46, seed: 6 }), ...writeHand(G, 'x = 6', { x: 560, y: 352, u: 48, seed: 8 }), ...penKit(G, 4).line([548, 372], [716, 368])];
  const kit = penKit(G, 12, { line: 4.4 });
  const GROUPS = [   // [t0, t1, items]: the rule, the sum, the answer, the ring round choice C
    [T.same - 0.05, T.exponents + 0.7, writeHand(G, 'x^a·x^b = x^{a+b}', { x: 468, y: 716, u: 50, seed: 3 })],
    [T.three - 0.05, T.twenty + 0.5, writeHand(G, '3+7+5+4+1 = 20', { x: 452, y: 838, u: 46, seed: 9 })],
    [T.so + 0.1, T.twentieth + 0.5, writeHand(G, '2^{20}', { x: 610, y: 990, u: 78, seed: 2 })],
    [T.thats + 0.05, T.c + 0.32, kit.ellipse(258, 824, 118, 37)],
  ].map(([t0, t1, items]) => ({ t0, t1, items, total: items.reduce((s, it) => s + wOf(it), 0) }));
  const QX = [];   // where each power sits on the printed line (the pen points at them as she reads)
  function printPage(g) {
    g.fillStyle = '#fbf9f2'; g.fillRect(0, 0, PGW, PGH);
    g.fillStyle = '#1c1c1e'; g.textBaseline = 'alphabetic';
    const pow = (x, y, base, exp, size, wt = 500) => { g.font = `${wt} ${size}px Georgia, serif`; g.fillText(base, x, y); const w = g.measureText(base).width; g.font = `${wt} ${Math.round(size * 0.62)}px Georgia, serif`; g.fillText(exp, x + w + 2, y - size * 0.44); return x + w + g.measureText(exp).width + 4; };
    g.font = '500 40px Georgia, serif'; g.fillText('C)   14', 170, 84); g.fillText('D)   16', 170, 150);
    g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(90, 470, PGW - 180, 2); g.fillStyle = '#1c1c1e';
    g.font = '700 46px Georgia, serif'; g.fillText('14.', 96, 580); g.font = '500 46px Georgia, serif'; g.fillText('Evaluate', 176, 580);
    let x = 176 + g.measureText('Evaluate').width + 22; QX.length = 0;
    [[3], [7], [5], [4], [1]].forEach(([e], i) => { QX.push(x + 20); x = pow(x, 580, '2', String(e), 46); if (i < 4) { g.font = '500 46px Georgia, serif'; g.fillText('·', x + 8, 580); x += 36; } });
    g.font = '500 46px Georgia, serif'; g.fillText('.', x + 2, 580);
    [['A)', '7'], ['B)', '19'], ['C)', '20'], ['D)', '420']].forEach(([l, e], i) => { const y = 690 + i * 74; g.font = '500 42px Georgia, serif'; g.fillText(l, 170, y); pow(246, y, '2', e, 42); });
    g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(90, 1090, PGW - 180, 2); g.fillStyle = '#1c1c1e';
    g.font = '700 46px Georgia, serif'; g.fillText('15.', 96, 1190); g.font = '500 46px Georgia, serif'; g.fillText('If  √x = 4,  which of the following', 176, 1190); g.fillText('is the value of  x ?', 176, 1250);
    g.font = '500 42px Georgia, serif'; g.fillText('A)   2', 170, 1340); g.fillText('B)   8', 170, 1410);
    g.fillStyle = '#8a8a8a'; g.font = '500 26px Georgia, serif'; g.fillText('PRACTICE TEST 4  ·  MATH', 96, 44); g.fillText('214', PGW - 150, 44);
  }
  const printed = document.createElement('canvas'); printed.width = PGW; printed.height = PGH; { const g = printed.getContext('2d'); printPage(g); for (const it of PRE) drawItem(g, it, 1); }
  let pgKey = '';
  /** the page at time t; returns the pen state {tip: [px, py], down} for her hand */
  function drawPaper(t) {
    let tip = null, down = false, cur = -1; const fr = GROUPS.map((gp) => u01(t, gp.t0, gp.t1));
    const key = fr.map((f) => Math.round(f * 400)).join(','), redraw = key !== pgKey; pgKey = key;
    if (redraw) pgx.drawImage(printed, 0, 0);
    GROUPS.forEach((gp, gi) => {
      const p = fr[gi] * gp.total; let acc = 0;
      for (const it of gp.items) { const wt = wOf(it); if (acc >= p) break; const f = Math.min(1, (p - acc) / wt); if (redraw) drawItem(pgx, it, f); if (fr[gi] < 1) { tip = tipOf(it, f); down = true; cur = gi; } acc += wt; }
    });
    if (redraw) pgT.needsUpdate = true;
    return { tip, down, cur };
  }
  drawPaper(0);
  const groupStart = (gi) => tipOf(GROUPS[gi].items[0], 0), groupEnd = (gi) => { const its = GROUPS[gi].items; return tipOf(its[its.length - 1], 1); };

  // ---------------------------------------------------------------- Vex (067's look), her desk, the page, the pen
  const body = await shadeBody('/videos/054-goth-tutor/vex-body2.png');
  const VEX = await makeVroid('/videos/054-goth-tutor/vex.vrm', { textures: { Body_00_SKIN: body }, bust: 1.22, thigh: 1.4, calf: 1.15, head: 1.08, eyes: 1.24 });
  dressGoth(VEX); scene.add(VEX.root); VEX.root.rotation.order = 'YXZ';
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
  // the open workbook: her page (right) + the facing page (left)
  const PC = V(P0.x - 0.03, DESK_Y + 0.014, P0.z + 0.31);   // page centre
  const paperBasis = new THREE.Matrix4().makeBasis(V(-1, 0, 0), V(0, 0, 1), V(0, 1, 0));
  mk(new THREE.BoxGeometry(PW * 2 + 0.02, 0.012, PH + 0.012), toon(0xe9e4d6), desk, PC.x + PW / 2, DESK_Y + 0.006, PC.z);
  const paperM = new THREE.MeshLambertMaterial({ map: pgT, emissive: 0xffffff, emissiveMap: pgT, emissiveIntensity: 0.5 });
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), paperM); paper.quaternion.setFromRotationMatrix(paperBasis); paper.position.copy(PC); paper.receiveShadow = true; desk.add(paper);
  { const c = document.createElement('canvas'); c.width = 550; c.height = 725; const g = c.getContext('2d'); g.fillStyle = '#f8f5ec'; g.fillRect(0, 0, 550, 725); g.fillStyle = '#8a8a8a'; g.font = '500 14px Georgia, serif'; g.fillText('213', 60, 24);
    g.fillStyle = '#1c1c1e'; for (let q = 0; q < 4; q++) { const y = 70 + q * 165; g.font = '700 22px Georgia, serif'; g.fillText(`${9 + q}.`, 46, y); g.fillStyle = '#3a3a3a'; for (let i = 0; i < 2; i++) g.fillRect(90, y - 14 + i * 26, i ? 250 : 380, 5); for (let i = 0; i < 4; i++) g.fillRect(84, y + 48 + i * 22, 70 + ((q * 3 + i * 5) % 4) * 14, 4); g.fillStyle = '#1c1c1e'; }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    const left = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshLambertMaterial({ map: tx, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: 0.5 })); left.quaternion.setFromRotationMatrix(paperBasis); left.position.set(PC.x + PW + 0.004, PC.y, PC.z); left.receiveShadow = true; desk.add(left);
    mk(new THREE.BoxGeometry(0.004, 0.002, PH), toon(0xb8b2a2), desk, PC.x + PW / 2 + 0.002, PC.y + 0.0005, PC.z); }
  { // a lined notebook under the workbook's far edge (the desk beyond the page read as a black band at the top of the POV frame)
    const c = document.createElement('canvas'); c.width = 660; c.height = 500; const g = c.getContext('2d'); g.fillStyle = '#f4efe2'; g.fillRect(0, 0, 660, 500); g.strokeStyle = 'rgba(90,120,190,.45)'; g.lineWidth = 2; for (let y = 46; y < 500; y += 38) { g.beginPath(); g.moveTo(0, y); g.lineTo(660, y); g.stroke(); } g.strokeStyle = 'rgba(220,90,90,.55)'; g.beginPath(); g.moveTo(70, 0); g.lineTo(70, 500); g.stroke();
    for (const it of [...writeHand(G, 'exponent rules', { x: 96, y: 372, u: 30, seed: 14 }), ...writeHand(G, 'x^a·x^b = ?', { x: 96, y: 448, u: 30, seed: 15 })]) drawItem(g, it, 1);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    const nb = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3 * 500 / 660), new THREE.MeshLambertMaterial({ map: tx, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: 0.42 })); nb.quaternion.setFromRotationMatrix(paperBasis); nb.rotateZ(0.05); nb.position.set(PC.x + 0.03, DESK_Y + 0.003, PC.z + PH / 2 + 0.085); nb.receiveShadow = true; desk.add(nb); }
  const paperPt = (px, py, lift = 0) => V(PC.x - (px / PGW - 0.5) * PW, PC.y + lift, PC.z + (0.5 - py / PGH) * PH);
  // desk dressing (outside the page's frame): a mug, a second book, her phone, a lamp
  { const mug = mk(new THREE.CylinderGeometry(0.04, 0.035, 0.09, 20), toon(0x16141a), desk, P0.x - 0.42, DESK_Y + 0.045, P0.z + 0.42); const hd = mk(new THREE.TorusGeometry(0.026, 0.007, 8, 16), toon(0x16141a), mug, -0.045, 0, 0); hd.rotation.y = 0; mk(new THREE.CylinderGeometry(0.035, 0.035, 0.004, 20), toon(0x5a3420), mug, 0, 0.04, 0);
    const b = makeTextbook('SAT PREP', 0x7a3fd0, { w: 0.24, h: 0.035, d: 0.3 }); const bg = b.g || b; desk.add(bg); bg.position.set(P0.x + 0.56, DESK_Y, P0.z + 0.42); bg.rotation.y = 0.25;
    const ph = mk(new THREE.BoxGeometry(0.075, 0.009, 0.155), toon(0x2a1a34), desk, P0.x - 0.3, DESK_Y + 0.0045, P0.z + 0.56); ph.rotation.y = 0.3;
    const L = makeDeskLamp(); const lg = L.g || L; desk.add(lg); lg.position.set(P0.x + 0.6, DESK_Y, P0.z + 0.2); lg.rotation.y = -0.6; if (L.set) L.set(1); if (L.light) { L.light.intensity = 0.35; L.light.distance = 1.2; } }
  // the pen: origin at the tip, +y along the barrel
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

  // ---------------------------------------------------------------- the pen tip's path over the page (px), per paper shot
  const HOVER = 0.004;
  const pathAt = (t, keys) => { let a = keys[0]; for (const k of keys) { if (t >= k[0]) a = k; } const i = keys.indexOf(a), b = keys[Math.min(keys.length - 1, i + 1)]; const u = b === a ? 0 : ease(u01(t, Math.max(a[0], b[0] - 0.28), b[0])); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3] ?? HOVER, b[3] ?? HOVER, u)]; };
  const tap = (t, t0) => { const a = t - t0; return a > -0.07 && a < 0.1 ? 1 - Math.abs((a - 0.015) / 0.085) : 0; };
  const REST_PX = [760, 980];
  const POINT = [[0, 700, 960], [T.number, 110, 608], [T.evaluate, 250, 612], ...T.pw.map((tt, i) => [T.two[i] + 0.02, 0, 0, HOVER]).map((k, i) => [k[0], QX[i], 598]), [T.no, 400, 660], [T.calc + 0.3, 520, 664], [T.cant, 700, 920]];
  function tipQ(t) { const [x, y, l] = pathAt(t, POINT); const tp = Math.max(tap(t, T.fourteen), ...T.pw.map((tt) => tap(t, tt + 0.05)), tap(t, T.calc + 0.1), tap(t, T.calc + 0.4)); return paperPt(x, y + 6 * Math.sin(t * 2.1), l * (1 - tp)); }
  function tipS(t) {   // solve: point at the bases, then write the four groups
    const st = drawPaper(t);
    if (st.down) return paperPt(st.tip[0], st.tip[1], 0.0006 + 0.0012 * Math.abs(Math.sin(t * 31)));
    const keys = [[T.solveB - 1, 760, 960], [T.solveB + 0.15, QX[0], 610], [T.trick - 0.05, QX[2], 612], [T.trick + 0.3, QX[4], 610]];
    GROUPS.forEach((gp, gi) => { const s = groupStart(gi), e = groupEnd(gi); keys.push([gp.t0, s[0], s[1], 0.001], [gp.t1 + 0.02, e[0], e[1], 0.004]); });
    keys.push([T.c + 0.72, 900, 1180, HOVER]);
    keys.sort((a, b) => a[0] - b[0]);
    const [x, y, l] = pathAt(t, keys); const tp = Math.max(tap(t, T.solveB + 0.3), tap(t, T.trick + 0.1));
    return paperPt(x, y, l * (1 - tp));
  }

  // ---------------------------------------------------------------- the Scribe app: a full-frame "screen recording" canvas (1080 × 1920)
  const ui = document.getElementById('ui');
  const app = document.createElement('canvas'); app.width = 1080; app.height = 1920; Object.assign(app.style, { position: 'absolute', left: '0', top: '0', width: '1080px', height: '1920px', display: 'none' }); ui.insertBefore(app, ui.firstChild);
  const ag = app.getContext('2d'); const CREAM = '#f3f1eb', INKT = '#1d1d1d';
  const nib = (() => { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.translate(12, 84); g.rotate(-0.8); g.fillStyle = '#1a1b20'; g.fillRect(0, -10, 80, 20); g.fillStyle = '#e0b04a'; g.beginPath(); g.moveTo(0, -10); g.lineTo(-20, 0); g.lineTo(0, 10); g.fill(); return c; })();
  const rr = (g, x, y, w, h, r, fillS, strokeS, lw = 2) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fillS) { g.fillStyle = fillS; g.fill(); } if (strokeS) { g.strokeStyle = strokeS; g.lineWidth = lw; g.stroke(); } };
  const txt = (g, s, x, y, font, color = INKT, align = 'left') => { g.font = font; g.fillStyle = color; g.textAlign = align; g.fillText(s, x, y); g.textAlign = 'left'; };
  const finger = (g, x, y, k) => { if (k <= 0 || k >= 1) return; const r = 34 + 30 * k; g.fillStyle = `rgba(60,60,70,${0.34 * (1 - k)})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = `rgba(255,255,255,${0.9 * (1 - k)})`; g.lineWidth = 5; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); };
  const status = (g, dark) => { const c = dark ? '#ffffff' : INKT; txt(g, '8:14', 64, 74, '600 36px Inter, Arial', c); g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.roundRect(946, 46, 62, 30, 8); g.stroke(); g.fillStyle = c; g.fillRect(952, 52, 38, 18); g.fillRect(1011, 55, 5, 12); for (let i = 0; i < 4; i++) g.fillRect(858 + i * 14, 72 - 8 - i * 6, 9, 8 + i * 6); };
  const topBar = (g) => { g.fillStyle = CREAM; g.fillRect(0, 0, 1080, 226); status(g, false); g.drawImage(icon, 44, 112, 78, 78); txt(g, 'Scribe', 140, 172, '56px Georgia, serif'); g.fillStyle = RED; g.beginPath(); g.arc(984, 152, 40, 0, 7); g.fill(); txt(g, 'V', 984, 168, '600 44px Inter, Arial', '#fff', 'center'); g.fillStyle = 'rgba(0,0,0,.09)'; g.fillRect(0, 224, 1080, 3); };
  // the photo she takes: the workbook page on the desk, a little askew
  const PHO = { cx: 548, cy: 930, w: 930, a: -0.045 }; PHO.h = PHO.w * PGH / PGW;
  const photoPt = (u, v) => { const x = (u - 0.5) * PHO.w, y = (v - 0.5) * PHO.h, c = Math.cos(PHO.a), s = Math.sin(PHO.a); return [PHO.cx + x * c - y * s, PHO.cy + x * s + y * c]; };
  const drawPhoto = (g) => { g.fillStyle = '#33222d'; g.fillRect(0, 0, 1080, 1920); g.save(); g.translate(PHO.cx, PHO.cy); g.rotate(PHO.a); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-PHO.w / 2 + 14, -PHO.h / 2 + 18, PHO.w, PHO.h); g.drawImage(printed, -PHO.w / 2, -PHO.h / 2, PHO.w, PHO.h); g.restore(); };
  const thumb = (() => { const c = document.createElement('canvas'); c.width = 300; c.height = 380; const g = c.getContext('2d'); g.drawImage(printed, 0, 300, PGW, PGW * 380 / 300, 0, 0, 300, 380); return c; })();
  // the desk's scrolling column (content px): the scan's bubble, page A + its row, the follow-up's bubble, page B + its row
  const KP = 1000 / sheetA.w, PGA_Y = 500, PG_H = Math.round(sheetA.h * KP), ROWA_Y = PGA_Y + PG_H + 22, BUB2_Y = ROWA_Y + 96, PGB_Y = BUB2_Y + 130, ROWB_Y = PGB_Y + PG_H + 22, SCROLL_B = BUB2_Y - 250;
  const rowBtns = (g, y, done, hi = '') => { txt(g, '1 page', 56, y + 46, '500 36px Inter, Arial', '#6a6a6a');
    if (!done) { txt(g, 'Pause', 300, y + 46, '600 38px Inter, Arial', '#3a3a3a'); rr(g, 470, y, 250, 66, 33, RED); txt(g, 'Finish now', 595, y + 46, '600 38px Inter, Arial', '#fff', 'center'); txt(g, 'Export PDF', 780, y + 46, '600 38px Inter, Arial', '#cfc9bd'); }
    else { txt(g, 'Shuffle', 300, y + 46, '600 38px Inter, Arial', '#3a3a3a'); if (hi === 'replay') rr(g, 478, y, 170, 66, 33, '#e8e2d6'); txt(g, 'Replay', 500, y + 46, '600 38px Inter, Arial', '#3a3a3a'); txt(g, 'Export PDF', 700, y + 46, '600 38px Inter, Arial', RED); } };
  const page = (g, sheet, y, p, showNib) => { rr(g, 34, y - 6, 1012, PG_H + 12, 6, '#fff'); const tip = sheet.draw(p); g.drawImage(sheet.canvas, 40, y, 1000, PG_H); g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 2; g.strokeRect(40, y, 1000, PG_H); if (showNib && p > 0.01 && p < sheet.total - 0.3) g.drawImage(nib, 40 + tip[0] * KP - 9, y + tip[1] * KP - 87, 96, 96); };
  /** o: {sc scroll, pA, pB, doneA, doneB, bub2, z zoom, fx, fy focus (content px), hi} */
  function deskView(g, o) {
    g.fillStyle = CREAM; g.fillRect(0, 0, 1080, 1920);
    g.save(); const z = o.z ?? 1; if (z !== 1) { g.translate(540, 960); g.scale(z, z); g.translate(-(o.fx ?? 540), -((o.fy ?? 960) - o.sc)); }
    g.save(); g.translate(0, -o.sc);
    rr(g, 600, 250, 440, 220, 30, '#e8e2d6'); g.drawImage(thumb, 624, 270, 142, 180); g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 2; g.strokeRect(624, 270, 142, 180); txt(g, 'Scanned', 790, 346, '600 36px Inter, Arial'); txt(g, 'pages', 790, 392, '600 36px Inter, Arial'); txt(g, '1 page', 790, 436, '500 30px Inter, Arial', '#6a6a6a');
    page(g, sheetA, PGA_Y, o.pA, !o.doneA); rowBtns(g, ROWA_Y, o.doneA);
    if (o.bub2) { g.font = '500 40px Inter, Arial'; const w = g.measureText('show more steps').width + 64; rr(g, 1040 - w, BUB2_Y, w, 84, 30, '#e8e2d6'); txt(g, 'show more steps', 1040 - w + 32, BUB2_Y + 56, '500 40px Inter, Arial');
      page(g, sheetB, PGB_Y, o.pB, !o.doneB); rowBtns(g, ROWB_Y, o.doneB, o.hi); }
    g.restore();
    topBar(g); if (o.dock) o.dock(g);
    g.restore();
  }
  const dock = (g, typed, sent, caret) => { g.fillStyle = CREAM; g.fillRect(0, 1612, 1080, 308); rr(g, 30, 1640, 1020, 190, 44, '#ffffff', 'rgba(0,0,0,.16)', 3); g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(0, 1610, 1080, 3);
    if (typed) txt(g, typed, 76, 1722, '500 44px Inter, Arial'); else txt(g, 'Ask Scribe…', 76, 1722, '500 44px Inter, Arial', '#a6a096');
    if (caret) { g.font = '500 44px Inter, Arial'; g.fillStyle = INKT; g.fillRect(80 + (typed ? g.measureText(typed).width : 0), 1684, 4, 50); }
    txt(g, '+', 70, 1800, '600 50px Inter, Arial', '#6a6a6a'); g.fillStyle = sent ? '#5a0e14' : typed ? RED : '#d8b4b6'; g.beginPath(); g.arc(964, 1756, 46, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(964, 1778); g.lineTo(964, 1734); g.moveTo(944, 1754); g.lineTo(964, 1734); g.lineTo(984, 1754); g.stroke(); };
  const packPage = (g, i, x) => { const P = PACKS[i]; g.save(); g.translate(x, 0); rr(g, 34, 344, 1012, PG_H + 12, 6, '#fff'); g.drawImage(P.s.canvas, 40, 350, 1000, PG_H); g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 2; g.strokeRect(40, 350, 1000, PG_H); g.restore(); };
  const chips = (g, cur) => { let x = 40; ['Math', ...PACKS.map((p) => p.label)].forEach((s, i) => { g.font = '600 34px Inter, Arial'; const w = g.measureText(s).width + 44; rr(g, x, 256, w, 62, 31, i === cur ? RED : '#e8e2d6'); txt(g, s, x + 22, 299, '600 34px Inter, Arial', i === cur ? '#fff' : '#3a3a3a'); x += w + 14; }); };
  function drawApp(t, sh) {
    const g = ag; g.setTransform(1, 0, 0, 1, 0, 0); g.textBaseline = 'alphabetic';
    if (sh.app === 'home') {   // a plain dark home screen with one app on it → tap → Scribe opens
      const gr = g.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, '#1b1026'); gr.addColorStop(0.6, '#2c1638'); gr.addColorStop(1, '#0d0a14'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
      for (let i = 0; i < 70; i++) { const x = (Math.sin(i * 91.7) * 0.5 + 0.5) * 1080, y = (Math.sin(i * 47.3 + 1) * 0.5 + 0.5) * 1100; g.fillStyle = `rgba(255,255,255,${0.15 + 0.3 * ((i * 7) % 5) / 5})`; g.fillRect(x, y, 3, 3); }
      g.fillStyle = '#f2e6ff'; g.beginPath(); g.arc(800, 520, 120, 0, 7); g.fill(); g.fillStyle = '#231330'; g.beginPath(); g.arc(850, 480, 110, 0, 7); g.fill();
      status(g, true);
      rr(g, 90, 1690, 900, 150, 50, 'rgba(255,255,255,.1)');
      const press = t > A.tapIcon && t < A.open ? 0.94 : 1; g.save(); g.translate(165, 265); g.scale(press, press); g.drawImage(icon, -75, -75, 150, 150); g.restore(); txt(g, 'Scribe', 165, 384, '500 30px Inter, Arial', '#fff', 'center');
      finger(g, 165, 265, u01(t, A.tapIcon, A.tapIcon + 0.3));
      const k = ease(u01(t, A.open, A.open + 0.26));
      if (k > 0) { const x = lerp(90, 0, k), y = lerp(190, 0, k), w = lerp(150, 1080, k), h = lerp(150, 1920, k); rr(g, x, y, w, h, lerp(34, 0, k), CREAM);
        g.globalAlpha = u01(k, 0.5, 1); g.drawImage(icon, 540 - 150, 700, 300, 300); txt(g, 'Scribe', 540, 1140, '120px Georgia, serif', INKT, 'center'); txt(g, 'Your homework, in your handwriting.', 540, 1216, '500 36px Inter, Arial', '#6a6a6a', 'center'); g.globalAlpha = 1; if (k >= 1) status(g, false); }
      return;
    }
    if (sh.app === 'scan') {   // the phone's camera → the scan screen (four corners on the paper's edge) → Keep page → the composer
      if (t < A.composer) {
        drawPhoto(g);
        if (t < A.scanIn) { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, 1080, 150); g.fillRect(0, 1640, 1080, 280); const pr = t > A.shutter - 0.06 && t < A.shutter + 0.1 ? 0.86 : 1; g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(540, 1780, 76, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(540, 1780, 62 * pr, 0, 7); g.fill(); txt(g, 'PHOTO', 540, 1672, '600 30px Inter, Arial', '#ffd43b', 'center');
          const fl = 1 - u01(t, A.shutter, A.shutter + 0.22); if (t >= A.shutter && fl > 0) { g.fillStyle = `rgba(255,255,255,${fl})`; g.fillRect(0, 0, 1080, 1920); } }
        else { const k = ease(u01(t, A.scanIn, A.scanIn + 0.3)), m = lerp(0.12, 0, k); const C = [[-m, -m], [1 + m, -m], [1 + m, 1 + m], [-m, 1 + m]].map(([u, v]) => photoPt(u, v));
          g.save(); g.fillStyle = 'rgba(20,12,18,.55)'; g.beginPath(); g.rect(0, 0, 1080, 1920); g.moveTo(C[0][0], C[0][1]); for (const i of [3, 2, 1]) g.lineTo(C[i][0], C[i][1]); g.closePath(); g.fill('evenodd'); g.restore();
          g.strokeStyle = RED; g.lineJoin = 'round'; g.lineWidth = 5; g.beginPath(); C.forEach((c, i) => (i ? g.lineTo(c[0], c[1]) : g.moveTo(c[0], c[1]))); g.closePath(); g.stroke(); g.lineWidth = 12; g.beginPath(); g.moveTo(C[0][0], C[0][1]); g.lineTo(C[1][0], C[1][1]); g.stroke();
          for (const c of C) { g.fillStyle = '#fff'; g.beginPath(); g.arc(c[0], c[1], 24, 0, 7); g.fill(); g.fillStyle = RED; g.beginPath(); g.arc(c[0], c[1], 16, 0, 7); g.fill(); }
          g.fillStyle = CREAM; g.fillRect(0, 0, 1080, 170); status(g, false); txt(g, 'Scan', 540, 142, '56px Georgia, serif', INKT, 'center');
          g.fillStyle = CREAM; g.fillRect(0, 1690, 1080, 230); rr(g, 60, 1740, 300, 110, 55, null, '#3a3a3a', 3); txt(g, 'Rotate', 210, 1810, '600 42px Inter, Arial', '#3a3a3a', 'center'); rr(g, 420, 1740, 600, 110, 55, t > A.keepTap ? '#5a0e14' : RED); txt(g, 'Keep page', 720, 1810, '600 42px Inter, Arial', '#fff', 'center');
          finger(g, 720, 1795, u01(t, A.keepTap, A.keepTap + 0.3)); }
        return;
      }
      g.fillStyle = CREAM; g.fillRect(0, 0, 1080, 1920); topBar(g);
      txt(g, 'What are we', 540, 700, '76px Georgia, serif', INKT, 'center'); txt(g, 'solving today?', 540, 792, '76px Georgia, serif', INKT, 'center');
      rr(g, 50, 900, 980, 560, 40, '#fff', 'rgba(0,0,0,.14)', 3); const k = boing(u01(t, A.composer, A.composer + 0.25));
      g.save(); g.translate(96 + 220, 940 + 110); g.scale(k, k); rr(g, -220, -110, 440, 220, 26, '#e8e2d6'); g.drawImage(thumb, -200, -92, 142, 180); txt(g, 'Scanned', -36, -16, '600 36px Inter, Arial'); txt(g, 'pages', -36, 30, '600 36px Inter, Arial'); txt(g, '1 page', -36, 74, '500 30px Inter, Arial', '#6a6a6a'); g.restore();
      txt(g, 'Ask Scribe…', 96, 1250, '500 44px Inter, Arial', '#a6a096'); txt(g, '+', 92, 1410, '600 54px Inter, Arial', '#6a6a6a');
      g.fillStyle = t > A.sendTap ? '#5a0e14' : RED; g.beginPath(); g.arc(946, 1384, 50, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(946, 1408); g.lineTo(946, 1362); g.moveTo(924, 1384); g.lineTo(946, 1362); g.lineTo(968, 1384); g.stroke();
      finger(g, 946, 1384, u01(t, A.sendTap, A.sendTap + 0.3)); return;
    }
    if (sh.app === 'desk') {   // page A writes itself; the lens eases in on the lines
      const pA = sheetA.total * u01(t, T.solves - 0.1, T.handwriting + 0.6), zk = ease(u01(t, T.solves + 0.5, T.written + 0.3));
      deskView(g, { sc: 0, pA, pB: 0, doneA: pA >= sheetA.total - 0.01, z: lerp(1, 1.36, zk), fx: lerp(540, 420, zk), fy: lerp(960, PGA_Y + 560 * KP, zk) }); return;
    }
    if (sh.app === 'more') {   // the follow-up typed in the docked composer → the page comes back with extra steps
      const full = 'show more steps', n = Math.round(full.length * u01(t, A.typeA, A.typeB)), sent = t >= A.send2, sk = ease(u01(t, A.scrollA, A.scrollB));
      const pB = sheetB.total * u01(t, A.writeB0, T.subB - 0.12);
      deskView(g, { sc: SCROLL_B * sk, pA: sheetA.total, pB, doneA: true, doneB: pB >= sheetB.total - 0.01, bub2: sent,
        dock: (g2) => dock(g2, sent ? '' : full.slice(0, n), t > A.send2 - 0.12 && !sent, !sent && t > A.typeA - 0.2 && Math.floor(t * 3) % 2 === 0) });
      finger(g, 964, 1756, u01(t, A.send2 - 0.12, A.send2 + 0.2)); return;
    }
    if (sh.app === 'subjects') {   // not just math: a page per subject swipes by, then all four
      g.fillStyle = CREAM; g.fillRect(0, 0, 1080, 1920);
      const cuts = [T.chem - 0.08, T.phys - 0.08, T.bio - 0.08, T.econ - 0.08];
      if (t < T.youName - 0.08) {
        let cur = -1; cuts.forEach((c, i) => { if (t >= c) cur = i; });
        const sl = cur < 0 ? 0 : 1 - ease(u01(t, cuts[cur], cuts[cur] + 0.2));
        if (cur < 0) { g.save(); g.translate(0, 350 - PGB_Y); page(g, sheetB, PGB_Y, sheetB.total, false); g.restore(); }
        else { if (sl > 0) { if (cur === 0) { g.save(); g.translate(-1080 * (1 - sl), 350 - PGB_Y); page(g, sheetB, PGB_Y, sheetB.total, false); g.restore(); } else packPage(g, cur - 1, -1080 * (1 - sl)); } packPage(g, cur, 1080 * sl); }
        topBar(g); g.fillStyle = CREAM; g.fillRect(0, 228, 1080, 106); chips(g, cur + 1);
      } else { topBar(g); const k = boing(u01(t, T.youName - 0.08, T.youName + 0.22));
        PACKS.forEach((P, i) => { const cx = 290 + (i % 2) * 500, cy = 650 + Math.floor(i / 2) * 700, w = 440 * k, h = w * P.s.h / P.s.w; rr(g, cx - w / 2 - 5, cy - h / 2 - 5, w + 10, h + 10, 6, '#fff', 'rgba(0,0,0,.16)'); g.drawImage(P.s.canvas, cx - w / 2, cy - h / 2, w, h); g.font = '600 34px Inter, Arial'; const tw = g.measureText(P.label).width + 44; rr(g, cx - tw / 2, cy + h / 2 + 16, tw, 60, 30, RED); txt(g, P.label, cx, cy + h / 2 + 58, '600 34px Inter, Arial', '#fff', 'center'); }); }
      return;
    }
    if (sh.app === 'tutor') {   // Replay: the page writes itself again, close on the pen
      const rp = t >= A.replayTap + 0.12, u = u01(t, A.replayTap + 0.2, T.solveB - 0.2), pB = rp ? sheetB.total * u : sheetB.total, zk = ease(u01(t, A.replayTap + 0.05, A.replayTap + 0.55));
      deskView(g, { sc: SCROLL_B, pA: sheetA.total, pB, doneA: true, doneB: !rp || pB >= sheetB.total - 0.01, bub2: true, hi: t > A.replayTap - 0.02 && !rp ? 'replay' : '', z: lerp(1, 1.19, zk), fx: 540, fy: lerp(SCROLL_B + 960, PGB_Y + lerp(540, 740, u) * KP, zk) });
      if (!rp) finger(g, 563, ROWB_Y - SCROLL_B + 34, u01(t, A.replayTap - 0.12, A.replayTap + 0.2)); return;
    }
    if (sh.app === 'match') { const k = ease(u01(t, sh.t0, sh.t0 + 0.5)); deskView(g, { sc: 0, pA: sheetA.total, pB: 0, doneA: true, z: lerp(1.3, 1.4, k), fx: 400, fy: PGA_Y + 520 * KP }); }
  }

  // ---------------------------------------------------------------- text layer: creator captions (white box, black text) + red stickers
  const st = document.createElement('style'); st.textContent = `
    .cap { position: absolute; left: 50%; transform: translate(-50%, -50%); max-width: 880px; padding: 14px 28px 16px; border-radius: 18px; background: #fff; color: #111; font: 600 50px/1.18 Inter, 'Helvetica Neue', Arial, sans-serif; text-align: center; white-space: nowrap; box-shadow: 0 6px 22px rgba(0,0,0,.28); }
    .stk { position: absolute; left: 50%; padding: 16px 30px 18px; border-radius: 16px; background: #e5403a; color: #fff; font: 600 56px/1.16 Inter, 'Helvetica Neue', Arial, sans-serif; text-align: center; white-space: nowrap; box-shadow: 0 8px 26px rgba(0,0,0,.32); }`;
  document.head.appendChild(st);
  const cap = document.createElement('div'); cap.className = 'cap'; ui.appendChild(cap);
  const CH = { hook: null,
    q: [['Number fourteen.', 2], ['Evaluate', 1], ['two to the third,', 4], ['times two to the seventh,', 5], ['times two to the fifth,', 5], ['times two to the fourth,', 5], ['times two to the first.', 5], ['No calculator.', 2], ["Can't get it in ten seconds?", 6], ['Aww, baby.', 2], ["You're cooked.", 2]],
    me: [["Mommy doesn't have to worry,", 5], ['because mommy has Scribe.', 4]],
    snap: [['All I do is', 4], ['snap a picture', 3], ['of the question,', 3]],
    write: [['and it solves it,', 4], ['every step shown,', 3], ['written out', 2], ['in my own handwriting.', 4]],
    more: [["If that's not enough,", 4], ['I type,', 2], ['“show more steps”', 3], ['and it rewrites it', 4], ['with extra steps.', 3]],
    subjects: [["And it's not just math.", 5], ['Chemistry,', 1], ['physics,', 1], ['bio,', 1], ['econ,', 1], ['you name it.', 3]],
    tutor: [["It's basically", 2], ['a homework cheater', 3], ['that does the handwriting', 4], ['for you.', 2], ["Mommy won't tell.", 3]],
    solve: [['Okay, come here.', 3], ["Here's the trick.", 3], ['Same base?', 2], ['Just add the exponents.', 4], ['Three plus seven', 3], ['plus five plus four', 4], ['plus one is twenty.', 4], ["So it's two to the twentieth.", 6], ["That's C.", 2]],
    end: [['And my answer', 3], ['matches Scribe.', 2]], bye: [['', 3]] };
  const CAPS = [];
  for (const id of story.order) { const ch = CH[id], ws = B[id].w; if (!ch) continue; let i = 0; for (const [text, n] of ch) { if (text) CAPS.push({ text, t0: ws[i][1], t1: ws[i + n - 1][2] }); i += n; } if (i !== ws.length) throw new Error(`captions: beat ${id} has ${ws.length} words, chunks cover ${i}`); }
  CAPS.forEach((c, i) => { const nx = CAPS[i + 1]; c.end = c.t1; c.t1 = nx && nx.t0 - c.t1 < 0.45 ? nx.t0 : c.t1 + 0.25; });
  const stickers = [
    { lines: ["Let's play:", 'are you cooked?'], t0: 0.06, t1: T.number - 0.12, y: 0.585 },
    { lines: ['my answer matches', 'Scribe ✓'], t0: T.matches - 0.05, t1: T.not - 0.12, y: 0.2 },
    { lines: ['not cooked ✓'], t0: T.cooked3 - 0.12, t1: 1e9, y: 0.6 },
  ].map((s) => { const el = document.createElement('div'); el.className = 'stk'; el.innerHTML = s.lines.join('<br>'); el.style.top = `${s.y * 1920}px`; ui.appendChild(el); return { ...s, el }; });
  let capKey = '';
  function text(t, sh) {
    const c = CAPS.find((q) => t >= q.t0 && t < q.t1), y = sh.app ? (sh.capY ?? 0.705) : sh.pov ? 0.745 : 0.7, key = c ? c.text + y : '';
    if (key !== capKey) { capKey = key; cap.style.display = c ? 'block' : 'none'; if (c) { cap.textContent = c.text; cap.style.top = `${y * 1920}px`; } }
    for (const s of stickers) { const on = t >= s.t0 && t < s.t1; s.el.style.display = on ? 'block' : 'none'; if (on) { const k = boing(u01(t, s.t0, s.t0 + 0.22)); s.el.style.transform = `translate(-50%, -50%) rotate(-2deg) scale(${k.toFixed(3)})`; } }
  }

  // ---------------------------------------------------------------- shots
  const lips = (t) => { const w = story.words.find((x) => t >= x.t0 && t < x.t1 - 0.03); if (!w) return { mouth: 0 }; const v = (w.w.toLowerCase().match(/[aeiouy]/g) || ['a']).map((c) => (c === 'y' ? 'i' : c)), u = clamp((t - w.t0) / Math.max(0.08, w.t1 - w.t0 - 0.03)) * v.length, i = Math.min(v.length - 1, Math.floor(u)); return { mouth: 0.22 + 0.55 * Math.sin(Math.PI * (u - i)), vowel: v[i] }; };
  const lids = (t, base = 0.03) => ((((t + 0.4) % 3.6) < 0.12) ? 1 : base);
  const CONF = (t, x = {}) => ({ relaxed: 0.08, angry: 0.12, blink: lids(t), ...x });
  const eyesW = () => VEX.bpos('leftEye').add(VEX.bpos('rightEye')).multiplyScalar(0.5);
  function faceFrame(c) { const E = eyesW(), C = V(...c.pos), a = Math.atan2(E.y - C.y, Math.hypot(E.x - C.x, E.z - C.z)), th = a - Math.atan((1 - 2 * c.frac) * Math.tan(c.fov * PI / 360)); return { ...c, look: [c.at[0], C.y + Math.tan(th) * Math.hypot(c.at[0] - C.x, c.at[1] - C.z), c.at[1]] }; }
  const REST_TIP = () => paperPt(REST_PX[0], REST_PX[1], 0.001);
  const selfie = (t, t0, t1, dx = 0) => ({ pos: [P0.x + 0.05 + dx, HEADY + 0.06, P0.z + 0.98 - 0.06 * u01(t, t0, t1)], at: [P0.x, P0.z + 0.03], frac: 0.33, fov: 50 });
  const povCam = (t, t0, t1, cx, cy) => { const c = paperPt(cx, cy), k = u01(t, t0, t1); return { pos: [c.x + 0.004 * Math.sin(t * 0.9), c.y + 0.405 - 0.022 * k, c.z + 0.003 * Math.sin(t * 0.7 + 1)], look: [c.x, c.y, c.z], fov: 48, up: V(0, 0, 1) }; };
  const SH = [
    { id: 'face1', t0: 0, vex: (t) => ({ lean: 0.08, tilt: 0.1 * ease(u01(t, T.cooked1 - 0.3, T.cooked1 + 0.2)), nod: -0.2, turn: 0.04, look: [0, 0.15], face: CONF(t, { surprised: t > T.cooked1 - 0.15 ? 0.2 : 0.05 }) }), tip: REST_TIP, cam: (t) => selfie(t, 0, T.number) },
    { id: 'paperQ', t0: T.number - 0.12, pov: true, grip: 0.066, vex: () => ({ lean: 0.06 }), tip: tipQ, cam: (t) => povCam(t, T.number, T.cant, 560, 705) },
    { id: 'face2', t0: T.cant - 0.14, vex: (t) => { const m = ease(u01(t, T.me - 0.25, T.me + 0.1)), aw = ease(u01(t, T.aww - 0.15, T.aww + 0.15)) * (1 - m);
      return { lean: 0.08, tilt: lerp(lerp(-0.09, -0.16, aw), 0.12, m), nod: -0.2 + 0.08 * aw, turn: lerp(-0.05, 0.07, m), look: [0, 0.15],
        face: CONF(t, { relaxed: 0.1 + 0.18 * Math.max(aw, m), angry: 0.2 * (1 - aw) * (1 - m) + 0.06, blinkLeft: t > T.baby + 0.12 && t < T.baby + 0.62 ? 1 : 0 }) }; }, tip: REST_TIP, cam: (t) => selfie(t, T.cant, T.idont, -0.07) },
    { id: 'home', t0: T.idont - 0.1, app: 'home', capY: 0.72 },
    { id: 'scan', t0: T.snapB, app: 'scan', capY: 0.8 },
    { id: 'desk', t0: T.writeB, app: 'desk' },
    { id: 'more', t0: T.moreB, app: 'more', capY: 0.75 },
    { id: 'subjects', t0: T.subB, app: 'subjects', capY: 0.93 },
    { id: 'tutor', t0: T.tutorB, app: 'tutor', capY: 0.78 },
    { id: 'paperS', t0: T.solveB, pov: true, grip: (t) => lerp(0.066, 0.036, ease(u01(t, T.same - 0.5, T.same - 0.12))), vex: () => ({ lean: 0.06 }), tip: tipS, cam: (t) => povCam(t, T.solveB, T.matches, 590, 700) },
    { id: 'match', t0: T.matches - 0.14, app: 'match', capY: 0.8 },
    { id: 'face3', t0: T.not - 0.14, vex: (t) => ({ lean: 0.08, tilt: -0.1, nod: -0.2, turn: -0.04, look: [0, 0.15], face: CONF(t, { relaxed: 0.14, happy: 0.0, blinkLeft: t > T.cooked3 + 0.3 && t < T.cooked3 + 0.95 ? 1 : 0 }) }), tip: REST_TIP, cam: (t) => selfie(t, T.not, story.duration, 0.03) },
  ];
  SH.forEach((s2, i) => (s2.t1 = SH[i + 1]?.t0 ?? story.duration));
  window.EDSTUDIO_CUTS = SH.slice(1).map((s2) => s2.t0);
  for (const c of CAPS) for (const cut of window.EDSTUDIO_CUTS) if (cut > c.end - 0.2 && cut < c.t1) c.t1 = cut;   // a caption never trails over a cut

  const upY = V(0, 1, 0);
  function update(t) {
    const sh = SH.find((s2) => t >= s2.t0 && t < s2.t1) || SH[SH.length - 1];
    DM.setPower(0.8, 0.3); DM.lights.key.intensity = 1.7 * 0.8 * 0.6;
    const st = drawPaper(t); void st;
    app.style.display = sh.app ? 'block' : 'none';
    if (sh.app) { drawApp(t, sh); text(t, sh); return; }
    // Vex at her desk; the paper shots are her point of view (the head bone scaled away, the lens where her eyes are)
    VEX.H.head.scale.setScalar(sh.pov && !DBG ? 0.001 : 1.08); for (const c of CUFFS) c.visible = !sh.pov;
    const v = sh.vex(t), P = { ...P0, ...lips(t), sway: 0.06, ...v };
    const hold = poseHands(t, P, sh.tip(t), typeof sh.grip === 'function' ? sh.grip(t) : sh.grip ?? 0.036); perk();
    let cam = sh.cam(t); if (cam.frac) cam = faceFrame(cam);
    if (DBG) { const h = hold.hf.H; cam = DBG === 'side' ? { pos: [h.x - 0.55, h.y + 0.12, h.z + 0.05], look: [h.x, h.y, h.z], fov: 40 } : DBG === 'front' ? { pos: [h.x + 0.1, h.y + 0.25, h.z + 0.6], look: [h.x, h.y, h.z], fov: 40 } : { pos: [PC.x, PC.y + 0.9, PC.z + 0.25], look: [PC.x, PC.y, PC.z - 0.1], fov: 46 }; }
    studio.camera.up.copy(cam.up || upY);
    studio.camera.near = 0.02; studio.camera.far = 60; studio.camera.updateProjectionMatrix();
    studio.setCamera(cam.pos, cam.look, cam.fov, t, sh.pov ? 0.0015 : 0.003);
    { const d = Math.max(0.4, studio.camera.position.distanceTo(V(...cam.look))); fill.position.copy(studio.camera.position).add(sh.pov ? V(0, 0, -0.1) : V(0, 0.12, 0)); fill.intensity = sh.pov ? 0.2 : 0.6 * Math.min(1.4, 0.24 * Math.pow(d, 1.6)) * (d < 1.2 ? 0.8 : 1); }
    text(t, sh);
  }
  update(0);
  return { update };
}
