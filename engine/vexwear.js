// Vex's wardrobe beyond the goth bikini. First outfit: the TEACHER look made for reel 089 (video/089-vex-replay-your-typing, where this
// code was written inside shots.js) and reused by 090 (user, Nov 18: "put vex in the mommy teacher outfit instead of bikini").
//   const body = await shadeBody(...); const VEX = await makeVroid(url, { textures: { Body_00_SKIN: body }, ... });
//   const GOTH = dressGoth(VEX); await dressTeacher(VEX, body); teacherLook(VEX, GOTH);
import * as THREE from 'three';
import { loadImg } from './build/scribe.js';

const PI = Math.PI;

// The teacher outfit (089; user, Nov 18: "put her in a teacher outfit with cute glasses, doesn't always have to be in a bikini"):
// a white blouse with rolled sleeves, open at the collar, tucked into a black high-waisted skirt, painted on VRoid's 2048² body atlas
// over the bikini (the UV grid trick, DBG = 'uv': front torso = x 768–1280 with its centre line at 1024, the back = x 512–768 and
// 1280–1536 meeting at the strip's two ends, rows: collarbone 256–384, bust 384–640, waist 768–896, hips 1024+; her right arm = the
// left column x 0–480, her left arm = x 1570–2048, shoulder → wrist = y 0 → 1000).
export async function dressTeacher(VEX, url) {
  const img = await loadImg(url), W = img.width, S = W / 2048;
  const c = document.createElement('canvas'); c.width = W; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); g.scale(S, S);
  const WH = '#f1f4fb', SHD = 'rgba(96,104,140,.6)', BK = '#16131a';
  const poly = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
  const line = (pts, w, col, blur = 0) => { g.save(); if (blur) g.filter = `blur(${blur * S}px)`; g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.restore(); };
  // the blouse: the whole torso strip from the shoulders to the waist, open in a V down to the top of the cleavage
  poly([[500, 96], [878, 96], [904, 170], [918, 240], [1024, 586], [1130, 240], [1144, 170], [1170, 96], [1548, 96], [1548, 884], [500, 884]], WH);
  g.save(); g.beginPath(); [[500, 96], [878, 96], [904, 170], [918, 240], [1024, 586], [1130, 240], [1144, 170], [1170, 96], [1548, 96], [1548, 884], [500, 884]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip(); g.strokeStyle = 'rgba(110,134,200,.42)'; g.lineWidth = 2.2; for (let x = 506; x < 1548; x += 21) { g.beginPath(); g.moveTo(x, 90); g.lineTo(x, 890); g.stroke(); } g.restore();   // pinstripes
  // soft form shading so the white still has a bust: under each cup, between them below the V, down the sides
  for (const s of [-1, 1]) { const P = []; for (let i = 0; i <= 24; i++) { const a = (0.14 + 0.72 * i / 24) * Math.PI; P.push([1024 + s * 172 + 156 * Math.cos(a) * s, 600 + 40 * Math.sin(a)]); } line(P, 16, 'rgba(120,110,135,.42)', 9); line(P, 3, 'rgba(110,100,125,.4)', 1.2);
    line([[1024 + s * 34, 590], [1024 + s * 150, 470]], 12, 'rgba(120,110,135,.2)', 9); line([[1024 + s * 258, 420], [1024 + s * 250, 860]], 20, 'rgba(120,110,135,.25)', 12); }
  line([[1024, 592], [1024, 884]], 26, 'rgba(120,110,135,.16)', 8);
  // the button band + buttons, the V's edge (a narrow fold), the collar's seam
  line([[1008, 600], [1008, 884]], 2.4, SHD); line([[1040, 600], [1040, 884]], 2.4, SHD);
  for (const y of [640, 716, 792, 862]) { g.fillStyle = '#d9d5d8'; g.beginPath(); g.arc(1024, y, 8.5, 0, 7); g.fill(); g.strokeStyle = 'rgba(90,84,100,.75)'; g.lineWidth = 2; g.stroke(); g.fillStyle = 'rgba(90,84,100,.75)'; g.fillRect(1020, y - 2, 3, 3); g.fillRect(1026, y - 2, 3, 3); }
  line([[918, 240], [1024, 586], [1130, 240]], 5, 'rgba(110,118,150,.8)');
  for (const sgn of [-1, 1]) { const X = (x) => 1024 + sgn * (x - 1024), leaf = [[X(1170), 96], [X(1130), 240], [X(1212), 330], [X(1262), 150]]; poly(leaf, '#fbfcff'); line([...leaf, leaf[0]], 4.5, 'rgba(96,104,140,.85)'); }   // the collar's two leaves
  // the skirt: black from the waist down (front + back), a waistband
  poly([[500, 884], [1548, 884], [1548, 1128], [500, 1128]], BK); line([[500, 890], [1548, 890]], 5, '#3a3442'); line([[500, 912], [1548, 912]], 2.5, '#2c2733');
  // sleeves rolled to the elbow: both arm columns, a cuff band
  for (const [x0, x1] of [[0, 484], [1566, 2048]]) { poly([[x0, 0], [x1, 0], [x1, 470], [x0, 470]], WH); g.strokeStyle = 'rgba(110,134,200,.42)'; g.lineWidth = 2.2; for (let x = x0 + 8; x < x1; x += 21) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 436); g.stroke(); } poly([[x0, 436], [x1, 436], [x1, 474], [x0, 474]], '#e6e2e2'); line([[x0, 436], [x1, 436]], 3, SHD); line([[x0, 474], [x1, 474]], 4, 'rgba(110,100,125,.6)'); line([[x0, 150], [x1, 150]], 2.5, 'rgba(120,110,135,.35)'); }
  // by skin weights (in UV space): the HANDS get their skin back (their island sits inside the torso strip's bounding box, so the
  // blouse's rectangle painted the backs of her hands white), and the top of each thigh joins the skirt
  let mesh = null; VEX.model.traverse((o) => { if (o.isSkinnedMesh && /Body_00_SKIN/.test(o.material.name || '')) mesh = o; });
  const geo = mesh.geometry, uv = geo.attributes.uv, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, pos = geo.attributes.position, ix = geo.index;
  const kind = mesh.skeleton.bones.map((bn) => (/Hand|Thumb|Index|Middle|Ring|Little/.test(bn.name) ? 1 : /UpperLeg/.test(bn.name) ? 2 : 0));
  const dom = (v) => { let best = -1, bi = 0; for (let k = 0; k < 4; k++) { const w = sw.getComponent(v, k); if (w > best) { best = w; bi = si.getComponent(v, k); } } return kind[bi]; };
  let yTop = -1e9; for (let i = 0; i < pos.count; i++) if (dom(i) === 2) yTop = Math.max(yTop, pos.getY(i));
  g.setTransform(1, 0, 0, 1, 0, 0);
  const hands = new Path2D(), skirt = new Path2D(), H2 = img.height, n = ix ? ix.count : pos.count, at = (i) => (ix ? ix.getX(i) : i);
  for (let i = 0; i < n; i += 3) { const a = at(i), b = at(i + 1), d = at(i + 2), ka = dom(a), kb = dom(b), kd = dom(d);
    const P = ka === 1 && kb === 1 && kd === 1 ? hands : (ka === 2 || kb === 2 || kd === 2) && Math.min(pos.getY(a), pos.getY(b), pos.getY(d)) > yTop - 0.23 ? skirt : null; if (!P) continue;
    P.moveTo(uv.getX(a) * W, uv.getY(a) * H2); P.lineTo(uv.getX(b) * W, uv.getY(b) * H2); P.lineTo(uv.getX(d) * W, uv.getY(d) * H2); P.closePath(); }
  g.fillStyle = BK; g.strokeStyle = BK; g.lineWidth = 2 * S; g.fill(skirt); g.stroke(skirt);
  g.save(); g.clip(hands); g.drawImage(img, 0, 0); g.restore();
  const tx = mesh.material.map; tx.image = c; tx.needsUpdate = true;
}

