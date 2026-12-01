# Sprint UI.1 — replicación del menú HTML

Fecha: 2026-11-25. Estado: **implementado y validado**.

## Resultado

Se integró la composición de `Conducir Yacuiba 3D – Menú interactivo.html` en la pantalla inicial del simulador: paisaje de carretera al atardecer dibujado en Canvas 2D, título extruido con inclinación por puntero, tres tarjetas con iconos e indicadores circulares, automóvil SVG verde con placa YAC 3D, botones y modal oscuro. Se conservaron los textos, jerarquías, paleta y distribución de escritorio; en pantallas estrechas las tarjetas y acciones se disponen verticalmente.

El Canvas y el SVG son decoración exclusiva de la bienvenida. La pantalla de conducción mantiene el renderer Three.js y los vehículos existentes. No se añadió el velocímetro demostrativo del HTML al menú: el HUD de conducción real conserva su telemetría y controles, con tratamiento visual de asfalto/calzada, amarillo vial, verde, bordes y tipografía condensada.

## Integración funcional

- **Aprendizaje guiado:** abre el panel educativo existente, desde el que se entra a Escuela de conducción. Esto conserva el punto de entrada y accesos que ya usan las pantallas existentes.
- **Conducción libre:** abre la selección real de las tres rutas OSM.
- **Evaluación:** abre la secuencia integral de Escuela existente, en sus escenarios educativos actuales.
- **Configuración:** el modal lee y guarda el volumen master en AudioManager, aplica y persiste el perfil de calidad usado por los renderers y guarda la distribución de teclas. Cancelar cierra sin aplicar los cambios del formulario.
- **Controles:** WASD o flechas gobiernan la conducción según la preferencia guardada. La selección de mando aparece deshabilitada porque la conducción educativa todavía no implementa gamepad.
- Los marcadores 30/60/40 se presentan como referencia visual y se aclara que no son límites legales de las rutas.

## Archivos

- `frontend/src/components/MenuRoadBackdrop.js`: Canvas, paralaje, animación y desmontaje de listeners/RAF.
- `frontend/public/brand/menu-car.svg`: automóvil vectorial reproducido desde el HTML de referencia.
- `frontend/src/components/screens.js`: menú, radios de modo y modal.
- `frontend/src/main.js`: navegación de modo, sincronización de preferencias y persistencia real.
- `frontend/src/app/UrbanPracticeController.js`: selección de la distribución de teclas sin alterar el modelo físico.
- `frontend/src/styles/education-ui.css`: estilos fieles del menú, respuesta móvil y adaptación del HUD existente.
- `frontend/index.html`: carga de Barlow/Barlow Condensed, nombre del producto y color del navegador.
- `frontend/e2e/ui1-menu.spec.js`: regresión de menú, configuración, modos y rutas.

No se modificaron OSM, coordenadas, recorridos, colisiones, física, tráfico, peatones, reglas educativas ni los componentes C++/OpenMP/MPI o backend.

## Evidencia y comparación

Capturas nuevas de la ejecución global:

`frontend/artifacts/playwright/ui1-menu-1795663588768/`

- `menu/menu-escritorio.png`, `menu/menu-movil.png`, `menu/configuracion.png` y `menu/seleccion-rutas.png`.
- `menu/referencia-html-original.png` es una captura Chromium directa del HTML adjunto a 1365×900. La comparación confirma el título en el tercio superior, tres tarjetas en una fila, acciones centradas debajo y automóvil al pie; en móvil se conservan título, identidad, marcadores y tarjetas verticales.
- Cada carpeta de ruta contiene preparación, conducción, primera persona y PNG/JSON leídos del framebuffer WebGL. Mercado incluye además pausa. Las capturas registran escenas reales cargadas en el simulador.

## Validación

- `cd frontend && npm test`: **22/22 aprobadas**.
- `cd frontend && npm run build`: **aprobado**. Se conserva la advertencia de Vite por bundle inicial de 826,74 kB (>500 kB).
- `cd frontend && npm run test:e2e`: **22/22 aprobadas en 19,9 min**. Incluye el flujo de configuración y modos, acceso real a las tres rutas, conducción, framebuffer, cambios de cámara y pausa/reanudación en Mercado.
- `git diff --check`: aprobado.

## Limitaciones

Barlow y Barlow Condensed se solicitan al mismo CDN que usa el HTML original. Si el navegador está sin conexión, se aplican las fuentes de reserva de la pila CSS. El mando no está soportado por el controlador educativo, por lo que no se presenta como opción activa. Los marcadores circulares no representan normativa ni límites de velocidad reales.

No se avanzó a B.8. No se creó commit ni se descartaron cambios locales.
