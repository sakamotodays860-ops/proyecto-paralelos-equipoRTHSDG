# Auditoría inicial de NEON RUSH

Fase 0 · Inspección estática del código existente y de los cambios locales. No
se eliminaron módulos ni se ejecutó una refactorización.

## Componentes del juego

| Componente y evidencia | Estado actual y responsabilidad | Dependencias | Clasificación y adaptación | Riesgo |
| --- | --- | --- | --- | --- |
| Vehículos: `frontend/src/game/Car.js`, `VehicleCatalog.js`, `VehicleEffects.js` | Meshes procedurales Three.js; seis perfiles con dimensiones/estadísticas arcade y efectos visuales | Three.js; perfil, upgrades y catálogo | **ADAPTAR** el modelo, colisión, cabina/visibilidad, controles y unidades; conservar catálogo como interfaz de datos mientras se migra | Dimensiones no verificadas; modelo estilizado no enseña puntos ciegos ni manejo real |
| Cámara: `Race.js`, `GarageView.js`, `MiniMap.js` | Cámaras perspectiva separadas para carrera, exposición de auto y minimapa | Three.js, DOM | **ADAPTAR** a posición de conducción segura, espejos/visibilidad y cámara estacionaria por defecto | Cámara chase arcade puede ocultar percepción y inducir movimiento distractor |
| Movimiento/física: `Race.js`, `PhysicsConfig.js`, `Difficulty.js` | Control arcade en JS, subpasos y límite de delta; C++ opcional alimenta movimiento en ciertos modos | `Track`, vehículo, BackendClient, `requestAnimationFrame` | **ADAPTAR** con modelo documentado, unidades SI, timestep fijo y parámetros calibrables | Constantes actuales no son parámetros de vehículo real; nunca usar como física validada |
| Colisiones: `Collision.js`, `VehicleCollision.js`, C++ `CollisionSystem` | Límites de pista en JS; broadphase espacial y radios circulares en C++ | `Track`, `TrackCatalog`, actores | **REUTILIZAR** principios de broadphase; **ADAPTAR** geometrías, prioridades y contacto por tipo de actor | Colisión de círculo no sirve para todos los cuerpos ni sustituye evaluación de seguridad |
| Rampas/desniveles: `RampSystem.js`, zonas de pista | Salto de arcade de parámetro fijo por zonas de fracción de vuelta | `TrackCatalog`, carrera | **SUSTITUIR POSTERIORMENTE** por elevación del terreno/calzada verificada; mantener pruebas de estados | Lanzamiento artificial contradice conducción urbana y datos de altura no existen |
| Pistas/escena: `Track.js`, `TrackCatalog.js` | Tres circuitos generados desde controles locales inventados, zonas de impulso/rampa/arena, decoración instanciada | Three.js, calidad, `RaceStandings` | **SUSTITUIR POSTERIORMENTE** como catálogo de pistas; conservar `Track.js` como referencia de generación/errores | Sus puntos y ancho no describen calles reales; IDs están acoplados a perfil/progresión |
| Rivales/IA: `Rivals.js`, `Difficulty.js` | Hasta tres rivales con velocidad y cambios de carril heurísticos en circuito | `Track`, catálogos, Three.js | **SUSTITUIR POSTERIORMENTE** por agentes de tráfico educativos; reutilizar estado/update lifecycle | No hay seguimiento de carril real, interacción peatonal, reglas o incertidumbre |
| Audio: `AudioManager.js`, `RaceAnnouncements.js` | Música y motor sintetizados con Web Audio, anuncios y sonidos | Web Audio, estado de carrera/localStorage | **ADAPTAR** para narración breve, alertas no sobresaltantes, subtítulos/alternativas y paisaje sonoro autorizado | Audio sintetizado actual tiene carácter arcade; distractibilidad y audibilidad |
| HUD/carrera: `Race.js`, `StandingsPanel.js`, `RaceIntro.js`, `WrongWayDetector.js` | HUD y feedback de carrera, vueltas, posición, colisiones, eventos | UI DOM, física, progresión | **ADAPTAR** jerarquía y evaluación; preservar ciclos de inicio/fin | El HUD de competición no es rúbrica vial ni interfaz segura mientras conduce |
| Multijugador: `MultiplayerClient.js`, `backend/service/multiplayer.mjs` | WebSocket, lobby, hasta 20 participantes, pista y vehículos permitidos, estado de carrera/bots temporal en memoria | Servicio Node `ws`, proxy Vite `/multiplayer` | **ADAPTAR** para práctica cooperativa/asíncrona y reglas compartidas; mantener cliente/servidor y mensajes compatibles por migración | IDs de pista/vehículo permitidos; latencia, host y estado en memoria; no hay autoridad antitrampas persistente |
| Economía/recompensas: `Economy.js`, `NeonWallet.js`, `Progression.js` | Monedas, compras cosméticas, recompensas y unlocks persistidos localmente | Catálogo, `localStorage`, eventos | **CONSERVAR COMO REFERENCIA** y **ADAPTAR** el feedback de logros a hitos educativos, sin economía que premie riesgo | Moneda e inventario locales no prueban logros confiables ni licencias |
| Garaje: `GarageView.js`, pantallas de tienda | Inspector 3D rotatorio y personalización de vehículos | Three.js, wallet/profile | **ADAPTAR** a selección de vehículo/ajustes de ergonomía y controles permitidos | Mantener no significa promover tuneo de competencia en un producto de seguridad |
| Persistencia: `PlayerProfile.js`, `NeonWallet.js`, `PlayerProgression.js`, `Progression.js` | Validación versionada y almacenamiento browser; IDs de eventos y recompensas idempotentes | localStorage | **REUTILIZAR** patrones de schema/versionación/idempotencia; **ADAPTAR** datos a sesiones y privacidad | Datos editables por usuario, sin sincronización/backup; múltiples perfiles/origen no resueltos |
| Estadísticas/progresión: `PlayerProgression.js`, `Progression.js` | XP, récords, retos, estadísticas e historial local | eventos carrera, wallet | **ADAPTAR** métricas a competencias y razones de error; conservar almacenamiento con migraciones | XP/reto no equivale a evaluación validada ni progreso regulatorio |
| Calidad gráfica: `QualityProfiles.js`, `Track.js`, `Race.js` | Perfiles low/medium/high con pixel ratio, sombras, densidad y límites de draw calls | Three.js renderer | **REUTILIZAR** y calibrar por escena y presupuesto real; no bajar fidelidad sin criterio aceptado | Conteos declarados no son capturas de rendimiento en dispositivos objetivo |
| Laboratorio paralelo: `ParallelLab.js` | Prueba sintética de 4 vehículos, comparación local vs API con OpenMP/MPI/secuencial | Backend HTTP, C++ bridge | **REUTILIZAR** como laboratorio aislado; actualizar fixtures/explicaciones sin etiquetarlo como tráfico real | Experimento pequeño distinto al juego; el API real se serializa con un solo trabajo activo |
| Backend C++17: `Vehicle`, `Simulation`, `CollisionSystem`, `api_bridge.cpp` | Avance X/Z por velocidad/dirección, colisiones 2D y tiempos CPU/serialización | CMake, API Node | **ADAPTAR** datos de entidad, interacciones y validación; conservar modo secuencial como referencia | No modela carretera, aceleración, peatones, semáforos ni normativa |
| OpenMP: `Simulation.cpp`, `CollisionSystem.cpp` | Paraleliza update por vehículo y detección por primer índice, con listas locales por hilo | C++17, OpenMP opcional | **REUTILIZAR** para fases con trabajo independiente y tamaño suficiente | overhead/sincronización y determinismo deben medirse para cada workload; resultados viejos no extrapolables |
| MPI: `MpiSimulation.cpp`, `cluster.sh` | Partición espacial, intercambio/halos de colisión, agregación y salida de métricas | MPI, hostfile/script, SSH | **ADAPTAR** para particiones/halos de agentes si el costo de comunicación compensa | Reparto espacial puede migrar agentes y aumentar comunicación; runtime MPI no se detectó en esta máquina |
| Docker: `infrastructure/mpi-cluster/compose.yaml` | Tres contenedores internos, OpenMPI/SSH y volúmenes de claves | Docker Engine/Compose | **REUTILIZAR** como entorno experimental reproducible; modificar solo con pruebas de cluster | No se debe confundir clúster local de contenedores con infraestructura multi-host |
| Benchmarks: `benchmarks/*.md` | Comparativas registradas de secuencial/OpenMP/MPI con contexto y notas de variación | C++ binaries, host, Docker | **CONSERVAR COMO REFERENCIA** intacta; añadir archivos nuevos si existe un benchmark del simulador | Mezclar cargas/hosts o editar resultados rompe la trazabilidad |

