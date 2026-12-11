import * as T from 'three';
import { M, box } from './office.js';
import { pill, spr, EXCL } from './draw.js';
const BT = {};
export function bub(a, t) {
  const b = a.bub; if (!t) { b.visible = false; return; }
  BT[t] = BT[t] || pill(t, '#ffffff', '#10151f'); b.material.map = BT[t]; b.material.needsUpdate = true; b.visible = true;
}
// Muñeco 3D + escritorio + etiquetas (nombre, barra de tokens, bocadillo, exclamación)
export function createAgent(d, i, S) {
  const a = { d, st: 'idle', path: [], sp: 2.6, times: [], tok: 0, disp: 0, meets: 0, t: 0, task: null, ph: i * 1.3 };
  const g = a.g = new T.Group(), m = a.m = new T.Group(); g.add(m); g.userData.a = a; g.position.set(d.x, 0, d.z);
  const bm = a.bm = M(d.color, { emissive: 0 }), wh = M(0xf4f6fa), dk = M(0x2b3140), bk = M(0x111111);
  const add = (geo, mat, x, y, z, p) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; (p || m).add(o); return o; };
  add(new T.CylinderGeometry(.42, .5, .9, 18), bm, 0, .85, 0); add(new T.SphereGeometry(.4, 20, 16), wh, 0, 1.75, 0);
  const ey = new T.SphereGeometry(.07, 8, 8); add(ey, bk, -.15, 1.8, .34); add(ey, bk, .15, 1.8, .34);
  add(new T.CylinderGeometry(.03, .03, .3), bm, 0, 2.25, 0); add(new T.SphereGeometry(.08, 8, 8), bm, 0, 2.45, 0);
  a.arms = [-1, 1].map(s => { const p = new T.Group(); p.position.set(s * .58, 1.2, 0); m.add(p); add(new T.BoxGeometry(.15, .6, .15), bm, 0, -.28, 0, p); return p; });
  a.legs = [-1, 1].map(s => { const p = new T.Group(); p.position.set(s * .2, .4, 0); m.add(p); add(new T.BoxGeometry(.2, .4, .2), dk, 0, -.2, 0, p); return p; });
  let H = 2.95;
  if (d.coord) { m.scale.setScalar(1.25); H = 3.45; const cr = add(new T.TorusGeometry(.26, .05, 8, 20), M(0xffd54a, { emissive: 0x553d00 }), 0, 2.15, 0); cr.rotation.x = Math.PI / 2; }
  g.add(spr(pill(d.name, 'rgba(10,16,28,.8)', '#fff', 256), 2.2, .55, H));
  g.add(spr(null, 1.4, .13, H - .35, { color: 0x000000, opacity: .5 }));
  a.fill = spr(null, .01, .13, H - .35, { color: 0x4cd18a }); a.fill.center.set(0, .5); a.fill.position.x = -.7; a.fill.renderOrder = 11; g.add(a.fill);
  a.bub = spr(null, 3.2, .64, H + .7); a.bub.visible = false; g.add(a.bub);
  a.ex = spr(EXCL, 1.2, 1.2, H + .6); a.ex.visible = false; g.add(a.ex);
  const dz = d.coord ? -4.6 : 4.6; box(S, 2.2, .8, .9, 0x7b6a58, d.x, .4, dz);
  a.scr = box(S, .9, .55, .06, M(0x0b1b2b, { emissive: 0x35d0ff, emissiveIntensity: .12 }), d.x, 1.25, dz);
  S.add(g); return a;
}
export function go(a, pts, sp, after) { a.path = pts.map(p => new T.Vector3(p[0], 0, p[1])); a.sp = sp; a.after = after; a.st = 'walk'; }
export function homeGo(a, via) { go(a, (via || []).concat([[a.d.x, a.d.z]]), 2.6, () => { a.g.rotation.y = 0; a.st = 'idle'; bub(a, null); }); }
// Movimiento + animación de un fotograma. now en ms (reloj virtual)
export function animate(a, dt, now) {
  const p = a.g.position, m = a.m, t = now / 1000; let w = 0;
  if (a.st === 'walk') {
    const q = a.path[0];
    if (!q) a.st = 'idle';
    else {
      const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz), s = a.sp * dt;
      if (d <= s) { p.x = q.x; p.z = q.z; a.path.shift(); if (!a.path.length && a.after) { const f = a.after; a.after = null; f(); } }
      else { p.x += dx / d * s; p.z += dz / d * s; a.g.rotation.y = Math.atan2(dx, dz); w = 1; }
    }
  }
  if (a.st === 'stun') { a.t -= dt; if (a.t <= 0) { a.ex.visible = false; a.bm.emissive.setHex(0); a.st = 'idle'; } }
  const sw = Math.sin(t * 9); let al = -w * sw * .7, ar = w * sw * .7, bob = w ? Math.abs(sw) * .08 : Math.sin(t * 2 + a.ph) * .02, tilt = 0;
  a.legs[0].rotation.x = w * sw * .7; a.legs[1].rotation.x = -w * sw * .7;
  if (a.st === 'work') al = ar = -1.1 + Math.sin(t * 14 + a.ph) * .18;
  if (a.st === 'meet' && a.bub.visible) ar = -1.2 + Math.sin(t * 5) * .5;
  if (a.st === 'stun') { al = ar = -2.6; tilt = -.25 + Math.sin(t * 22) * .06; a.bm.emissive.setHex(0xaa1111); }
  a.arms[0].rotation.x = al; a.arms[1].rotation.x = ar; m.position.y = bob; m.rotation.x = tilt;
  a.scr.material.emissiveIntensity = a.st === 'work' ? .9 + Math.sin(t * 10) * .3 : .12;
  const pc = Math.min(1, a.tok / 60000); a.fill.scale.x = Math.max(.01, pc * 1.4); a.fill.material.color.setHex(pc > .8 ? 0xff5a5a : 0x4cd18a);
}
