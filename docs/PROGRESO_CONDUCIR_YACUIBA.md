# Progreso — CONDUCIR YACUIBA 3D

## Estado actual — Fase 2

**Fases 0, 1 y 2 completadas en el alcance autorizado.** Fase 2 añade
identidad e interfaz educativa, manteniendo las pantallas arcade y el motor.
Rutas geográficas, lecciones y evaluaciones siguen sin contenido verificado.
No se ha iniciado la Fase 3; se espera autorización del usuario.

La validación actual incluye 59 casos frontend, build Vite y tres specs de
Playwright con capturas en `frontend/artifacts/playwright/phase2/`. Detalle:
[implementación](FASE2_IMPLEMENTACION.md), [auditoría visual](AUDITORIA_VISUAL_FASE2.md),
[resultados](RESULTADOS_FASE2.md).

## Estado de Fase 1

**Fase 0 completada; Fase 1 implementada y validada en su alcance base.** Se
añadió un vertical slice urbano aislado de las carreras y servicios previos.

## Estado real a fecha de entrega

- Código ejecutable conserva NEON RUSH y añade una pantalla prototipo de
  conducción urbana. No existe escenario geográfico de Yacuiba, geometría
  verificada ni instructor/examen vial.
- Permanecen tres pistas arcade sintéticas. Las tres rutas nombradas en el
  encargo están en propuesta, con trazados aún no verificados.
- Se conservan C++17, OpenMP, MPI, Docker, API HTTP, WebSocket y benchmarks.
- Frontend: 59 tests declarados, build Vite y 2 pruebas Playwright pasan;
  Playwright usa mock de `/api/health` y no acredita integración HTTP real.
- Servicio backend: 12 pruebas pasan con `NEON_RUSH_API_BRIDGE` apuntando al
  build temporal, incluida integración real C++ y OpenMP. CTest 1/1. OpenMP
  disponible; MPI no disponible en este host. Docker no se inició.
- Skill local Impeccable: instrucciones y referencias leídas sin depender de
  inicio web. No había engine binario local en `scripts/bin` ni en ruta global
  examinada; no se lanzó el wrapper porque podría descargar un binario.
  Dirección propuesta con documentación local, no con una ejecución de su
  motor.
- Skills locales: había nueve directorios preexistentes aunque el estado de
  partida decía ocho. `learn-taste` se consultó localmente para la Fase 2; no
  se instaló, no se invocó herramienta externa ni se persistió una preferencia
  global. La skill nueva del proyecto eleva el total presente a diez.

## Entregables

- [Implementación Fase 1](FASE1_IMPLEMENTACION.md)
- [Arquitectura del simulador](ARQUITECTURA_SIMULADOR.md)
- [Controles](CONTROLES_CONDUCCION.md)
- [Contrato de rutas](CONTRATO_DATOS_RUTAS.md)
- [Sistema de sesiones](SISTEMA_SESIONES.md)
- [Resultados y límites](RESULTADOS_FASE1.md)

- `.agents/skills/conducir-yacuiba-design/SKILL.md`
- `docs/CONDUCIR_YACUIBA_PLAN_MAESTRO.md`
- `docs/AUDITORIA_INICIAL.md`
- `docs/DIRECCION_ARTISTICA.md`
- `docs/ARQUITECTURA_PROPUESTA.md`
- `docs/PLAN_RUTAS_YACUIBA.md`
- `docs/ESTRATEGIA_GEOGRAFICA.md`
- `docs/VALIDACION_PLAYWRIGHT.md`
- `docs/PROGRESO_CONDUCIR_YACUIBA.md`

No se editaron módulos de gameplay, rutas, vehículos, benchmarks ni código
de simulación como parte de Fase 0.

## Siguientes decisiones antes de Fase 3

1. Aceptar o corregir la secuencia de fases del plan maestro.
2. Designar revisión local/geográfica y revisión competente de normas viales.
3. Definir fuentes permitidas, licencia de distribución y alcance offline.
4. Aprobar un conjunto de fotos/referencias de Yacuiba y presupuesto de
   calidad/target hardware.