## Dependencias y costuras importantes

- `main.js` importa pantallas, Three.js, managers y servicios; concentra
  navegación y orquestación. Para el futuro, extraer por costuras comprobables,
  sin una reescritura global.
- `Race.js` integra input, actor, pista, física, eventos, HUD, audio, API,
  standings y ciclo de carrera; cambios deben proteger cada contrato con
  pruebas.
- `TrackCatalog` IDs están referenciados por profile, progression, multiplayer,
  pruebas y server. Cambiar identificadores exige una migración coordinada y
  alias temporal.
- `BackendClient` usa mismo origen por proxy; API tiene límites de request y
  un controlador que permite una simulación activa. La ruta `/api/rooms` no
  existe: lobby es WebSocket.
- `yuka` y `gsap` están declarados en `frontend/package.json` y lockfile, pero
  no hay imports de esos paquetes bajo `frontend/src`.

## Skills locales y cuándo aplicarlas

Se inspeccionaron instrucciones de `.agents/skills/`; antes de crear la skill
del proyecto había nueve directorios preexistentes, no ocho. `learn-taste` está
físicamente presente, aunque la dirección del proyecto es no utilizar/instalar
Taste; no se invocó. Con la skill propia creada, actualmente hay diez
directorios. Impeccable
se consultó por sus `SKILL.md` y referencias de trabajo nuevo/mundo visual. Su
wrapper no se ejecutó: faltaba un engine local y el launcher puede descargarlo.
Por tanto la dirección de esta Fase 0 sigue esas guías estáticas, no una salida
generada por el binario ni por la plataforma web.