/** The rest of the teacher look: hair shades, bikini ties, chain belt and bandeau charm hidden; round glasses on her nose. */
export function teacherLook(VEX, GOTH) {
  // the teacher look: no hair shades, no bikini ties / chain belt / bandeau charm; round glasses + a collar
  if (GOTH.shades) GOTH.shades.visible = false;
  for (const o of VEX.H.hips.children) if (!o.isBone && !o.isMesh) o.visible = false;
  { const extra = VEX.H.upperChest.children.filter((o) => !o.isBone && !o.isMesh); if (extra[1]) extra[1].visible = false; }
  // the glasses sit on her nose, BEHIND her fringe (user: "shouldn't the hair be on top of the glasses?"): 0.086 m in front of the eye bones; at 0.10+ they floated in front of the hair
  { VEX.update(0, {}); VEX.root.updateMatrixWorld(true);
    const le = VEX.bpos('leftEye'), re = VEX.bpos('rightEye'), mid = le.clone().add(re).multiplyScalar(0.5), sep = le.x - re.x, GX2 = sep / 2 + 0.016, R = sep * 0.56;
    const gl = VEX.attach('head', [mid.x, mid.y - 0.014, mid.z + 0.086]); gl.rotation.x = 0.1; const fr = new THREE.MeshBasicMaterial({ color: 0x17131c }), lens = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, depthWrite: false }), glint = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false });
    for (const sgn of [-1, 1]) { const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.0023, 8, 40), fr); rim.position.x = sgn * GX2; rim.scale.set(1.08, 1, 1); gl.add(rim);
      const ln = new THREE.Mesh(new THREE.CircleGeometry(R * 0.98, 28), lens); ln.position.set(sgn * GX2, 0, -0.0006); ln.scale.set(1.08, 1, 1); gl.add(ln);
      const st = new THREE.Mesh(new THREE.PlaneGeometry(R * 0.5, R * 0.1), glint); st.position.set(sgn * GX2 - R * 0.3, R * 0.45, 0.0006); st.rotation.z = 0.6; gl.add(st);
      const tp = new THREE.Mesh(new THREE.CylinderGeometry(0.0014, 0.0014, 0.1, 6), fr); tp.rotation.x = PI / 2; tp.rotation.z = sgn * -0.1; tp.position.set(sgn * (GX2 + R * 1.08 + 0.003), 0.004, -0.05); gl.add(tp); }
    const br = new THREE.Mesh(new THREE.TorusGeometry(Math.max(0.006, GX2 - R * 1.08), 0.0022, 6, 12, PI), fr); br.position.y = 0.006; gl.add(br); }
}