5. Autorizar la siguiente fase después de resolver los anteriores.

La Fase 2 queda detenida aquí según lo solicitado. No se inició la Fase 3.

## Actualización Megafase B.4 — 2026-11-24

**Estado B.4: PARCIAL; no es evaluación oficial.** Se leyó `~/Descargas/Guía de Estudio para Conducir.pdf` (3 páginas) y se creó trazabilidad a D.L. 10135/Ley 3988, R.S. 187444, Ley 165 y señalización. La guía extiende 20 km/h a todas las calles, atribuye 10 km/h a hospitales y afirma prioridad absoluta dentro de rotondas; esos puntos requieren matiz frente a los textos consultados y se documentaron.

Hay un motor inicial con límite desconocido por defecto, observaciones deduplicadas, instructor con throttling, puntuación de juego no oficial e interacción real con un PARE solo en el entorno sintético. Los sistemas de semáforos B.2 y peatones B.3 se reutilizan y permanecen simulados. No hay ubicación geográfica verificada de señales ni límites en las rutas.

Validación final: `frontend/npm test` 16/16; build aprobado con aviso del bundle de 848,31 kB; Playwright 5/5, incluyendo recorrido correcto y omitido de PARE, reinicio y las tres zonas. Capturas nuevas en `frontend/artifacts/playwright/phase_b_4/education-1795567722135/` y `frontend/artifacts/playwright/phase_b_4/routes-1795567570023/`. SwiftShader dio 2–5 FPS (no es medición de Iris Plus). CEDA, estacionamiento, evaluación de giros/rotondas, catálogo oficial completo, persistencia educativa y modos de aprendizaje/examen siguen pendientes. Informe: [MEGAFASE_B4_NORMATIVA_VIAL.md](MEGAFASE_B4_NORMATIVA_VIAL.md) y [resultados](RESULTADOS_MEGAFASE_B4.md). No se inició B.5 ni B.6.

## Actualización Megafase A — 2026-11-23

El usuario autorizó ejecutar las Fases 4, 5 y 6 conjuntamente. La Fase 3 real dejó una vista previa de Ruta 9 de 300 m, los extractos de Mercado y Centro y diez GLB genéricos. La nueva auditoría confirmó que el pin aportado del Mercado cae dentro del polígono OSM 628810849 “Mercado Campesino” (último cambio 2018), pero no confirma que sea el Mercado Barrio Petrolero actual. El catálogo conserva por ello Mercado como pendiente y Centro como área obtenida sin ruta.

Validación actual: geografía válida (0 errores); Python 4/4; frontend 9 suites aprobadas; build aprobado con aviso del chunk de 840.70 kB; Playwright 4/4 con el backend local activo. Solo Ruta 9 tiene vista geográfica conducible. La Megafase A sigue parcial; las tres rutas no están completas. Ver [estado de ejecución](ESTADO_EJECUCION.md) y [resultados](RESULTADOS_MEGAFASE_A.md).
# Addenda Fase 3 — cierre parcial

Integración inicial hecha: Ruta 9 preview separada de práctica sintética, minimapa OSM, construcción procedural y diez GLB genéricos. Rutas Mercado y Centro no se abren como conducción. QGIS/GeoPackage y scripts reproducibles añadidos. La fase queda parcial por ubicación Mercado pendiente, falta de campo, terreno plano y validación física. Resultados, comandos y pruebas se enumeran en `RESULTADOS_FASE3.md`.

### B.4.4 — Escuela de conducción
Implementada de forma parcial: menú con Fundamentos, Circulación urbana, Estacionamiento y práctica integral; resultados educativos locales e historial; desbloqueo por puntuación interna; repetición de ejercicios y transición entre escenas. El usuario debe conducir cada etapa. El E2E completo de las seis etapas queda pendiente y no se presenta como aprobado oficial. Informe: docs/MEGAFASE_B4_4_ESCUELA_CONDUCCION.md.

