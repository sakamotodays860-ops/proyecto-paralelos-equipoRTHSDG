# Arquitectura propuesta

> Actualización Fase 1: el primer vertical slice está implementado en módulos
> bajo `frontend/src/app`, `simulator`, `components/UrbanDrivingView.js` y
> `data/routes`. Su separación y frontera de autoridad se describen en
> [ARQUITECTURA_SIMULADOR.md](ARQUITECTURA_SIMULADOR.md). La ruta urbana aún no
> usa geometría geográfica ni backend C++; véase
> [RESULTADOS_FASE1.md](RESULTADOS_FASE1.md).

## Objetivo

Agregar simulación urbana con fronteras pequeñas y verificables al producto
actual, sin reemplazar la aplicación ni mezclar el render de Three.js, reglas
viales, evaluación y experimento C++ en un solo ciclo.

## Capas y responsabilidades

```text
UI / accesibilidad / navegación
  ├── aprendizaje, teoría, evaluación, ruta, estadísticas
  ├── HUD (proyección de estado de conducción)
  └── WebGL (mallas, cámara, audio y recursos)
          ↓ comandos + snapshots tipados (no Object3D)
Dominio de conducción
  ├── ScenarioDefinition + RouteGraph + LaneGraph
  ├── TrafficRuleset versionado con fuentes
  ├── DriverInput + VehicleState + AgentState
  ├── señales/semáforos + reglas de interacción
  ├── Lesson/Assessment + resultados explicables
  └── eventos de sesión con IDs y replay determinista
          ↓ adapter intercambiable y serializable
Motor local JS (referencia) | API C++ secuencial/OpenMP | MPI experimental
```

### Módulos sugeridos (nombres conceptuales)

- `GeoReference` / `CoordinateTransform`: CRS, origen local, unidades y ejes.
- `ScenarioCatalog` / `ScenarioLoader`: manifiesto, versiones, chunks y
  procedencia; la malla no decide topología ni reglas.
- `RoadGraph`: junctions, directed road edges, lane segments, restricciones y
  etiquetas de certeza. Geometría y atributos con source IDs.
- `TrafficRuleset`: reglas y signos separados del renderer; `ruleId`, fuente,
  vigencia, jurisdicción, versión y revisión humana.
- `VehicleDynamics` y `AgentModel`: estado/tipo por contrato, integración
  discreta, colisiones, peatones y motocicletas sin convertirlos todos en el
  mismo coche.
- `TrafficController`: semáforos/estados y lógica de cruce, testable sin WebGL.
- `NavigationPlanner`: ruta por grafo, maniobras siguientes y localización;
  minimapa consume resultado simplificado.
- `Instructor`: contenidos/condiciones; prompts breves y canales accesibles.
- `AssessmentEngine`: observa eventos y aplica rúbrica explícita/versionada;
  emite explicación y evidencia, no “score” mágico.
- `SessionStore`: persistencia/migración/consentimiento; evita confiar en
  wallet para validar un examen.
- `SimulationAdapter`: contrato sin UI con modos `local`, `connected` y
  `shadow`; cancela/tolera errores de red y no bloquea el frame render.
- `ParallelLab`: mantiene cargas sintéticas y reporta su fuente/modo aparte.

## Contratos clave

- Un `ScenarioDefinition` declara `scenarioId`, versión, CRS de fuente,
  origin local, unidad (m), ejes, grafo, assets, reglas referenciadas,
  procedencias, timestamps y `confidence` por feature.
- Una sesión almacena snapshot inicial, inputs/eventos monotónicos con
  `sessionId` y `eventId`, versión de reglas y snapshot de escenario. Repetir
  un evento no duplica progreso o rewards.
- El motor devuelve `requestId`, tiempo de simulación, estados por actor,
  conflictos/eventos y detalle de profiling. Un resultado tarde o de otro
  request se ignora.
- El render interpola snapshots; la simulación usa tick fijo independiente de
  `requestAnimationFrame`. La evaluación usa el estado de simulación, no
  posiciones inferidas de una malla.
- Ninguna capacidad paralela debe convertirse en fuente de verdad hasta que
  tenga equivalencia validada con el motor secuencial en el mismo input.

## Migración desde el código actual

1. Encapsular actuales `Race`/`TrackCatalog` tras adapters manteniendo rutas,
   vehículos, carrera y WebSocket.
2. Introducir mapa/procedencia y tipos de escenario paralelos a `Track`, sin
   sobrescribir el catálogo arcade existente.
3. Añadir test unitario de conversión CRS/unidades y graph connectivity antes
   de importar mallas.
4. Crear un escenario pequeño de práctica con datos verificados, con motor JS
   como referencia y HUD de bajo estímulo.
5. Añadir enseñanza/assessment y luego tipos de tráfico requeridos.
6. Conectar C++ en modo opt-in y paridad; MPI permanece en sombra hasta que
   las mediciones demuestren utilidad y el estado sea correcto.
