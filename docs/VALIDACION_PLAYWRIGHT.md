# Validación de navegador y regresión

## Fase 1 (2026-11-23)

- Suite e2e: 2/2 pruebas pasan en Chromium con SwiftShader: menú/navegación y
  flujo urbano (Three.js, sesión, aceleración, direccional, pausa/reanudación,
  abandono, salida y desmontaje). Sin errores críticos de consola.
- `/api/health` está simulado explícitamente en esas pruebas de UI; no se
  presenta como integración real del navegador. El servicio Node sí se probó
  contra C++ real desde `backend/service` con `NEON_RUSH_API_BRIDGE`.
- Capturas nuevas: `artifacts/playwright/phase1-menu-smoke.png`,
  `urban-routes-and-scenario.png`, `urban-session-paused.png`.
- El test del servicio cubrió HTTP, WebSocket y bridge compilado: 12/12.

El manejador de navegación global se acotó a botones/enlaces. Antes, el
`data-screen` usado como atributo de estado en `#ui-container` se interpretaba
como una acción de navegación al hacer clic en cualquier elemento descendiente,
lo que desmontaba inmediatamente las pantallas interactivas. El e2e de sesión
cubre ahora el inicio y confirma que el ciclo de la pantalla permanece activo.

## Alcance de la base existente

Playwright 1.65.1 y Chromium están presentes. La prueba que se añadió durante
estabilización está en `frontend/e2e/smoke.spec.js`, fuera de
`frontend/tests/*.test.js`; los scripts son independientes:

```bash
cd frontend
npm test
npm run test:e2e
```

La prueba abre la app, confirma menú inicial y canvas con contexto WebGL,
navega a Carrera rápida y regresa al menú principal, recoge errores críticos
de consola y captura `frontend/artifacts/playwright/current-menu.png`. Su ruta
`/api/health` usa una respuesta simulada porque el smoke solo valida browser/UI.
**No valida** el proceso real Node, HTTP, C++ ni WebSocket en conjunto.

El backend tiene suites `backend/service/server.test.mjs` y
`multiplayer.test.mjs`; éstas levantan servidor local en memoria/puerto
efímero y verifican HTTP y WebSocket con runners controlados. Son integración
de servicio, no una sesión Playwright contra una instancia de servicio real.

## Estado comprobado al completar Fase 0

- Frontend Node test runner: 7 archivos de suite; **50 declaraciones de test**
  (49 iniciales + regresión nueva de rollover) pasan. El script enumera solo
  `tests/*.test.js`; no importa spec Playwright.
- `npm run build`: Vite 8.3.5 transformó 40 módulos. Chunk JS 762,56 kB
  minificado / 199,04 kB gzip; advertencia del chunk >500 kB. Build aprobada.
- Playwright: **1/1** smoke aprobado, Chromium headless con SwiftShader; el
  canvas WebGL se creó, interacción/navegación aprobó y no hubo console errors
  críticos. La consola de Vite reportó una advertencia no crítica de
  `PCFSoftShadowMap` eliminado; Three usa `PCFShadowMap` alternativo.
- Backend API/WebSocket: **11 aprobadas, 1 omitida** (round trip del puente
  C++ en suite de servicio, no había binario en la ruta `backend/build`).
- CMake aislado a `/tmp/conducir-yacuiba-cmake`: compiló `neon_rush_api`,
  `neon_rush_sim` y C++ tests con OpenMP; CTest **1/1** aprobado. No detectó
  MPI (`mpi-cxx` no disponible). No se modificó `backend/build` del usuario.
- No se inició Docker. La compilación MPI/cluster no se verificó en este
  entorno; los documentos históricos sí se inspeccionaron sin modificarlos.

## Límite de sockets y reproducción

El sandbox rechazó `listen()` local con `EPERM`. Con permiso de ejecución
local, se corrió el e2e en 127.0.0.1:5175; el puerto 5174 estaba ocupado por
PID 79309, Vite del propio `frontend/node_modules`. No se detuvo ese proceso.
E2E ejecuta su servidor con `webServer` de Playwright; no requiere desplazar
el Vite que ya escucha en 5174.

## Cobertura necesaria en fases posteriores

Agregar casos separados, sin mock, cuando se conecte API/WebSocket real:

1. levantar servicio Node con `NEON_RUSH_API_BRIDGE` apuntando a puente
   compilado y hacer GET `/api/health` + POST `/api/simulate` desde browser;
2. crear sala, segundo navegador se une, verifica estado/host/start y abandono;
3. diferenciar backend 503, WebSocket caída y modo local;
4. iniciar práctica, completar interacción y salir/reanudar sin perder sesión.

Mantener fixture/mock explícito para UI determinista y reportarlo por separado.
Las futuras capturas deben cubrir welcome, selección de ruta, aprendizaje,
conducción, parada, teoría, evaluación, estadísticas y laboratorio; viewport
desktop/narrow, foco, zoom, reduced-motion y errores de consola. No bloquear
un test por diferencia de iluminación de WebGL sin comparar estructura,
legibilidad y activos.

## Comandos de regresión del proyecto

Desde el repo:

```bash
cd frontend
npm test
npm run build
npm run test:e2e
```

Para backend/C++ con build limpio sin sobrescribir `backend/build`:

```bash
cmake -S backend -B /tmp/conducir-yacuiba-cmake -DCMAKE_BUILD_TYPE=Release
cmake --build /tmp/conducir-yacuiba-cmake --parallel 2
ctest --test-dir /tmp/conducir-yacuiba-cmake --output-on-failure
```