Validación del sprint B.4.4: unitarias 19/19; build aprobado; E2E del sprint 3/3; batería E2E global no limpia (8/15 en la corrida completa anterior, con problemas de geografía, giro derecho y paralelo pendientes). La evaluación integral de seis escenas aún no se cubrió completa. Estado del sprint: PARCIAL.

### Megafase B.6 — audio urbano y del vehículo (2026-11-25)

Se integró audio Web Audio sintetizado al motor de conducción, tráfico autónomo y ambiente de las tres zonas; configuración persistente, volumen independiente y activación explícita resuelven restricciones de autoplay. Se conservó el AudioManager del arcade. Informe: `docs/MEGAFASE_B6_AUDIO_URBANO.md`; capturas: `frontend/artifacts/playwright/phase_b_6/run-1795627307661/`. Pruebas unitarias 22/22, build aprobado y E2E B.6 enfocado 1/1. La suite global fue 18/20: aprobaron audio y tres rutas; dos escenarios de batería educativa no entraron en su margen de posición bajo la carga global, aunque batería pasó aislada. La validación manual de salida física y de rendimiento Iris Plus está pendiente; B.6 queda PARCIAL. B.5 permanece pospuesta.

### Sprint B.6.1 — estabilización E2E (2026-11-25)

Los dos fallos globales de batería venían del desacople entre sleeps de pared y RAF variable de Chromium/SwiftShader. Ambas pruebas ahora utilizan el reloj fijo DEV del simulador mientras mantienen controles de teclado reales y esperan estados medidos; no se alteraron física, márgenes ni criterios. Las dos pruebas enfocadas aprobaron; `npm test` 22/22, build aprobado y `npm run test:e2e` **20/20** en 10,9 min; `git diff --check` aprobado. La calidad audible requiere escucha física. B.5 sigue pospuesta. Ver `docs/MEGAFASE_B6_1_ESTABILIZACION.md`.

### Megafase B.7 — computación paralela (2026-11-25)

Se auditó y ejecutó la integración existente: motor C++17 secuencial/OpenMP, puente HTTP y clúster MPI Docker de tres nodos. Sin cambios a conducción, física, OSM, audio, escuela o código de simulación. Antes/después: 22/22 unitarias, build, E2E 20/20 (13,3 min en la validación final), servicio nativo 8/8, CTest host 1/1; Docker MPI CTest 4/4, comprobaciones de tres nodos y aserciones distribuidas 5/5; `git diff --check` limpio. Para 2.000 vehículos × 100 pasos, OpenMP 4 hilos dio 1,67×, MPI dio 1,26× con 2 procesos y 1,55× con 3; todos conservaron pares de colisión y paridad de estado (con tolerancia de suma distribuida). Los nodos eran contenedores co-localizados, por lo que el dato no representa una LAN ni producción. Informe con comandos, mediciones, decisión de no usar MPI por frame y limitaciones: `docs/MEGAFASE_B7_COMPUTACION_PARALELA.md`. B.5 permanece **POSPUESTA**; no se inicia B.8.

### Sprint J.1 — conducción urbana (2026-11-26)

**Estado: PARCIAL.** Se conservó y reutilizó la arquitectura de motor, transmisión, OSM, `DrivingRuleEngine`, `PlayerTrafficRules`, `SignalController`, tráfico, peatones, escuela, audio y HUD. Se corrigió la accesibilidad de R/D, minimapa fijo y reducido, falta de aviso de próxima maniobra, prioridad de mensajes y rechazo silencioso del corredor geográfico. El GPS ahora sigue o muestra toda la misma ruta métrica y permite expandirse; las indicaciones salen de la polilínea; recuperación solo aparece tras atasco reiterado y requiere petición explícita a un waypoint seguro comprobado. Los postes de semáforos simulados se alejaron visualmente del borde estimado sin mover OSM ni la línea de detención.

