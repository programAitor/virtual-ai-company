import * as T from 'three';
import { wood } from './draw.js';
export const M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .7 }, o));
export function box(p, w, h, d, c, x, y, z) {
  const m = new T.Mesh(new T.BoxGeometry(w, h, d), c.isMaterial ? c : M(c));
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m;
}
function sign(S, map, w, h, x, y, z) { const g = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map })); g.position.set(x, y, z); S.add(g); }
// Suelo, paredes, sala de reuniones acristalada y carteles
export function buildOffice(S, dark) {
  const b = (...a) => box(S, ...a), wl = dark ? 0x3a4660 : 0xa9b6cc;
  b(22, .2, 14, dark ? 0x2a3347 : 0xcfd6e3, 0, -.1, 0); b(22, 3.2, .4, wl, 0, 1.6, -7.2); b(.4, 3.2, 14, wl, -11.2, 1.6, 0);
  b(8, .04, 7, dark ? 0x33427a : 0x9fb2f0, 7, .02, -3.5);
  const tb = new T.Mesh(new T.CylinderGeometry(1.5, 1.5, .12, 32), M(0xc9a36b)); tb.position.set(7.2, .85, -3.5); tb.castShadow = true; S.add(tb);
  const tl = new T.Mesh(new T.CylinderGeometry(.2, .3, .85, 12), M(0x555a66)); tl.position.set(7.2, .42, -3.5); S.add(tl);
  // Paredes de cristal (puerta entre z=-2 y z=0 en x=3)
  const GL = M(0x8fd3ff, { transparent: true, opacity: .2, depthWrite: false }), FR = 0x2c3e55;
  const glass = (w, d, x, z) => { b(w, 2.6, d, GL, x, 1.3, z).castShadow = false; b(w + .1, .1, d + .1, FR, x, 2.65, z).castShadow = false; b(w + .1, .1, d + .1, FR, x, .05, z).castShadow = false; };
  glass(.08, 5, 3, -4.5); glass(8, .08, 7, 0); glass(.08, 7, 11, -3.5);
  [[3, -2], [3, 0], [11, 0]].forEach(p => b(.12, 2.65, .12, FR, p[0], 1.3, p[1]));
  // Cartel de la sala
  b(5.4, 1.1, .14, 0x5e3b1a, 7, 3.15, 0); sign(S, wood(1040, 200, [['Sala de reuniones', 70], ['Agentes IA', 56]]), 5.2, 1, 7, 3.15, .08);
  // Valla con el título del proyecto
  b(9.5, 2.5, .25, 0x5e3b1a, -5.5, 4.6, -7.2); sign(S, wood(1280, 320, [['OFICINA VIRTUAL', 100], ['Agentes IA Aitor', 80]]), 9.2, 2.3, -5.5, 4.6, -7.07);
  [-9.6, -1.4].forEach(x => b(.25, 3.4, .25, 0x4a2f16, x, 1.7, -6.75));
  [-8.5, -5.5, -2.5].forEach(x => b(.5, .15, .35, M(0xffe9a8, { emissive: 0xffd54a, emissiveIntensity: .8 }), x, 5.95, -6.85));
}
