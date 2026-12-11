# Oficina Virtual · Agentes IA

Una oficina 3D en el navegador donde los agentes de IA se ven como **muñecos animados**: trabajan en su mesa, se reúnen en una sala de cristal cuando hablan entre ellos y, si uno falla, aparece un **❗** sobre su cabeza. Un agente coordinador (**Nexus**) dirige al equipo y, al hacer clic en cualquier agente, se ve su estado, el gasto de tokens, lo que ha completado bien, dónde más se ha detenido y lo que no ha podido terminar.

> **Coste en tokens: 0.** Esta versión reproduce una simulación guiada: no llama a ningún modelo ni necesita claves de API. Se ejecuta una vez (~76 s), se detiene y el render se duerme hasta que vuelves a interactuar.

<!-- Añade aquí una captura o un GIF: ![demo](docs/demo.gif) -->

## Ejecutar en local

```bash
git clone <tu-repo> && cd oficina-virtual-agentes-ia
npm start          # servidor estático en http://localhost:8080
npm test           # prueba de humo del motor, sin navegador
```

Necesita un servidor local (módulos ES + `fetch`); abrir `index.html` con `file://` no funciona.
Para publicarlo: *Settings → Pages → Deploy from a branch → `main` / root*.

## Arquitectura

```
data/scenario.json   guion de la simulación (eventos con tiempo)
src/player.js        reproduce el guion una vez y se detiene
src/engine.js        estado de los agentes + bus de eventos emit()
src/agent.js         muñeco 3D, movimiento y animaciones
src/office.js        suelo, paredes, sala de cristal y carteles
src/ui.js            panel de estado, registro y tarjeta final
src/main.js          escena, cámara, entrada y bucle bajo demanda
test/smoke.mjs       reproduce todo el escenario con un reloj virtual
```

Decisiones de diseño:

- **El motor no sabe de dónde vienen los datos.** Todo entra por `emit(evento)`; el escenario simulado es solo un adaptador más.
- **Reloj virtual** (`src/clock.js`): la simulación es determinista, se pausa con la pestaña oculta y se puede probar en Node.
- **Render bajo demanda**: al terminar la simulación y quedar todos quietos, el bucle de animación se detiene (sin consumo de CPU/GPU) y se reactiva al arrastrar, hacer zoom o pulsar.

## Protocolo de eventos

```json
{ "agent": "coder", "type": "start", "task": "Refactorizar" }
{ "agent": "coder", "type": "end", "status": "fail", "tokens": 350, "why": "Respuesta inválida" }
{ "agent": "nexus", "type": "meet", "agents": ["scout", "coder"], "hold": 10000 }
```

| Campo | Significado |
|---|---|
| `type: start` | el agente empieza una tarea (`task`) |
| `type: end` | termina con `status: ok` o `fail`; opcional `tokens`, `why` y `ms` |
| `type: meet` | Nexus convoca una reunión de `hold` ms con los agentes libres |
| `t` (solo en el guion) | segundo en que se emite el evento |

Una tarea de más de 10 s se marca como lenta en el panel.

## Modo en vivo (opcional)

Con `?ws=ws://localhost:8080` la página no reproduce el guion: se conecta por WebSocket y dibuja los mismos eventos JSON que emita tu orquestador (LangGraph, CrewAI, n8n, scripts propios). Los agentes solo emiten mensajes cortos, así que visualizarlos no añade consumo de tokens.

## Hoja de ruta

- Adaptadores de ejemplo para frameworks de agentes
- Reproducción de ejecuciones reales desde un archivo `.jsonl`
- Coste en euros por agente

## Tecnologías

JavaScript (módulos ES, sin build) · [three.js](https://threejs.org) r128 desde CDN.