`npm test` 24/24; build aprobado (829,88 kB inicial, aviso >500 kB); `npm run test:e2e` 23/23 en 21,0 min; `git diff --check` aprobado. E2E valida reversa con giro en las tres rutas, rechazo de R en marcha, seguimiento/vista general/expansión del mapa, guía, recuperación real, semáforos sincronizados y regresiones anteriores. Capturas: `frontend/artifacts/playwright/render-session-1795709132133/` y `frontend/artifacts/playwright/sprint_j_1/run-1795710110713/`. Informe con clasificación requisito por requisito y limitaciones: `docs/SPRINT_J1_JUGABILIDAD_CONDUCCION.md`.

Limitaciones para cerrar J.1: falta prueba automatizada/visual con Firefox (Playwright usa Chromium/SwiftShader), la imagen de referencia descrita no venía adjunta como archivo, anchos OSM son estimados, falta medición en Intel Iris Plus y revisión de campo de poste/señalización/escala. Señales siguen simuladas, no se declaran normativas ni reales. No se alteraron datos OSM, menú aprobado, física ni componentes C++/OpenMP/MPI. B.5 permanece **POSPUESTA**; B.8 y Megafase C no se iniciaron.

### Sprint J.2 — controles y pruebas de maniobra (2026-11-26)

**Estado: PARCIAL.** S/↓ frena y permite reversa tras detenerse; Espacio es freno de servicio y P el freno de estacionamiento. La dirección es progresiva y la prueba cerrada confirmó continuidad por las tres rutas OSM. Se añadieron estacionamiento con conos en batería/paralelo/reversa, slalom, precisión, choques SAT, dos oportunidades e historial con migración local v1→v2. El E2E nuevo comprobó por controles reales el contacto, bloqueo, reintento, reprobación e historial. Validación final: `npm test` **24/24**; build aprobado (chunk principal 834,16 kB, aviso >500 kB); E2E global **25/25 en 29,0 min**; `git diff --check` limpio; `localhost:5174` HTTP 200. La regresión de framebuffer/render pasó en las tres rutas tras quitar capturas redundantes y ampliar timeout. Siguen pendientes E2E de aprobación sin contacto para los tres estacionamientos con conos, slalom y precisión, además de aprobación al primer/segundo intento con persistencia tras recarga y verificación física en Firefox/Iris Plus; no se marca como completado. Evidencia J.2: `frontend/artifacts/playwright/sprint_j_2/run-1795730884553/`. Informe: `docs/SPRINT_J2_CONTROLES_Y_PRUEBAS_MANIOBRA.md`.

### Sprint J.3.1 — organización educativa (2026-11-26)

**COMPLETADO en alcance de navegación y estructura.** El menú conserva su identidad aprobada y expone accesos directos a Estudiar, Examen teórico y Examen práctico. Escuela, lecciones, progreso, evaluación integral J.2, selector y miniaturas de rutas OSM y sesiones geográficas se reutilizan. El banco de 60 preguntas aún no está integrado: la pantalla lo informa y mantiene deshabilitado el inicio, sin preguntas ficticias. Se corrigió el botón de regreso desde rutas y se mantuvo accesible la práctica técnica sintética.

Validación: unitarias 24/24; build aprobado (839,05 kB chunk inicial minificado, 219,47 kB gzip, aviso Vite >500 kB); E2E global 26/26 en 22,4 min; `git diff --check` aprobado; `localhost:5174` HTTP 200. Evidencia: `frontend/artifacts/playwright/sprint_j3_1/run-1795735670824/`. Informe: `docs/SPRINT_J3_1_ORGANIZACION_EDUCATIVA.md`. El examen teórico definitivo queda pendiente de J.3.3; no se inició J.3.2 ni B.8. B.5 continúa POSPUESTA.
### Sprint J.3.2 — guía de estudio interactiva (2026-11-26)

**COMPLETADO según los criterios funcionales automatizados de J.3.2.** Se revisaron visualmente las 57 páginas escaneadas de `Archivoguia.pdf`, se identificaron preguntas originales sin crear el banco, y se integraron cinco módulos/nueve lecciones en la Escuela ya existente. Cada tema enlaza sus páginas; se distinguen contenido del documento y contraste normativo, y las señales se presentan con esquemas educativos no oficiales por falta de legibilidad/licencia verificable en las fotografías. El progreso persistente diferencia consultada y estudiada mediante acción explícita. Se conservaron prácticas, rutas y menú; el examen teórico permanece pendiente y desactivado.

