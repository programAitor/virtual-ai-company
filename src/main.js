import * as T from 'three';
import { clock } from './clock.js';
import { buildOffice } from './office.js';
import { initAgents, update, isSettled, agents, hooks, emit, forceFail } from './engine.js';
import { createPlayer } from './player.js';
import { state, log, clearLog, renderPanel, showEnd } from './ui.js';

const dark = matchMedia('(prefers-color-scheme:dark)').matches, $ = i => document.getElementById(i);
const R = new T.WebGLRenderer({ antialias: true }), CV = R.domElement;
R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; document.body.prepend(CV); CV.style.touchAction = 'none';
const S = new T.Scene(); S.background = new T.Color(dark ? 0x0f1420 : 0xdfe6f0);
const C = new T.PerspectiveCamera(48, 1, .1, 100); let th = .3, ph = .95, rad = innerWidth < 700 ? 38 : 27;
S.add(new T.HemisphereLight(0xffffff, dark ? 0x1a2233 : 0x8899aa, dark ? .75 : .95));
const sun = new T.DirectionalLight(0xffffff, .8); sun.position.set(6, 14, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 12, bottom: -12 }); sun.shadow.camera.updateProjectionMatrix(); S.add(sun);
buildOffice(S, dark); initAgents(S); hooks.log = log;
const ring = new T.Mesh(new T.RingGeometry(.8, .95, 32), new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.y = .03; ring.visible = false; S.add(ring);

// Bucle bajo demanda: se duerme cuando la simulación termina y todo está quieto (0 % CPU/GPU)
let running = false, last = 0, calm = 0, acc = 0, player = null;
function frame(ts) {
  const dt = Math.min((ts - last) / 1000, .05); last = ts; clock.now += dt * 1000;
  if (player) player.tick(); update(dt);
  ring.visible = !!state.sel; if (state.sel) ring.position.set(state.sel.g.position.x, .03, state.sel.g.position.z);
  C.position.set(rad * Math.sin(ph) * Math.sin(th), rad * Math.cos(ph), rad * Math.sin(ph) * Math.cos(th)); C.lookAt(0, 1.4, -1);
  R.render(S, C);
  if ((acc += dt) > .5) { acc = 0; renderPanel(); }
  calm = (!(player && player.active) && isSettled()) ? calm + dt : 0;
  if (calm > 1.5) { running = false; renderPanel(); return; }
  requestAnimationFrame(frame);
}
function wake() { calm = 0; if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
function resize() { R.setSize(innerWidth, innerHeight); C.aspect = innerWidth / innerHeight; C.updateProjectionMatrix(); wake(); }
addEventListener('resize', resize); resize();

// Interacción: arrastrar = girar, rueda = zoom, clic = seleccionar agente
let dn = null, mv = 0; const rc = new T.Raycaster(), pt = new T.Vector2();
CV.onpointerdown = e => { dn = { x: e.clientX, y: e.clientY }; mv = 0; CV.setPointerCapture(e.pointerId); };
CV.onpointermove = e => { if (!dn) return; const dx = e.clientX - dn.x, dy = e.clientY - dn.y; mv += Math.abs(dx) + Math.abs(dy); th -= dx * .006; ph = Math.min(1.4, Math.max(.25, ph - dy * .006)); dn = { x: e.clientX, y: e.clientY }; wake(); };
CV.onpointerup = e => {
  if (mv < 6) {
    pt.set(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1); rc.setFromCamera(pt, C);
    const h = rc.intersectObjects(agents.map(a => a.g), true); let o = h[0] && h[0].object; while (o && !o.userData.a) o = o.parent;
    state.sel = o ? o.userData.a : null; renderPanel(); wake();
  }
  dn = null;
};
CV.onwheel = e => { rad = Math.min(48, Math.max(10, rad + e.deltaY * .02)); wake(); };
$('panel').onclick = e => { if (e.target.id === 'bf' && state.sel) { forceFail(state.sel); wake(); } };

// Arranque: simulación guiada (por defecto) o modo en vivo con ?ws=ws://localhost:8080
function begin() { showEnd(false); clearLog(); player.start(); wake(); }
$('replay').onclick = begin;
const ws = new URLSearchParams(location.search).get('ws');
if (ws) {
  const w = new WebSocket(ws); w.onmessage = m => { try { emit(JSON.parse(m.data)); wake(); } catch {} }; log('Modo en vivo: ' + ws); renderPanel(); wake();
} else {
  try {
    const events = await (await fetch('data/scenario.json')).json();
    player = createPlayer(events, () => { log('Simulación completada'); showEnd(true); }); begin();
  } catch { log('No se pudo cargar data/scenario.json (usa un servidor local, no file://)'); renderPanel(); wake(); }
}
