# Resultados de Fase 1

Fecha: 2026-11-23. Resultado detallado y criterios: [implementación](FASE1_IMPLEMENTACION.md).

## Validación ejecutada

- Frontend: `npm test`, 59 casos declarados (50 previos + 9 nuevos), aprobados;
  cero fallos y omisiones. El runner agrupa salida como 8 archivos de test.
- Build: `npm run build`, Vite aprobada. JS principal 768,22 kB minificado
  (201,22 kB gzip) más chunk urbano diferido 10,99 kB (3,89 kB gzip); el warning
  del principal >500 kB permanece.
- Playwright: 2/2 tests aprobados en Chromium SwiftShader (smoke de menú y flujo
  urbano), sin errores críticos de consola. Aparece warning Three.js no crítico
  por `PCFSoftShadowMap` retirado, heredado del renderizador existente.
- Capturas reales en `frontend/artifacts/playwright/`: `current-menu.png`,
  `phase1-menu-smoke.png`, `urban-routes-and-scenario.png`,
  `urban-session-paused.png`.
- Backend Node: 12/12 pruebas, incluyendo WebSocket y round-trip real por
  puente C++; ejecutadas con `NEON_RUSH_API_BRIDGE` apuntando al build temporal.
- C++17: compilación temporal correcta; OpenMP habilitado; CTest 1/1 aprobado.
- MPI: no detectado (`mpi-cxx` ausente). Docker no se inició. No se compilaron
  ni alteraron benchmarks históricos.
- Playwright valida UI/WebGL/teclas; su `/api/health` sigue simulado. La
  integración HTTP+C++ real se acredita por pruebas del servicio Node, no por
  el navegador.

## Limitaciones

No hay mapa Yacuiba, tráfico, peatones, reglamento ni modelo físico calibrado.
La primera persona es solo una cámara delante del vehículo sin interior. La
sesión es local y volátil. La práctica no se sincroniza en multijugador ni con
C++/MPI. La calidad visual del prototipo es intencionalmente esquemática.

## Levantar el proyecto

Compilar C++ una vez en un directorio temporal, sin tocar `backend/build`:

```bash
cd /home/helen/Descargas/conducir/neon-rush-1.2/neon-rush
cmake -S backend -B /tmp/conducir-yacuiba-cmake -DCMAKE_BUILD_TYPE=Release
cmake --build /tmp/conducir-yacuiba-cmake --parallel 2
```

Terminal 1 — API HTTP y WebSocket en 4174, conectados al puente compilado:

```bash
cd /home/helen/Descargas/conducir/neon-rush-1.2/neon-rush
NEON_RUSH_API_BRIDGE=/tmp/conducir-yacuiba-cmake/neon_rush_api NEON_RUSH_PORT=4174 node backend/service/server.mjs
```

Terminal 2 — Vite en 5174 (API proxied a 4174). Si 5174 está ocupado, usar
5175; `vite.config.js` conserva `strictPort`, por lo que no cambia el puerto
silenciosamente:

```bash
cd /home/helen/Descargas/conducir/neon-rush-1.2/neon-rush/frontend
npm run dev -- --host 127.0.0.1 --port 5175
```

Abrir `http://127.0.0.1:5175`. Para usar 5174, sustituir `--port 5175` por
`--port 5174`. Vite Preview usa 4173 y el servicio Node usa 4174; multiplayer
usa WebSocket en `/multiplayer` a través del proxy Vite. Si se omite el puente
C++, el servicio sigue arriba, pero los cálculos API pueden devolver
indisponible.

Regresión desde `frontend`: `npm test`, `npm run build`, `npm run test:e2e`.
Backend con integración C++: desde `backend/service`,
`NEON_RUSH_API_BRIDGE=/tmp/conducir-yacuiba-cmake/neon_rush_api npm test`.
Pruebas C++: `ctest --test-dir /tmp/conducir-yacuiba-cmake --output-on-failure`.