Validación: `npm test` **25/25**; build aprobado (862,28 kB minificado / 228,00 kB gzip, advertencia Vite por >500 kB); E2E focal **1/1 en 40,4 s**; suite global **27/27 en 23,2 min**; `git diff --check` aprobado. Una E2E J.3.1 que comprobaba las tarjetas temáticas antiguas se actualizó para verificar el catálogo interactivo actual; repetición global completa aprobada. El servidor activo del proyecto permanece en `http://localhost:5174`, con `--strictPort`, HTTP 200. Capturas (11): `frontend/artifacts/playwright/sprint_j3_2/run-1795746876635/`. Informe: [SPRINT_J3_2_MATERIAL_ESTUDIO.md](SPRINT_J3_2_MATERIAL_ESTUDIO.md).

Limitaciones: algunas preguntas, imágenes y respuestas de `Archivoguia.pdf` no son legibles; no se extrapolan sanciones ni se presentan valores legales antiguos como vigentes. Faltan contrastes normativos actuales más específicos. Los esquemas de señales son conceptuales; no se reutilizó material gráfico de licencia incierta. E2E es Chromium/SwiftShader; no equivale a inspección de Firefox o GPU Iris Plus. Banco de 60 preguntas/examen teórico se mantiene para J.3.3; no se inicia esa sprint. B.5 sigue **POSPUESTA** y B.8 no se inicia.

### Sprint J.3.3 — banco teórico (2026-11-27)

**PARCIAL: 23 registros de 60; 20 preguntas verificadas y elegibles, 3 pendientes y excluidas.** Se reutiliza `Archivoguia.pdf` y cada pregunta se relaciona con una lección existente. Se prepararon utilidades puras para seleccionar 20 sin duplicados, mezclar alternativas, conservar la clave y puntuar 5 puntos por respuesta con el umbral interno 16/20. La interfaz del examen sigue desactivada. No se añadieron preguntas genéricas para completar la cifra: conceptos borrosos y afirmaciones jurídicas no confirmadas se excluyeron. Validación final: `npm test` 26/26; build aprobado con aviso de bundle grande; E2E 27/27 (23,6 min); `git diff --check` aprobado; servidor 5174 respondió HTTP 200. Informes: `docs/SPRINT_J3_3_BANCO_60_PREGUNTAS.md` y `docs/BANCO_PREGUNTAS_EXAMEN_TEORICO.md`. B.5 permanece **POSPUESTA**; no se inició J.3.4 ni B.8.

### Sprint J.3.3A — ampliación del banco (2026-11-27)

**PARCIAL: 26 registros; 22 elegibles y 4 pendientes/excluidos.** Se preservaron los 23 IDs existentes. Se agregaron dos preguntas verificables de lectura no normativa de Archivoguia.pdf (págs. 8 y 13) y una pregunta complementaria oficial de Ley 165, art. 190.I(g), pendiente de consolidación normativa. El validador representa fuentes oficiales con organismo, fecha y artículo, sin adjudicarles páginas; las pendientes siguen fuera del examen. El total sube de 20 a 22 elegibles, debajo de la meta de 40 por falta de otros contenidos legibles no repetitivos y de fuentes normativas cuya vigencia consolidada pudiera comprobarse. Validación: `npm test` **26/26**; build aprobado (862,28 kB minificado / 228,00 kB gzip, aviso de chunk >500 kB); E2E **27/27 en 23,8 min**; `git diff --check` aprobado; Vite de este proyecto en `localhost:5174` respondió HTTP 200 y se reutilizó sin instancia adicional. Informe: `docs/SPRINT_J3_3A_AMPLIACION_BANCO.md`. B.5 continúa **POSPUESTA**; no se inicia J.3.3B, J.3.4 ni B.8.

