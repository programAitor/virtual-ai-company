import { AGENTS, PHRASES } from './data.js';
import { createAgent, go, homeGo, bub, animate } from './agent.js';
import { clock } from './clock.js';
export const hooks = { log() {} }; // la interfaz se engancha aquí; el motor no conoce el DOM
export const agents = [], workers = [], byId = {}; export let nexus = null;
let mt = null; // reunión en curso
const pick = a => a[Math.floor(Math.random() * a.length)];
export function initAgents(S) { AGENTS.forEach((d, i) => { const a = createAgent(d, i, S); agents.push(a); byId[d.id] = a; if (d.coord) nexus = a; else workers.push(a); }); }
function crash(a) { bub(a, null); a.st = 'stun'; a.t = 3.2; a.ex.visible = true; }
function meet(ids, hold) {
  const mem = ids.map(i => byId[i]).filter(a => a && a.st === 'idle'); if (mem.length < 2 || nexus.st !== 'idle') return;
  mem.unshift(nexus);
  mem.forEach((a, i) => {
    const an = i * Math.PI * 2 / mem.length, sx = 7.2 + 2.4 * Math.cos(an), sz = -3.5 + 2.4 * Math.sin(an);
    go(a, [[2.2, -1], [4, -1], [sx, sz]], 2.8, () => { a.st = 'meet'; a.g.rotation.y = Math.atan2(7.2 - sx, -3.5 - sz); });
  });
  nexus.meets++; mt = { until: clock.now + hold, nx: 0, mem };
  hooks.log('Nexus convoca reunión: ' + mem.slice(1).map(a => a.d.name).join(', '));
}
// Único punto de entrada: escenario simulado, WebSocket o cualquier otro adaptador
export function emit(e) {
  const a = byId[e.agent], now = clock.now; if (!a) return;
  if (e.type === 'meet') return meet(e.agents || [], e.hold || 14000);
  if (e.type === 'start' && a.st === 'idle') {
    a.task = e.task; a.t0 = now; a.st = 'work'; bub(a, e.task); nexus.disp++; nexus.tok += 120;
    if (nexus.st === 'idle') { bub(nexus, '→ ' + a.d.name); nexus.bu = now + 1600; }
    hooks.log('Nexus asigna a ' + a.d.name + ': ' + e.task);
  } else if (e.type === 'end' && a.st === 'work') {
    const ms = e.ms ?? now - a.t0, ok = e.status !== 'fail';
    a.times.push({ task: a.task, ms, ok, why: e.why }); a.tok += e.tokens || 0;
    hooks.log(a.d.name + (ok ? ' completa: ' : ' FALLA: ') + a.task); a.task = null;
    if (ok) { a.st = 'idle'; bub(a, null); } else crash(a);
  }
}
export function forceFail(a) {
  if (a.st !== 'idle' || a.d.coord) return;
  emit({ agent: a.d.id, type: 'start', task: 'Tarea crítica' });
  setTimeout(() => emit({ agent: a.d.id, type: 'end', status: 'fail', why: 'Fallo forzado', tokens: 150 }), 1300);
}
export function update(dt) {
  const now = clock.now;
  if (mt) {
    if (now > mt.nx) { mt.mem.forEach(a => bub(a, null)); const s = pick(mt.mem.filter(a => a.st === 'meet')); if (s) bub(s, pick(PHRASES)); mt.nx = now + 2400; }
    if (now > mt.until) { mt.mem.forEach(a => { bub(a, null); homeGo(a, [[4, -1], [2.2, -1]]); }); mt = null; }
  }
  if (nexus.bu && now > nexus.bu && nexus.st === 'idle') { bub(nexus, null); nexus.bu = 0; }
  agents.forEach(a => animate(a, dt, now));
}
export const isSettled = () => !mt && agents.every(a => a.st === 'idle');
export function reset() {
  mt = null;
  agents.forEach(a => { a.g.position.set(a.d.x, 0, a.d.z); a.g.rotation.y = 0; a.st = 'idle'; a.path = []; a.after = null; a.times = []; a.tok = 0; a.disp = 0; a.meets = 0; a.task = null; a.bu = 0; bub(a, null); a.ex.visible = false; a.bm.emissive.setHex(0); });
}
