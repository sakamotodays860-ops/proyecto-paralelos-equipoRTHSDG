# Megafase B.7 — computación paralela

Fecha de validación: 2026-11-25. Estado: **completada en el alcance de auditoría, integración existente y validación reproducible**. No se añadieron cálculos al hilo de renderizado ni se modificó el código de simulación: la auditoría confirmó que el motor C++17, el puente HTTP, el modo OpenMP y el clúster MPI ya estaban implementados. Reutilizarlos evitó duplicar la simulación.

## Arquitectura y alcance

- `backend/src/Simulation.cpp` conserva el modo secuencial como referencia y despacha las variantes existentes.
- `backend/src/Vehicle.cpp` actualiza vehículos independientes con OpenMP; `backend/src/CollisionSystem.cpp` detecta proximidades con una partición espacial y acumula resultados por hilo para consolidarlos.
- `backend/src/MpiSimulation.cpp` reparte celdas espaciales entre rangos, migra vehículos que cruzan particiones, intercambia halos vecinos y asigna cada par de colisión a un único propietario. CMake detecta OpenMP/MPI opcionalmente y registra CTest MPI para 1, 2 y 3 procesos.
- `backend/src/api_bridge.cpp` expone el motor mediante un protocolo numérico acotado. `backend/service/server.mjs` valida solicitudes, limita vehículos/pasos, serializa ejecuciones y cancela procesos. `frontend/src/game/ParallelLab.js` presenta los modos del backend; `Race.js` conserva una integración experimental acotada a la lectura de posición del jugador con fallback JavaScript.
- Física y controles interactivos, tráfico/peatones del mundo, educación, audio, OSM y render Three.js siguen en JavaScript. La simulación nativa es una herramienta/modelo de cálculo independiente, no la autoridad de la conducción.

### Decisión de paralelismo

El bucle de presentación necesita latencia por frame, continuidad con el estado visual y respuesta inmediata a controles. Solicitarlo por HTTP al motor nativo añadiría serialización, procesos y, para MPI, coordinación distribuida; no se justifica para el trabajo actualmente probado. Se mantiene JavaScript como propietario de presentación y conducción. OpenMP es apropiado para lotes de actualización/proximidad dentro de un proceso nativo. MPI se reserva a simulaciones independientes o lotes suficientemente grandes en servidores/nodos; no se fuerza en navegador. No se añadió WebAssembly: el puente nativo existente ofrece la integración solicitada sin duplicar compilación/ABI en el frontend.

## Evidencias reproducibles

Hardware informado por el host: Intel Core i5-1035G1, 8 procesadores lógicos visibles al proceso. Los valores son tiempo de pared de simulaciones sintéticas del backend, mediana de tres repeticiones, y no equivalen a FPS ni a mediciones del tráfico geográfico del juego.

Comando de referencia ejecutado desde `infrastructure/mpi-cluster`:

```bash
./scripts/cluster.sh verify
./scripts/cluster.sh test
./scripts/cluster.sh benchmark 2000 100 3 4
```

También se configuró y compiló en el host con `cmake -S backend -B /tmp/neon-rush-b7-build -DCMAKE_BUILD_TYPE=Release`, `cmake --build /tmp/neon-rush-b7-build --parallel 4` y se ejecutó CTest. En host: CMake encontró OpenMP; no había `mpicxx`/`mpirun`, así que MPI se validó en el clúster Docker existente.

| Ejecución | Mediana total | Pares | Resultado |
| --- | ---: | ---: | --- |
| Secuencial, sweep OpenMP, 2.000 vehículos × 100 pasos | 0,108982 s | 18.581 | Estado de referencia |
| OpenMP, 2 hilos | 0,086357 s | 18.581 | 1,262×; eficiencia 63,1% |
| OpenMP, 4 hilos | 0,065292 s | 18.581 | 1,669×; eficiencia 41,7% |
| MPI, 1 proceso | 0,120267 s | 18.581 | 0,920×; sobrecosto en una sola partición |
| MPI, 2 procesos/contenedores | 0,096822 s | 18.581 | 1,255×; comunicación mediana 0,028364 s |
| MPI, 3 procesos/contenedores | 0,078602 s | 18.581 | 1,553×; comunicación mediana 0,037924 s |

La comparación OpenMP del mismo barrido indicó checksum idéntico (`-250444317.968426377`) y mismo recuento de colisiones. Las comparaciones MPI declararon equivalencia de estado y pares con la referencia secuencial en los tres tamaños. Por suma distribuida, el checksum MPI varió solo en el último orden decimal (hasta aproximadamente `2,7e-7`); la comparación de estado ya contempla tolerancia numérica. MPI con un único proceso fue más lento, como cabe esperar por inicialización/coordinación.

Los tres ranks MPI se ejecutaron en tres contenedores Docker sobre el mismo host, no en máquinas físicas separadas. La topología valida rangos, migración, halos y tráfico MPI, pero no predice latencia de red ni escalabilidad de un clúster real. Las medianas son cortas y sensibles a carga; para decisiones de producción conviene repetir con cargas representativas y aislar CPU.

### Pruebas

**Línea base previa a los cambios documentales:** `npm test` 22/22; `npm run build` aprobado (chunk inicial 817,30 kB min / 213,56 kB gzip, advertencia de Vite >500 kB); `npm run test:e2e` 20/20 en 12,6 min; C++ build/CTest host 1/1; servicio Node con puente C++ 8/8.

**Validación posterior a la documentación:** `npm test` 22/22; build aprobado con el mismo tamaño/aviso; `npm run test:e2e` **20/20 en 13,3 min**; servicio C++ 8/8; CTest host 1/1; CTest Docker/MPI 4/4 y aserciones MPI distribuidas 5/5; `git diff --check` sin errores. No hubo cambios funcionales entre ambas corridas.

**OpenMP:** C++ CTest pasó en host con comparación secuencial/OpenMP, hilos 1/2/4 y equivalencia de pares. El servicio confirma el round-trip real hacia `neon_rush_api` con OpenMP.

**MPI:** Docker construyó el mismo backend con C++17, OpenMP y OpenMPI 4.1.6. CTest pasó 4/4: pruebas base y MPI 1/2/3. `cluster.sh verify` resolvió y contactó node1/node2/node3, lanzó MPI con rangos colocados en los tres hosts y comprobó SSH/OpenMPI. `cluster.sh test` pasó además las 5 aserciones MPI distribuidas: paridad de movimiento, colisión en partición, repetibilidad, rangos vacíos e IDs/orden estables. El barrido comparativo secuencial/OpenMP/MPI completó y conservó 18.581 pares.

## Cambios y preservación

No se tocaron fuentes nativas, servicio, frontend, física, OSM, audio, escuela ni benchmarks históricos. El trabajo de esta megafase deja este informe y sus referencias en los dos documentos de estado. Los artefactos/mediciones anteriores se conservan.

## Limitaciones

- El simulador del backend usa datos sintéticos y no actualiza tráfico/peatones visibles del mundo geográfico del frontend.
- La prueba MPI de tres nodos es una prueba de contenedores co-localizados; la operación distribuida en hardware/red reales aún requiere validación allí.
- La mejora OpenMP/MPI depende del tamaño y distribución del lote; el paralelismo tiene sobrecosto y la eficiencia baja al aumentar procesos/hilos.
- No se midió consumo de memoria ni throughput sostenido en Iris Plus; el backend nativo y la GPU no comparten ese perfil de carga.

B.5 permanece **POSPUESTA**. No se inició B.8 ni otra fase.
