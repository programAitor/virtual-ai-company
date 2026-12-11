export const AGENTS = [
  { id: 'nexus', name: 'Nexus', role: 'Coordinador', color: 0xf5b301, coord: 1, x: -4, z: -3.4 },
  { id: 'scout', name: 'Scout', role: 'Investigación', color: 0x3aa6ff, x: -9, z: 3.4 },
  { id: 'coder', name: 'Coder', role: 'Desarrollo', color: 0x34c38f, x: -6, z: 3.4 },
  { id: 'scribe', name: 'Scribe', role: 'Redacción', color: 0xff7ab6, x: -3, z: 3.4 },
  { id: 'auditor', name: 'Auditor', role: 'Calidad', color: 0xb07cff, x: 0, z: 3.4 },
  { id: 'data', name: 'Analista', role: 'Datos', color: 0xff8a4c, x: 3, z: 3.4 }
];
export const PHRASES = ['Resumen listo', 'Necesito más datos', '¿Quién revisa?', 'Tests en verde', 'Prioridad alta', 'Bloqueo resuelto'];
export const ST = { idle: 'En su puesto', work: 'Trabajando', walk: 'Desplazándose', meet: 'En reunión', stun: '¡Bloqueado!' };
export const BUDGET = 60000; // presupuesto de tokens que llena la barra
export const SLOW_MS = 10000; // por encima, la tarea se marca como lenta
