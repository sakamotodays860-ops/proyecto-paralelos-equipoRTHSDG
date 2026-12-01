# CONDUCIR YACUIBA 3D — plan maestro

**Fase documentada:** Megafase A · cierre de Fase 3 y construcción de rutas

**Estado actual:** Fase 3 dejó datos OSM, un preview de Ruta 9 de 300 m,
geografía del Centro y una zona candidata de Mercado. No existen todavía tres
rutas completas. La Megafase A está autorizada y en ejecución; consulte
[estado de ejecución](ESTADO_EJECUCION.md). Los límites de verificación
geográfica, circulación y contenido reglamentario descritos más abajo siguen
vigentes.

**Base inspeccionada:** `neon-rush` con cambios locales existentes. No se
revirtieron ni se sobrescribieron esos cambios.

## Propósito y límites

Evolucionar el juego de carreras existente hacia un simulador educativo de
conducción urbana de Yacuiba, preservando el motor C++17, la ejecución
secuencial/OpenMP/MPI, Docker, API, WebSocket y las mediciones históricas.
La geometría de calles, señalización y normas debe provenir de fuentes
verificables; este plan no aporta coordenadas ni afirma que los recorridos ya
estén comprobados.

## Estado técnico observado

- Frontend: Three.js/WebGL, Vite, JS nativo y un `main.js` que concentra
  navegación y orquestación; la carrera y catálogos están en módulos.
- Escenarios actuales: tres pistas arcade (`neon-city`, `cyber-desert`,
  `plasma-circuit`) definidas con curvas normalizadas y puntos sintéticos; no
  son mapas de Yacuiba.
- Vehículos actuales: seis carrocerías procedurales con parámetros arcade; no
  son modelos de vehículos locales ni modelos de fabricante verificados.
- Backend: C++17 mueve agentes como puntos 2D con velocidad y dirección y
  detecta colisiones; no representa carriles, peatones, semáforos ni normas.
- OpenMP sí está habilitado en este entorno. MPI no fue detectado en la
  compilación aislada realizada para Fase 0. Los documentos de benchmarks se
  mantienen como evidencia histórica y no se reinterpretan como resultados
  del nuevo simulador.
- `yuka` y `gsap` aparecen en dependencias, pero no hay imports detectados en
  `frontend/src`; no forman parte del bundle observado.
- Vite de desarrollo usa 5174 (ocupado por el proceso de este frontend), API
  HTTP y WebSocket 4174, y Vite Preview 4173.
- La UI educativa está implementada con tokens y componentes propios; el
  menú arcade sigue accesible. Detalle en [Fase 2](FASE2_IMPLEMENTACION.md),
  [sistema de diseño](SISTEMA_DISENO.md) y [resultados](RESULTADOS_FASE2.md).

El detalle y las decisiones de reuso están en [auditoría inicial](AUDITORIA_INICIAL.md).

## Principios del producto

1. Seguridad vial y comprensión preceden puntuación, colección o competición.
2. Cada elemento local se marca **verificado**, **aproximado** o **simulado**;
   las tres categorías no se mezclan en la interfaz ni en la base de datos.
3. Se conserva la jugabilidad existente hasta que una sustitución tenga
   equivalente educativo, cobertura de pruebas y aprobación.
4. La interfaz reduce carga visual y cognitiva durante la conducción; el
   contenido denso se ofrece antes, durante una pausa o al terminar.
5. Los sistemas paralelos conservan una función académica medible, separada
   de la autoridad de la simulación de conducción hasta que exista paridad.
6. Fuentes, licencias, fecha, transformación y revisión quedan en manifiestos
   auditables.

## Fases posteriores sugeridas y puertas de salida

| Orden sugerido | Entrega | Condición para avanzar |
| --- | --- | --- |
| 1. Fundaciones | Contrato de producto, glosario de confianza geográfica, sistema visual y formatos de datos aprobados | Validación de alcance y responsable de revisar normas/localidad |
| 2. Validación geográfica | Fuentes y licencias inventariadas; tres corredores corroborados; nodos, sentidos y vacíos revisados | No quedan intersecciones o límites críticos inventados; rutas y atribución aprobadas |
| 3. Vertical slice | Una zona pequeña de práctica con vía, señal y situación de conducción | Navegación, colisiones y evaluación cubiertas; la escena está etiquetada según evidencia |
| 4. Aprendizaje y evaluación | Lecciones, teoría y práctica; rúbrica de evaluación versionada | Contenido revisado por una persona competente; criterios reproducibles y accesibles |
| 5. Tráfico y simulación | Vehículos, peatones, motos y reglas de interacción; ejecución local de referencia | Paridad secuencial/OpenMP/MPI donde aplique y latencia segura demostrada |
| 6. Tres escenarios | Ruta 9, Mercado Petrolero y Centro de Yacuiba integrados por zonas | Cada segmento conserva procedencia, licencia, revisión y cobertura QA |
| 7. Integración y entrega | Rendimiento, accesibilidad, multijugador educativo, operación y documentación | Criterios de aceptación acordados; no se mezclan resultados experimentales con conducción real |

Las fases son una propuesta de dependencia, no autorización para iniciarlas.

## Decisiones de arquitectura

- Añadir un dominio de simulación independiente de Three.js: escenarios,
  coordenadas locales, grafo vial, agentes, reglas versionadas, eventos y
  evaluación. Las entidades visuales solo consumen ese estado.
- Mantener la aplicación actual y hacer migraciones por módulo, detrás de
  contratos que permitan probar carrera local, API y WebSocket por separado.
