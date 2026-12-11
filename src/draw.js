import * as T from 'three';
const r = (a, b) => a + Math.random() * (b - a);
export function tex(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return new T.CanvasTexture(c); }
export function pill(t, bg, fg, w = 320) {
  return tex(w, 64, (x, W, H) => {
    x.fillStyle = bg; x.beginPath(); x.roundRect ? x.roundRect(2, 2, W - 4, H - 4, 28) : x.rect(2, 2, W - 4, H - 4); x.fill();
    x.fillStyle = fg; x.font = '600 28px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, W / 2, H / 2 + 2);
  });
}
// Cartel de madera con líneas de texto: ln = [[texto, tamaño], ...]
export function wood(W, H, ln) {
  return tex(W, H, x => {
    x.fillStyle = '#8a5a2e'; x.fillRect(0, 0, W, H);
    for (let i = 1; i < 4; i++) { x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(0, H * i / 4, W, 3); }
    for (let i = 0; i < 160; i++) { x.fillStyle = 'rgba(255,225,180,' + r(.03, .1) + ')'; x.fillRect(r(0, W), r(0, H), r(60, 260), 2); }
    x.strokeStyle = '#d9b27c'; x.lineWidth = H / 28; x.strokeRect(H / 20, H / 20, W - H / 10, H - H / 10);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = 'rgba(0,0,0,.65)'; x.shadowBlur = H / 30; x.fillStyle = '#fff3dc';
    ln.forEach((l, i) => { x.font = '700 ' + l[1] + 'px Georgia,serif'; x.fillText(l[0], W / 2, H * (i + 1) / (ln.length + 1) + H * .02); });
  });
}
export const EXCL = tex(128, 128, x => {
  x.fillStyle = '#e53935'; x.beginPath(); x.arc(64, 64, 58, 0, 7); x.fill();
  x.fillStyle = '#fff'; x.font = 'bold 92px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('!', 64, 70);
});
export function spr(map, w, h, y, o) {
  const s = new T.Sprite(new T.SpriteMaterial(Object.assign({ map, transparent: true, depthTest: false }, o)));
  s.scale.set(w, h, 1); s.position.y = y; s.renderOrder = 10; s.raycast = () => {}; return s;
}