7. Migrar menús, garaje, stats, persistencia y recompensas por vertical slice;
   conservar alias de IDs para los saves y rooms antiguos.

## YUKA y GSAP

- `yuka@0.7.8` está en dependencias sin import en `src`. Su upstream ofrece
  entidades/agentes, steering behaviors, graph/pathfinding, perception,
  triggers y FSM; upstream declara MIT
  ([repositorio Yuka](https://github.com/Mugen87/yuka)). Probarlo en un spike
  aislado para navegación/steering de NPCs, no como física de coche o fuente
  de norma. Riesgos: sus vectores/estado no deben duplicar la física propia,
  y su data model debe sincronizar geografía/tiempo. Si no aporta una ganancia
  comprobable, no incorporarlo a runtime.
- `gsap` está instalado pero sin imports. Su uso adecuado es secuenciar
  transiciones de UI o una explicación fuera del modo de conducción; no
  actualizar dirección/colisiones por tween. Primero preferir CSS/WAAPI cuando
  baste; introducir import solo con motivo claro y medir bundle/frame.
  Referencia: [GSAP timelines](https://gsap.com/docs/v3/GSAP/Timeline/).
- No añadir otra librería de IA, física o motion hasta comparar con Three.js,
  Web APIs, `YUKA` y el runtime que existe. Las dependencias actuales no son
  licencia para crear acoplamiento sin necesidad.

## Frontera de simulación y paralelismo

### Lo que hace el backend ahora

El `Vehicle` C++ tiene ID, X/Z, rapidez, dirección, radio de colisión y active.
`Simulation` avanza X/Z con trigonometría; `CollisionSystem` crea celdas
espaciales y detecta pares por distancia. OpenMP paraleliza update y búsqueda
de pares; `MpiSimulation` reparte espacio y usa intercambio de agentes/halos.
`api_bridge` traduce protocolo; servidor valida límites y devuelve estados y
métricas. El API acepta hasta 64 vehículos, 1–120 pasos y delta hasta 0.1 s;
solo una simulación HTTP corre al tiempo.

Esto no equivale a tráfico urbano. No existe un tipo peatón, semáforo,
intersección o señal en el contrato actual. La transformación debe diseñar
semántica antes de optimizar.

### Tres estados sin ambigüedad

| Estado | Qué calcula | Qué puede afectar | Etiqueta obligatoria |
| --- | --- | --- | --- |
| Integrado real | Adapter C++ ejecuta el input del escenario de usuario | Solo si pasa equivalencia, latencia y validez; una respuesta fuera de tiempo activa fallback seguro sin puntuar datos incorrectos | “Simulación C++ activa” con modo medido |
| Sombra | Recibe copia determinista del input y compara contra referencia; no altera jugador/assessment | Métricas de divergencia y profiling separado; nunca dirige, colisiona o premia | “Experimento en sombra: no controla la conducción” |
| Laboratorio independiente | Fixtures sintéticos, request controlado y workloads repetibles | Solo laboratorio; sin perfil/recompensas/ruta activa | “Carga sintética de laboratorio” |

Actualmente `Race` usa JS local para conducción por defecto. En `sequential` y
`openmp`, pide al API pasos del vehículo e intenta aplicar desplazamiento del
jugador (desactiva modo C++ ante error o tardanza); en `mpi`, el HUD indica
**física local + MPI sombra**. `ParallelLab` utiliza cuatro vehículos demo.
No describir el MPI existente como simulación integrada de carrera.

### Plan de paralelización por validar

- Mantener el paso secuencial como oráculo. Perfilar primero update de agentes,
  percepción, broadphase de conflictos y agregación por tick.
- OpenMP puede repartir actualización independiente de agentes y trabajo por
  partición/candidato; acumular resultados por worker y ordenar/normalizar
  después para reproducibilidad.
- MPI solo cuando tamaño/partición lo justifique: particionar por celdas/zonas
  con ownership definido, intercambiar halos por radio máximo relevante,
  resolver interacciones cercanas al borde una sola vez y medir comunicación.
- Semáforos/semántica de prioridad son datos de pocos nodos; no prometen
  paralelismo rentable. Pathfinding o percepción masiva podrían ser tareas
  paralelizables, pero solo después de implementar y medir workload real.
- Validar posiciones, IDs, orden de eventos, colisiones, reglas y puntuación
  entre secuencial/OpenMP/MPI sobre el mismo snapshot y semilla; umbrales de
  tolerancia deben aprobarse por fenómeno.
- Separar CPU simulation, transfer, serialization, queue/communication,
  rendering y frame timings. Añadir nuevos benchmarks en archivos nuevos;
  preservar reportes históricos.

## Docker y operación

El Compose existente define node1 coordinador y node2/node3 workers, con red
interna y SSH/volúmenes. Mantener sus pruebas de CTest/clúster; no llamar esto
multi-host real si son contenedores en un host. La API local/WebSocket queda
en Node; el binario C++ permanece como proceso hijo y backend no debe tratarse
como trusted storage de perfil/rewards sin diseño adicional.
