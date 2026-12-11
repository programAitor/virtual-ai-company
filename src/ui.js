import { agents, workers, nexus } from './engine.js';
import { clock } from './clock.js';
import { ST, BUDGET, SLOW_MS } from './data.js';
const $ = i => document.getElementById(i), P = $('panel'), LG = $('log');
export const state = { sel: null };
let L = [], t0 = 0;
const mmss = ms => { const s = Math.max(0, Math.floor((ms - t0) / 1000)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
export function log(s) { L.unshift(mmss(clock.now) + ' ' + s); L.splice(6); LG.innerHTML = L.map(x => '<div>' + x + '</div>').join(''); }
export function clearLog() { L = []; LG.innerHTML = ''; t0 = clock.now; }
const sec = s => (s / 1000).toFixed(1) + ' s';
export function renderPanel() {
  const a = state.sel; if (!a) { P.innerHTML = '<p class="h">Haz clic en un agente para ver su estado.</p>'; return; }
  const d = a.d, t = a.times, ok = t.filter(x => x.ok), bad = t.filter(x => !x.ok), pc = Math.min(100, a.tok / BUDGET * 100);
  let h = `<h3><i style="background:#${d.color.toString(16).padStart(6, '0')}"></i>${d.name}<small>${d.role}</small></h3><p>${ST[a.st]}${a.task ? ' · ' + a.task : ''}</p>`;
  h += `<p class="h">Tokens simulados: ${a.tok.toLocaleString('es-ES')}</p><div class="bar"><b style="width:${pc}%"></b></div>`;
  if (d.coord) {
    h += `<p>Tareas asignadas: <b>${nexus.disp}</b> · Reuniones: <b>${nexus.meets}</b></p><h4>Equipo</h4><ul>` +
      workers.map(w => `<li>${w.d.name}: <span class="g">✔ ${w.times.filter(x => x.ok).length}</span> · <span class="b">✖ ${w.times.filter(x => !x.ok).length}</span> · ${ST[w.st]}</li>`).join('') + '</ul>';
  } else {
    const g = {}; ok.forEach(x => g[x.task] = (g[x.task] || 0) + 1);
    const sl = [...t].sort((x, y) => y.ms - x.ms).slice(0, 3), ls = (arr, f) => arr.length ? '<ul>' + arr.map(f).join('') + '</ul>' : '<p class="h">Nada todavía</p>';
    h += `<p>Éxito: <b>${t.length ? Math.round(ok.length / t.length * 100) : 0}%</b> (${ok.length} de ${t.length})</p>`;
    h += '<h4 class="g">✔ Completadas bien</h4>' + ls(Object.entries(g), e => `<li>${e[0]} ×${e[1]}</li>`);
    h += '<h4 class="w">⏱ Donde más tiempo se detuvo</h4>' + ls(sl, x => `<li>${x.task}: <span class="${x.ms > SLOW_MS ? 'w' : ''}">${sec(x.ms)}</span></li>`);
    h += '<h4 class="b">✖ No pudo terminar</h4>' + ls(bad.slice(-3).reverse(), x => `<li>${x.task} · ${x.why || 'error'}</li>`);
    h += '<button id="bf">Forzar fallo</button>';
  }
  P.innerHTML = h;
}
export function showEnd(on) {
  $('end').hidden = !on; if (!on) return;
  const t = agents.flatMap(a => a.times), f = t.filter(x => !x.ok).length, k = agents.reduce((s, a) => s + a.tok, 0);
  $('sum').textContent = `${t.length} tareas · ${f} fallos · ${k.toLocaleString('es-ES')} tokens simulados`;
}