### Sprint J.3.3B — investigación de fuentes y ampliación (2026-11-27)

**PARCIAL: 27 registros; 23 preguntas elegibles y 4 pendientes/excluidas.** Se preservaron los 26 registros y se añadió TEO-027 con una estadística histórica de OBSCD sobre fallecidos por atropello (datos nacionales 2019–2024), junto con una explicación contextual enlazada a la lección existente de cruce peatonal. La fuente es un informe estadístico oficial, no una regla de tránsito. TEO-026 se cotejó con la copia ATT de Ley 165 actualizada a noviembre de 2019; continúa pendiente porque no se comprobó su actualización posterior. El enlace institucional localizado para el Manual ABC de Dispositivos de Control de Tránsito da 404, por lo que no se usó contenido técnico de copias secundarias para crear preguntas activas. Informe: `docs/SPRINT_J3_3B_FUENTES_ADICIONALES.md`; se actualizó la matriz normativa y el catálogo. Validación final: `npm test` **26/26**; `npm run build` aprobado (863,04 kB minificado / 228,31 kB gzip; persiste el aviso de Vite por bundle >500 kB); `npm run test:e2e` **27/27 en 24,3 min**; `git diff --check` aprobado. Vite persistente de este proyecto continúa en `http://localhost:5174` con `strictPort: true` y Playwright reutilizó la instancia. La batería no certifica vigencia legal. B.5 sigue **POSPUESTA**; no se inicia J.3.4 ni B.8.

### Sprint J.3.7 — limpieza de interfaces y navegación (2026-11-27)

**COMPLETADO.** El menú aprobado es el único inicio. Se retiraron de navegación activa la pantalla “Formación vial en un solo lugar”, la antigua Escuela y su selector de actividades; progreso, historial, lecciones y evaluación siguen preservados. ESTUDIAR abre una entrada independiente “Guía de estudio · En preparación”, el examen teórico sigue preparado/desactivado sin modificar preguntas, EXAMEN PRÁCTICO mantiene las tres rutas, y el botón de práctica técnica accede directamente al simulador existente y sus 13 modalidades. Configuración, arcade, retorno INICIO y confirmación de salida activa se conservaron. Se corrigió un guardado espurio: desmontar una sesión que nunca inició ya no crea un intento abandonado.

Pruebas: `npm test` 26/26; build aprobado (849,97 kB minificado / 223,93 kB gzip, aviso Vite por >500 kB); E2E global 27/27 en 24,5 min; dos E2E focales 2/2; `git diff --check` limpio. `http://localhost:5174` responde HTTP 200, `strictPort: true`, un solo listener. Capturas de recorrido: `frontend/artifacts/playwright/sprint_j3_7/run-1795803023765/`; Firefox: `frontend/artifacts/playwright/sprint_j3_7/firefox-menu-final.png`. Informe: `docs/SPRINT_J3_7_LIMPIEZA_NAVEGACION.md`. B.5 sigue **POSPUESTA**; no se inició J.3.8 ni B.8.

### Sprint J.3.8 — guía de estudio (2026-11-27)

**COMPLETADO.** ESTUDIAR presenta diez capítulos con explicaciones reales y referencias a las páginas de la guía educativa de 14 páginas. Se advierte cuando una regla, cifra, sanción o imagen requiere verificación; no se recuperaron la Escuela antigua ni los ejercicios. El progreso local diferencia consulta de estudio explícito y conserva IDs/historial previos. Las imágenes pendientes se inventariaron en `docs/IMAGENES_SENALES_PENDIENTES.md`.