- Mantener una fuente de verdad para sesión: el cliente renderiza y controla
  la interfaz; la autoridad de cada cálculo se define explícitamente (local,
  C++ conectado o experimento de laboratorio).
- Introducir agentes de peatones/motocicletas después de diseñar interfaces y
  reglas de interacción; no forzar los tipos actuales de `Vehicle` a
  representar semánticas diferentes sin contrato y pruebas.
- Mantener la simulación paralela experimental en su laboratorio hasta que
  equivalencia, determinismo operativo y rendimiento sean demostrados en una
  prueba con el escenario real.

Ver [arquitectura propuesta](ARQUITECTURA_PROPUESTA.md) y [sistemas paralelos](ARQUITECTURA_PROPUESTA.md#frontera-de-simulación-y-paralelismo).

## Dirección artística resumida

Reemplazar gradualmente el lenguaje arcade de neón por una interfaz de
aprendizaje profesional y escenas urbanas basadas en referencias comprobadas.
La identidad cromática, edificios, vegetación, texturas y vehículos deben
derivarse de referencias autorizadas de Yacuiba, no de un estereotipo visual
ni de imágenes generadas presentadas como fotografías. La propuesta completa
está en [dirección artística](DIRECCION_ARTISTICA.md); sus criterios se
recogen en `.agents/skills/conducir-yacuiba-design/SKILL.md`.

## Geografía y rutas

Los tres nombres y extremos iniciales vienen del encargo: Ruta 9 desde la
Rotonda Los Libertadores hacia Campo Pajoso; corredor hacia Mercado Petrolero;
y entorno de Plaza 12 de Agosto. No se verificaron trazados, longitudes,
sentidos, accesos, semáforos ni monumentos. Los 2–3 km de Ruta 9 son una
hipótesis de alcance para validar, no una medición. Ver [plan de rutas](PLAN_RUTAS_YACUIBA.md)
y [estrategia geográfica](ESTRATEGIA_GEOGRAFICA.md).

## Validación de estabilización/Fase 1

- Frontend: 50 casos (49 originales + 1 regresión) aprobados; build Vite
  aprobado; Playwright 1/1 aprobado en la base disponible.
- Backend API/WebSocket: 11 aprobados, 1 omitido por no existir puente
  compilado en la ruta de desarrollo habitual.
- C++ en `/tmp`: se compiló el puente, OpenMP y pruebas secuenciales; CTest
  aprobado. MPI no estaba disponible, Docker no se levantó.
- La prueba Playwright de la estabilización simula `/api/health`; por tanto es
  un smoke test de UI/WebGL, no una integración frontend-backend. Detalles y
   comandos reproducibles: [validación Playwright](VALIDACION_PLAYWRIGHT.md).

## Validación Fase 2

- 59 casos unitarios frontend aprobados; compilación Vite aprobada.
- Tres specs Playwright Chromium aprobados (12 capturas y flujos de arcade y
  conducción). `/api/health` está simulado en Playwright. Se documenta el
  aviso Three.js `PCFSoftShadowMap`; no hubo errores críticos.
- No se alteraron benchmarks históricos. Imágenes en
  `frontend/artifacts/playwright/phase2/`.
- La Fase 3 se ejecutó parcialmente: la base geográfica y el preview Ruta 9
  existen; las rutas del Mercado y Centro no se abren como recorridos. Ver
  [resultados Fase 3](RESULTADOS_FASE3.md).

## Riesgos principales

1. Atribuir precisión geográfica o legal a datos incompletos.
2. Acoplar la lógica de carretera a las curvas y al paso de render actual.
3. Hacer que una respuesta de red o MPI afecte dirección, frenado o evaluación
   de una sesión activa.
4. Incrementar agentes/draw calls sin presupuestos, streaming o mediciones.
5. Tratar progresión/economía local como verificación antifraude o certificación.
6. Licencias incompatibles de datos, imágenes, señalética o modelos.
7. Regresión de multijugador, física C++ o cluster al cambiar el contrato del
   vehículo.

## Índice de entregables de Fase 0

- [Implementación Fase 1](FASE1_IMPLEMENTACION.md)
- [Arquitectura del simulador](ARQUITECTURA_SIMULADOR.md)
- [Controles urbanos](CONTROLES_CONDUCCION.md)
- [Contrato de rutas](CONTRATO_DATOS_RUTAS.md)
- [Sesiones](SISTEMA_SESIONES.md)
- [Resultados Fase 1](RESULTADOS_FASE1.md)

- [Auditoría inicial](AUDITORIA_INICIAL.md)
- [Dirección artística](DIRECCION_ARTISTICA.md)
- [Arquitectura propuesta](ARQUITECTURA_PROPUESTA.md)
- [Plan de rutas](PLAN_RUTAS_YACUIBA.md)
- [Estrategia geográfica](ESTRATEGIA_GEOGRAFICA.md)
- [Validación Playwright](VALIDACION_PLAYWRIGHT.md)
- [Progreso](PROGRESO_CONDUCIR_YACUIBA.md)
# Addenda al plan maestro — fase 3

La Fase 3 estableció la base de datos, sin dar por terminadas las rutas. Ruta 9 es un preview geográfico conducible de 300 m; Centro es una zona con datos; el pin del usuario para Mercado está cubierto por el recorte y próximo al polígono OSM 628810849, pero la identidad actual no queda confirmada. La Megafase A está autorizada; su progreso verificable y los siguientes pasos están en `ESTADO_EJECUCION.md`. Mantener atribución OSM/ODbL y separar hechos, aproximaciones y contenido sintético. Ver `FASE3_IMPLEMENTACION.md` y `RESULTADOS_FASE3.md`.
