# Sprint UI.2 — conexión del menú interactivo

**Estado: COMPLETADO en navegación funcional automatizada (26-11-2026).** Se mantuvo la composición del menú UI.1; solo se amplió el contenido funcional del diálogo de ajustes y se permitió su desplazamiento en ventanas bajas.

## Causa

El menú UI.1 tenía radios y botones visibles, pero “Comenzar” enviaba Aprendizaje al tablero general y Evaluación iniciaba automáticamente la primera etapa de la secuencia integral. La preferencia de modo no se guardaba. El modal del menú solo exponía volumen maestro, aunque los sistemas existentes ya gestionan volúmenes separados, silencio y calidad.

## Componentes reutilizados

- `screens.js`: las pantallas `educationSchool` y `routes`, las tres tarjetas y el diálogo de ajustes.
- `main.js`: `showScreen`/`renderScreen`, `renderDrivingSchool`, `pendingSchoolLaunch`, `AudioManager`, `applyRendererQuality`, perfil local y preferencias de teclado.
- `UrbanPracticeController` y `GeographicDrivingView`: continúan controlando los ejercicios, sesiones y render geográfico. No se sustituyeron ni recrearon.

## Flujo conectado

- La selección exclusiva de Aprendizaje, Libre o Evaluación se guarda en `conducir-yacuiba-menu-settings` y se restaura al regresar al menú.
- Aprendizaje abre la Escuela existente, con módulos, lecciones, progreso e historial. No lanza una lección hasta que se selecciona.
- Evaluación abre la Escuela existente y desplaza a sus instrucciones de práctica integral. La secuencia comienza solo al pulsar “Iniciar o continuar secuencia”; no se inventa examen ni se simula aprobación.
- Libre abre directamente el selector existente de Ruta 9, Mercado Barrio Petrolero y Centro de Yacuiba. Allí se elige escenario, se prepara y se inicia la sesión real.
- El tablero educativo ofrece “Menú principal”. Desde Escuela, selector, ajustes y conducción se conserva la navegación de retorno ya existente a Inicio/tablero y de ahí al menú. Abandonar una sesión conserva su flujo actual.
- El diálogo usa las preferencias existentes para volumen general, música, efectos, motor, ambiente/tráfico, silencio, calidad gráfica y WASD/flechas. El mando se identifica como no disponible para conducción educativa.
- Las transiciones pasan por el ciclo actual `renderScreen`; el canvas no se manipula desde el HUD. Los E2E confirman framebuffer, draw calls, geometría y visibilidad tras iniciar las tres rutas.

## Cambios

- `frontend/src/main.js`
- `frontend/src/components/screens.js`
- `frontend/src/styles/education-ui.css` (solo desplazamiento del modal para ventanas bajas)
- `frontend/e2e/ui1-menu.spec.js` (flujos UI.2 y capturas)
- E2E históricos de escuela, rutas, simulación y audio ajustados a los destinos reales del menú; los criterios de conducción no se redujeron.

## Validación

- `npm test`: **22/22**.
- `npm run build`: **aprobado**. Vite informa que el chunk inicial minificado de 828,90 kB supera 500 kB; es una advertencia de tamaño preexistente, no error de compilación.
- `npm run test:e2e`: **22/22 aprobadas en 19,2 min**. Incluyó audio en las tres rutas, pantallas, rutas OSM, maniobras, estacionamiento, Escuela, secuencia integral, regresión del renderer y UI.2.
- `git diff --check`: **aprobado**.

## Capturas

Evidencias generadas por Playwright, no imágenes conceptuales:

- Menú escritorio: [menu-escritorio.png](../frontend/artifacts/playwright/ui1-menu-1795696246490/menu/menu-escritorio.png)
- Ajustes: [configuracion.png](../frontend/artifacts/playwright/ui1-menu-1795696246490/menu/configuracion.png)
- Menú móvil: [menu-movil.png](../frontend/artifacts/playwright/ui1-menu-1795696246490/menu/menu-movil.png)
- Selector: [seleccion-rutas.png](../frontend/artifacts/playwright/ui1-menu-1795696246490/menu/seleccion-rutas.png)
- Ruta 9, preparación/conducción/primera persona/framebuffer: [carpeta Ruta 9](../frontend/artifacts/playwright/ui1-menu-1795696246490/ruta-9/)
- Mercado, preparación/conducción/primera persona/pausa/framebuffer: [carpeta Mercado](../frontend/artifacts/playwright/ui1-menu-1795696246490/mercado-petrolero/)
- Centro, preparación/conducción/primera persona/framebuffer: [carpeta Centro](../frontend/artifacts/playwright/ui1-menu-1795696246490/centro-yacuiba/)

La E2E prueba lecturas reales del framebuffer WebGL bajo Chromium/SwiftShader y estado de la escena. No se afirma que esas capturas midan rendimiento en una GPU física.

## Límites

- El mando sigue sin soporte en conducción educativa y aparece deshabilitado.
- El audio pasa las pruebas de integración existentes; la calidad audible debe revisarse en dispositivo físico.
- No se modificaron OSM, física, controles del motor, cámaras, tráfico, peatones, reglas educativas, backend, C++17, OpenMP ni MPI.
