# Sprint J.3.7 — limpieza de interfaces y navegación

## Alcance y auditoría

Se mantuvo el menú `welcome` aprobado como único destino de inicio. La guía J.3.2 y las prácticas ya existían en el proyecto, pero sus pantallas educativas antiguas eran destinos de navegación activos; por eso se retiraron de la navegación, no se borraron sus datos ni sus módulos de evaluación.

| Requisito | Estado antes del sprint | Acción |
|---|---|---|
| Menú original con automóvil verde | YA IMPLEMENTADO Y FUNCIONAL | Conservado como inicio único. |
| Selector de las tres rutas OSM | YA IMPLEMENTADO Y FUNCIONAL | Conservado; se quitó el enlace intermedio a la Escuela. |
| Práctica técnica sintética y sus 13 modalidades | IMPLEMENTADO CON DEFECTOS DE NAVEGACIÓN | Acceso directo desde el menú; se conservan escenarios, controles, HUD, instructor y sesión. |
| Examen teórico preparado y desactivado | YA IMPLEMENTADO Y FUNCIONAL | Conservado; se mantiene deshabilitado y no se altera el banco. |
| Pantalla “Formación vial en un solo lugar” | IMPLEMENTADO CON DEFECTOS | Fuera del mapa de pantallas renderizables y navegación activa. |
| Antigua pantalla “Escuela de conducción” | IMPLEMENTADO CON DEFECTOS | Retirada como destino; ESTUDIAR abre una entrada exclusiva “Guía de estudio · En preparación”. |
| Selector de actividades educativas antiguo | IMPLEMENTADO CON DEFECTOS | No se usa como paso intermedio; las modalidades siguen en el selector técnico actual. |
| Configuración y modo arcade | YA IMPLEMENTADOS Y FUNCIONALES | Conservados en el menú y con preferencias persistentes. |
| Retorno INICIO y salida activa | IMPLEMENTADO CON DEFECTOS | Los destinos educativos vuelven a `welcome`; una sesión activa pide confirmación antes de salir. |
| Protección del historial al salir de preparación | IMPLEMENTADO CON DEFECTOS | El desmontaje solo registra abandono para una sesión que llegó a conducción o pausa. |

## Cambios

- `frontend/src/components/screens.js`: botón de práctica técnica directa, página de entrada de guía, accesos INICIO, rótulos del menú y mapa runtime sin pantallas obsoletas.
- `frontend/src/styles/education-ui.css`: el menú conserva el centrado cuando cabe y alinea de forma segura desde arriba cuando el contenido desborda, evitando recortar su rótulo verde.
- `frontend/src/main.js`: alias de navegación heredada redirigidos al menú o al destino equivalente; no se monta la interfaz antigua de estudio. El selector técnico enlaza cada modalidad con el contexto de evaluación existente sin aprobarla automáticamente.
- `frontend/src/app/UrbanPracticeController.js`: salida confirmada durante conducción y registro de abandono limitado a sesiones que sí comenzaron. Salir desde preparación ya no agrega un intento ficticio al historial.
- `frontend/e2e/`: recorridos actualizados para la navegación actual y nueva cobertura de J.3.7, persistencia, modalidades, destinos y sesión técnica.

Se conservan el progreso de estudio, historial educativo, evaluaciones, reglas de desbloqueo y código reutilizable. No se modificaron preguntas ni el banco teórico, OSM, física, audio, tráfico, peatones, backend o módulos C++/OpenMP/MPI.

## Evidencia visual

Capturas de Playwright Chromium/SwiftShader en `frontend/artifacts/playwright/sprint_j3_7/run-1795803023765/`:

- `01-menu-principal.png`
- `02-guia-preparada.png`
- `03-examen-teorico-preparado.png`
- `04-selector-rutas.png`
- `05-practica-tecnica-lista.png`
- `06-practica-en-conduccion.png`

Captura de apertura directa en Firefox: `frontend/artifacts/playwright/sprint_j3_7/firefox-menu-final.png`.

La captura del menú permite comparar la identidad del vehículo, carretera, título y tarjetas con el menú original conservado. Playwright/Chromium valida recorridos; la captura Firefox confirma además la apertura de la página en ese navegador. No se midió GPU física.

## Validación

- `npm test`: **26/26** aprobadas.
- `npm run build`: aprobado; Vite informa del chunk inicial de 849,97 kB minificado (223,92 kB gzip), por encima del umbral de aviso de 500 kB.
- `npm run test:e2e`: **27/27** aprobadas en 24,5 minutos. La corrida final se hizo después de corregir el registro de una sesión que no había comenzado y estabilizar la navegación de la prueba responsive. Los E2E enfocados también aprobaron (2/2).
- `git diff --check`: aprobado.
- Vite persistente responde HTTP 200 en `http://localhost:5174`; configuración `port: 5174`, `strictPort: true`, un listener del proyecto. Playwright reutilizó ese servidor.

La cobertura global conserva regresiones de rutas OSM, audio, HUD, maniobras, estacionamiento, conos y sesión de conducción, además del caso nuevo J.3.7.

## Límites

Esta fase solo prepara la entrada de la nueva guía; no la implementa. El examen teórico continúa desactivado. Playwright corre con Chromium/SwiftShader y no sustituye una comprobación visual manual en Firefox ni la validación de rendimiento en Intel Iris Plus. B.5 permanece **POSPUESTA**; no se inicia J.3.8 ni B.8.
