import { clock } from './clock.js';
import { emit, reset } from './engine.js';
// Reproduce un escenario (lista de eventos con t en segundos) una sola vez y se detiene.
export function createPlayer(events, onEnd) {
  let i = 0, t0 = 0, active = false;
  return {
    start() { reset(); i = 0; t0 = clock.now; active = true; },
    tick() {
      if (!active) return;
      const el = (clock.now - t0) / 1000;
      while (i < events.length && events[i].t <= el) {
        const e = events[i++];
        if (e.type === 'finish') { active = false; onEnd(); return; }
        emit(e);
      }
    },
    get active() { return active; }
  };
}
