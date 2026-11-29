# Sprint J.3.8 — guía de estudio

**Estado: COMPLETADO.** El manual se integró en la entrada existente de ESTUDIAR, sin reconstruir la navegación educativa ni cambiar las rutas, práctica, evaluación o banco.

## Auditoría y decisiones

- **YA IMPLEMENTADO Y FUNCIONAL:** menú aprobado, pantalla `studyGuideEntry`, navegación INICIO, examen teórico deshabilitado, examen práctico con tres rutas, práctica técnica con sus 13 modalidades y persistencia local del progreso/historial.
- **IMPLEMENTADO PARCIALMENTE:** existían datos de estudio y el sistema podía guardar `viewed`/`studied`; la guía activa había quedado como marcador provisional. Se amplió el allowlist de identificadores de lectura conservando identificadores previos.
- **IMPLEMENTADO CON DEFECTOS:** la entrada educativa aún mostraba “En preparación” y no permitía leer el material.
- **NO IMPLEMENTADO:** lector organizado para los capítulos nuevos y registro de progreso por capítulo.

El componente educativo previo se reutilizó como punto de integración, con un lector centrado en texto y un índice persistente. La práctica de conducción y la Escuela antigua no se incorporaron a ESTUDIAR. Abrir capítulo marca únicamente `viewed`; `studied` requiere acción explícita. Los registros antiguos e historial pasan por el validador local vigente y se conservan.

## Contenido

Se leyeron las 14 páginas del archivo `Manual_Educacion_Vial_Archivoguia_Yacuiba.pdf`. Los capítulos citan páginas del PDF y desarrollan:

1. Fundamentos del tránsito — p. 3.
2. Manejo defensivo y factores de riesgo — pp. 3–4.
3. Direccionales, bocina y estacionamiento — p. 4.
4. Circulación, rotondas y prioridades — p. 5.
5. Accidentes, auxilio y responsabilidad — pp. 5–6.
6. Velocidad y distancia de detención — pp. 6–7.
7. Infracciones y responsabilidad — pp. 6–7 y preguntas seleccionadas de pp. 9–11.
8. Señalización vial — pp. 7–8 y material de repaso legible.
9. Mecánica básica — p. 8.
10. Glosario y repaso — pp. 9–14.

El material se identifica como educativo, no oficial. Valores, distancias, sanciones y prioridades dudosas/antiguas no se presentan como ley vigente. El apartado de emergencias es general y remite a servicios competentes; no enseña procedimientos médicos. No se añadieron imágenes de señales ni marcos vacíos; la lista de referencias pendientes está en [IMAGENES_SENALES_PENDIENTES.md](IMAGENES_SENALES_PENDIENTES.md).

## Archivos de esta implementación

- `frontend/src/data/study/DrivingManual.js` — contenido estructurado y procedencia.
- `frontend/src/data/study/StudyGuide.js` — allowlist compatible con IDs de progreso anteriores.
- `frontend/src/components/StudyGuide.js` — índice, lectura, navegación y acciones de progreso.
- `frontend/src/components/screens.js` — entrada de ESTUDIAR.
- `frontend/src/main.js` — montaje con las funciones existentes de persistencia.
- `frontend/src/styles/study-guide.css` — presentación legible adaptable.
- `frontend/tests/driving-manual.test.js`, `frontend/tests/driving-school-progress.test.js` — contenido y preservación de progreso.
- `frontend/e2e/sprint-j3-8-study-manual.spec.js` y aserciones de navegación actualizadas — recorrido, almacenamiento, rutas y modalidades.

## Validación y evidencias

Validación final ejecutada después de los cambios:

- `npm test`: **27/27**.
- `npm run build`: **aprobado**. Chunk inicial 871,89 kB minificado / 230,98 kB gzip; Vite mantiene su aviso por superar 500 kB.
- `npm run test:e2e`: **28/28**, 24,5 min, un worker.
- E2E focal de manual/navegación/progreso: aprobado; el test de progreso pasó tras ajustar su texto esperado a la redacción real del capítulo.
- `git diff --check`: **aprobado**.
- `http://localhost:5174`: HTTP 200; se reutilizó el único proceso Vite del proyecto (PID 33353, `--strictPort`). No se abrió otra instancia.

Capturas de la corrida global más reciente (sin sobrescribir ejecuciones anteriores): `frontend/artifacts/playwright/sprint_j3_8/run-1795807079061/` — menú, entrada, índice, capítulo, navegación, progreso y retorno a INICIO.

## Limitaciones

El PDF presenta algunas láminas/fotos borrosas, citas históricas y preguntas no suficientemente legibles. No se declara verificada la vigencia de reglas específicas ni la calidad de imágenes que aún no fueron aportadas. La guía no es examen ni certificación. J.3.9 queda pendiente; B.5 permanece **POSPUESTA** y no se inicia B.8.
