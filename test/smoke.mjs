// Prueba de humo sin navegador: reproduce el escenario completo con un reloj virtual y comprueba el resultado.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
globalThis.document = { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => {}, set: () => true }) }) };
const T = await import('three');
const { clock } = await import('../src/clock.js'), E = await import('../src/engine.js'), { createPlayer } = await import('../src/player.js');
const events = JSON.parse(readFileSync(new URL('../data/scenario.json', import.meta.url)));
E.initAgents(new (T.Scene || T.default.Scene)());
let ended = false; const p = createPlayer(events, () => ended = true); p.start();
for (; clock.now < 100000; clock.now += 16) { p.tick(); E.update(.016); }
const times = E.agents.flatMap(a => a.times);
assert.ok(ended, 'la simulación termina');
assert.equal(times.length, events.filter(e => e.type === 'end').length, 'se registran todas las tareas');
assert.equal(times.filter(x => !x.ok).length, events.filter(e => e.status === 'fail').length, 'se registran los fallos');
assert.equal(E.nexus.meets, events.filter(e => e.type === 'meet').length, 'se celebran las reuniones');
assert.ok(E.agents.every(a => a.st === 'idle'), 'todos terminan en su puesto');
assert.ok(E.agents.every(a => Math.hypot(a.g.position.x - a.d.x, a.g.position.z - a.d.z) < .01), 'todos vuelven a su mesa');
console.log('OK:', times.length, 'tareas,', times.filter(x => !x.ok).length, 'fallos,', E.nexus.meets, 'reuniones');
