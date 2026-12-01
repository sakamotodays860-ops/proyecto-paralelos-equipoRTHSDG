# Sprint J.2 — Controles y pruebas prácticas con conos

**Fecha:** 2026-11-26
**Estado:** **PARCIAL**. Se implementó el circuito y el flujo de dos oportunidades; la E2E dirigida confirma contacto físico, reintento, reprobación e historial. No se validaron todavía mediante conducción E2E los tres estacionamientos con conos ni una aprobación completa de slalom/precisión. La respuesta de dirección se validó con el controlador cerrado de las tres rutas OSM; falta prueba física en Firefox/Iris Plus.

## Auditoría y clasificación

| Requisito | Clasificación | Tratamiento |
| --- | --- | --- |
| Motor educativo, marcha D/R, sesiones fijas a 60 Hz y límites | YA IMPLEMENTADO Y FUNCIONAL | Conservados; no se creó otra física. |
| R, F, cámara, direccionales, luces, bocina y botones de conducción | YA IMPLEMENTADO Y FUNCIONAL | Conservados. El modo arcade mantiene su propia lectura de teclas. |
| S/↓ y Espacio | IMPLEMENTADO CON DEFECTOS | Se separaron `brakeReverse` y `brake`: S frena hacia delante y, al mantenerlo detenido, cambia con seguridad a R; Espacio solo frena. |
| Freno de estacionamiento | IMPLEMENTADO CON DEFECTOS | Se reasignó a P para separarlo del freno de servicio y se actualizaron botones y pruebas de estacionamiento existentes. |
| Dirección | IMPLEMENTADO CON DEFECTOS | Se añadió aproximación gradual al ángulo, retorno al centro y reducción muy leve a velocidad. El modelo geográfico cerrado se volvió a validar en las tres rutas. |
| Evaluador de estacionamiento, colisiones SAT, Escuela e historial | YA IMPLEMENTADO Y FUNCIONAL | Conservados y ampliados; no se duplicó su evaluación. |
| Escenarios de conos y sistema de oportunidades | NO IMPLEMENTADO | Añadidos como extensión del `UrbanDrivingView`, `UrbanPracticeController`, `DrivingRuleEngine` y Escuela existentes. |

## Controles finales

| Entrada | Acción educativa |
| --- | --- |
| W / ↑ | Acelerar según D/R seleccionado |
| S / ↓ | Frenar al avanzar; si se mantiene tras detenerse, iniciar reversa segura. En R, retroceder mientras se mantiene. |
| Espacio | Freno de servicio, sin seleccionar R |
| A / ← · D / → | Dirección progresiva |
| R · F | Selección manual de marcha, solo con el vehículo detenido |
| P | Freno de estacionamiento |
| Q · E · C · B · L | Direccionales, cámara, bocina y luces existentes |

La dirección se limita a 0,48 rad; aproxima el objetivo a 10,5 rad/s, centra a 5,4 rad/s y aplica una sensibilidad de velocidad leve (0,005). Se corrigió además el nombre del límite angular que el modelo consultaba y no estaba definido. Se conservaron aceleración (2,1 m/s²), frenado de servicio (5,5 m/s²), distancia entre ejes y tope. El modelo educativo ya era un modelo cinemático sin velocidad lateral explícita; no se afirma haber medido adherencia física ni derrape de un automóvil real.

## Escenarios y colisiones

- Estacionamiento con conos reutiliza las geometrías, huellas y `ParkingManeuverDetector` existentes en batería, paralelo y batería con entrada en reversa. Las prácticas antiguas sin conos siguen disponibles.
- Slalom incorpora cinco puertas ordenadas y conos alternos. Precisión incorpora cuatro puertas, pasillo, curva, zona educativa de 2,2 m/s y puerta de parada. Ambos son escenarios sintéticos y no representan calles de Yacuiba.
- Conos de 0,58 m de alto aproximado, base clara, cuerpo naranja y banda blanca. Tres capas `InstancedMesh` comparten geometrías/materiales. Las dimensiones físicas aproximadas de base son 0,40 m.
- La colisión compara la huella orientada del auto con la base de cada cono mediante SAT. El contacto restaura posición y rumbo previos, pone velocidad en cero y registra IDs estables; el evento queda deduplicado por contacto/attempt.
- Las puertas solo cuentan al cruzar el segmento esperado en orden. Saltarlas no completa el recorrido. La práctica de precisión exige además velocidad cero en destino y permanecer bajo el parámetro de su zona lenta.
- Un contacto pausa y bloquea el ejercicio. La primera oportunidad muestra «¡HAS TOCADO UN CONO!» y «Tienes una oportunidad más.»; el reintento limpia estado del auto y evaluación, conserva el primer intento y consume la oportunidad restante. Un segundo contacto reprueba. El control de reinicio/finalización directa queda deshabilitado durante esta prueba; «Repetir prueba» genera una sesión y contador nuevos.