| Skill | Uso recomendado en el ciclo | Decisión en Fase 0 |
| --- | --- | --- |
| `impeccable` | Dirección de producto y sistema visual; playbooks `new-work` y `new-work-world` antes de crear o reemplazar una identidad; usar auditoría/finish review en UI real | **Aplicada como referencia local** para separar diseño de implementación y no fingir “comp”/ejecución del motor ausente |
| `emil-design-eng` | Construcción y revisión de componentes/interacciones con atención a estados, foco, feedback y motion | **Aplicada como criterios** de interacción; usar en pantallas por implementar |
| `animate` | Implementar una animación concreta tras justificar propósito, frecuencia, herramienta, curva/duración, interrupción y reduced motion | Guardada para fases de UI; sin código de movimiento en Fase 0 |
| `choreograph` | Ordenar varias animaciones de un solo flujo (p. ej., demostración de maniobra) y decidir qué permanece quieto | Usar solo si una lección requiere secuencia; no para mantener UI perpetuamente animada |
| `animation-performance` | Diagnosticar jank y frame-budget cuando existe una grabación/perfil reproducible | Aplicar después de perfilar dispositivo objetivo, no prescribir `will-change` antes del diagnóstico |
| `find-animation-opportunities` | Recorrido read-only que recomienda dónde animar y dónde dejar quieto | Aplicar cuando se audite motion existente/nueva pantalla; priorizar calma en HUD |
| `improve-animations` | Auditoría global y plan priorizado de correcciones de motion | Aplicar al estabilizar/elevar calidad de las pantallas posteriores; no modifica código por sí misma |
| `animation-vocabulary` | Nombrar un efecto cuando diseño/habla usa una descripción ambigua | Referencia puntual; no aporta decisión visual por sí sola |
| `learn-taste` | Convierte correcciones explícitas del usuario en reglas y debe parar a pedir aprobación antes de escribirlas | **No usar** por la indicación de seguridad sobre Taste, aunque el directorio aparezca en el árbol |

Secuencia recomendada: definir el mundo/superficie con Impeccable local y la
skill de proyecto; después `find-animation-opportunities`/`improve-animations`
read-only para decidir; al implementar, `emil-design-eng` + `animate`,
añadiendo `choreograph` solo si hay varias piezas en secuencia; cerrar con
`animation-performance` con mediciones. No instalar skills ni paquetes como
parte de esa selección.

## Riesgos a gestionar antes de construir

- Datos de calle OSM pueden no incluir anchura, número/dirección de carriles,
  alturas ni límites de velocidad. Un atributo ausente significa desconocido,
  no valor por defecto inventado.
- La red puede ofrecer geometría, no evidencia legal de prioridad o señal
  visible; contrastar con señalización actual e inspección local.
- Las maniobras de actor pueden producir recompensas o puntuaciones. Separar
  evento visual, resultado del instructor y estado persistido para evitar
  duplicidad o evaluación falsa.
- Modelo de fotos, PII de multijugador, avatares subidos, persistencia y
  retención necesitan una política de privacidad antes de desplegar.
- El `main.js` y `Race.js` de tamaño grande hacen riesgosa la migración. Dividir
  únicamente mediante seams verificadas y manteniendo pruebas funcionales.