Validación: unitarias **27/27**; build aprobado con aviso de Vite por chunk >500 kB; E2E **28/28 en 24,5 min**; `git diff --check` limpio. El recorrido Playwright comprobó persistencia al recargar, retorno a INICIO, tres rutas prácticas y 13 modalidades técnicas sin cambiar el almacenamiento del banco. Capturas (ocho): `frontend/artifacts/playwright/sprint_j3_8/run-1795807079061/`. Vite de este proyecto continúa en `http://localhost:5174`, HTTP 200, `strictPort`, listener único. Informe: `docs/SPRINT_J3_8_GUIA_ESTUDIO.md`. Las imágenes oficiales esperan fuentes legibles y aporte; el contenido jurídico histórico del PDF no certifica vigencia. J.3.9 queda pendiente; B.5 permanece **POSPUESTA** y B.8 no se inicia.

### Sprint J.3.9 — imágenes y señalización (2026-11-27)

**PARCIAL.** Se revisaron las seis páginas de `senales_de_transito_2.pdf` y se contrastaron cinco temas con el Manual Interamericano citado por el Código consultado. Para evitar publicar imágenes de procedencia/licencia inciertas, se crearon cinco SVG originales: P-1b, P-31, R-7, semáforo vehicular y doble línea central. La guía marca con claridad que son ilustraciones educativas y que su aplicación urbana local requiere confirmación. El raster de aeropuerto no se incorporó; difiere de la referencia I-21 y su licencia es desconocida. La lámina de gestos del agente sigue ausente y se conserva explicación textual cautelosa.

Sin cambios al menú, capítulos, banco/examen pendiente, progreso, rutas ni 13 prácticas. Validación: `npm test` 27/27; build aprobado (877,49 kB minificado, aviso de bundle grande); `npm run test:e2e` 28/28 en 21,5 min; test focal adicional 1/1; `git diff --check` aprobado. Capturas por recurso y del capítulo completo: `frontend/artifacts/playwright/sprint_j3_9/run-1795813214558/`. Puerto 5174 conservado. Informe: `docs/SPRINT_J3_9_SENALIZACION_VISUAL.md`; matriz: `docs/IMAGENES_SENALES_PENDIENTES.md`. B.5 continúa pospuesta; no se inicia B.8 ni otra fase.
# Sprint J.3.10 — examen teórico y banco de preguntas (2026-11-27)

**Examen interactivo COMPLETADO; banco activo COMPLETADO en alcance documental.** Se integraron 40 preguntas nuevas revisadas con las 20 preguntas legadas que ya eran elegibles. El JSON propuesto se mantuvo inalterado; 15 propuestas se documentan como duplicadas y cinco quedan pendientes. Se preservan los 27 IDs anteriores (20 activos, 3 archivados por duplicación y 4 pendientes). Total: 60 preguntas activas únicas y elegibles; nueve pendientes/excluidas entre propuesta y legado.

El menú aprobado abre el examen con 20 preguntas al azar, opciones barajadas, navegación editable, resultados 5 puntos por respuesta correcta y 80/100 para aprobar, revisión, enlace a capítulo y persistencia local del historial en el progreso educativo existente. La E2E opera con la interfaz real y comprueba aprobación/reprobación, revisión, estudio e historial tras recarga. Las cifras son criterio educativo interno, no certificación oficial. Informe, auditoría y capturas: `docs/SPRINT_J3_10_EXAMEN_60_PREGUNTAS.md` y `frontend/artifacts/playwright/sprint_j3_10/`.

Validación final: `npm test` 27/27 archivos; `npm run build` aprobado (879,49 kB chunk inicial, 233,10 kB gzip; aviso de chunk grande); E2E global 29/29 en 24,1 min y foco J.3.10 aprobado; `git diff --check` aprobado. Firefox 156 completó un intento 20/20 y recuperó su ID y procedencia tras recarga en el historial. Capturas Playwright: `frontend/artifacts/playwright/sprint_j3_10/run-1795820732713/`; Firefox: `frontend/artifacts/playwright/sprint_j3_10/firefox-historial-persistente.png`. Vite existente responde HTTP 200 en `localhost:5174`, `strictPort: true`; no se levantó otra instancia. Las preguntas legales no verificadas siguen excluidas. Se conservaron menú, diez capítulos, progreso, examen práctico, tres rutas y 13 prácticas. B.5 permanece **POSPUESTA**; no se inicia B.8. Sin commit.

---