## Persistencia

El historial local subió de versión 1 a 2 con migración conservadora de registros anteriores. Cada resultado de conos conserva ejercicio, estado, oportunidades usadas, IDs de conos, cantidad de contactos, tiempos de intentos, intento exitoso y motivos de salida/velocidad. Un fallo cuenta como práctica que requiere repetición; no desbloquea como aprobado.

## Archivos de esta implementación

- `frontend/src/simulator/driving/DrivingControls.js`, `UrbanVehicleModel.js`
- `frontend/src/simulator/education/ConePractice.js`
- `frontend/src/simulator/world/ParkingTrainingScenario.js`, `ConeCourseScenarios.js`
- `frontend/src/components/UrbanDrivingView.js`, `screens.js`, `style.css`
- `frontend/src/app/UrbanPracticeController.js`
- `frontend/src/storage/DrivingSchoolProgress.js`, `frontend/src/main.js`
- `frontend/tests/urban-driving.test.js`, `driving-school-progress.test.js`
- `frontend/e2e/sprint-j2-cone-practice.spec.js`

## Validación y evidencias

Las tres geometrías OSM y polilíneas permanecen sin cambios. La suite geográfica de control cerrado se usa para verificar que el ajuste de dirección mantiene al auto sobre Ruta 9, Mercado y Centro. El E2E J.2 conduce con teclado y reloj fijo de desarrollo; no modifica directamente la posición o puntuación.

Las capturas reales de Chromium/SwiftShader se guardan en carpetas no sobrescritas de `frontend/artifacts/playwright/sprint_j_2/`, incluida la última ejecución `run-1795730884553/`:

- `01-slalom-listo.png`: vehículo, conos instanciados y HUD de oportunidades.
- `02-primer-contacto.png`: ventana de primera colisión.
- `03-reprobada.png`: segunda colisión y bloqueo.
- `04-historial.png`: resultado persistido en la Escuela.

La validación global dejó lecturas PNG/JSON reales del framebuffer antes de iniciar, tras iniciar y en pausa para Mercado, Ruta 9 y Centro en `frontend/artifacts/playwright/render-session-transition-1795730530917/`. Los controles de reanudación y primera/tercera persona se verifican además mediante aserciones de estado y canvas.

Validación final, después de las correcciones: `npm test` **24/24**; `npm run build` aprobado; `npm run test:e2e` **25/25** en 29,0 min; `git diff --check` limpio. El build advierte que el chunk principal minificado de 834,16 kB supera el umbral informativo de 500 kB. Vite respondió HTTP 200 en `http://localhost:5174`; se reutilizó la instancia, sin iniciar otra. En la batería global aprobaron la regresión de framebuffer/render en tres rutas, controles/audio, PARE/CEDA, giros, rotonda, estacionamientos educativos anteriores, Escuela y el E2E J.2 de contacto/doble oportunidad/historial. Un timeout previo de 180 s en el E2E de render se resolvió conservando las capturas pre/post sesión y lecturas del framebuffer, quitando capturas redundantes de pausa/reanudación/cámara, y ampliando el timeout; en la repetición pasó en 1,4 min. Las capturas no sustituyen las pruebas de controles ni son evidencia de GPU física.

## Pendiente para cerrar J.2

1. Añadir E2E de aprobación con conducción sin contactos para estacionamiento con conos en batería, paralelo y entrada en reversa. Los casos de estacionamiento global aprobados corresponden a las prácticas previas sin conos.
2. Completar y probar recorridos de aprobación reales de slalom y precisión; cubrir aprobación en primera y segunda oportunidad, datos tras recarga y omisión de puertas/zona lenta.
3. Añadir cobertura E2E específica para S/Espacio/P, flechas y limpieza de teclas, Q/E y cámara bajo J.2. La suite global cubre controles y regresiones existentes, pero no todos esos estados dentro de las nuevas pruebas con conos.
4. Revisar en Firefox la salida del pasillo y la recuperación pedagógica cuando no se cruza una puerta, además del perfil de velocidad.
5. Medir FPS/draw calls en Intel Iris Plus física. La suite usa Chromium/SwiftShader y no permite declarar rendimiento real de esa GPU.

No se modificaron las coordenadas OSM, backend, C++17, OpenMP, MPI, audio ni menú aprobado. J.2 se mantiene **PARCIAL** mientras queden requisitos esenciales sin E2E aprobado.
