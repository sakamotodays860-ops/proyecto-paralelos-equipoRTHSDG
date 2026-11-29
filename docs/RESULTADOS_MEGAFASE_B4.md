# Resultados Megafase B.4 — estado de entrega

**Resultado: PARCIAL, no completa.** La implementación y las pruebas cubren motor base, límite desconocido, PARE sintético, avisos, puntuación interna y conexiones a las señales/peatones existentes. La aceptación total exige funciones y señalización que continúan pendientes.

## Funcionalidades y clasificación

| Funcionalidad | Clasificación |
|---|---|
| Revisión del material de usuario de 3 páginas y comparación normativa | COMPLETADA Y PROBADA documentalmente; guía no es fuente jurídica |
| Fuentes primarias consultadas / matriz de reglas | PARCIAL; compiled ministerial PDF, ABC Ley 165, consulta Gaceta. Falta confirmar las enmiendas consolidadas más recientes y discrepancia editorial de numeración en ficha Gaceta |
| Resolución de límite: desconocido por defecto y prioridades de origen | COMPLETADA Y PROBADA con pruebas unitarias |
| Límite aplicable a los tres trayectos | PENDIENTE; no hay señal/geografía verificada ni condiciones locales suficientes |
| PARE en ejercicio sintético (vista y lógica) | COMPLETADA Y PROBADA en prueba unitaria y recorrido Playwright |
| CEDA EL PASO / prioridad de intersección | COMPLETADA EN B.4.1 COMO EJERCICIO SINTÉTICO; prioridad normativa/geográfica pendiente |
| Semáforos B.2 en reglas/avisos | PARCIAL; integrado pero explícitamente simulado, sin una evaluación de amarillo/posibilidad de frenado en navegador para todos los casos |
| Peatones B.3 / riesgo | PARCIAL; eventos existentes reutilizados; no es una colisión física ni evaluación normativa completa |
| Direccionales | COMPLETADO EN GIROS EDUCATIVOS SINTÉTICOS; Q/E, luces, lado y anticipación configurable evaluados. Giros reales OSM pendientes |
| Rotonda | COMPLETADA COMO EJERCICIO SINTÉTICO; entrada, circulación, trayectoria y salida evaluadas. Prioridad/maniobras geográficas pendientes |
| Estacionamiento | COMPLETADO COMO TRES EJERCICIOS SINTÉTICOS (B.4.3/B.4.3B); plazas y criterios locales reales pendientes |
| Instructor | PARCIAL; mensajes con cooldown, sin conmutador ni cobertura de todas las reglas |
| Puntuación | PARCIAL; score interno y dedupe, informe/persistencia educativa incompletos |
| Modos educativos | PENDIENTE; modo libre existente permanece; aprendizaje y evaluación no se habilitan |
| Catálogo/señales 3D oficiales | PARCIAL; un PARE de training; no hay aprobación de lámina oficial, los demás tipos están pendientes |

## Pruebas y evidencia

- `cd frontend && npm test`: 16/16 archivos aprobados (incluye 6 subcasos B.4 en `driving-rule-engine.test.js`).
- `cd frontend && npm run build`: aprobado; bundle principal 848,31 kB, warning de chunk >500 kB.
- `cd frontend && npm run test:e2e`: 5/5 aprobadas en 3,9 min. La maniobra Playwright produce detención correcta, continuación, reinicio, omisión de PARE y resultado 92/100 (juego); también recorrió las tres zonas y el smoke test.
- Capturas B.4 de la prueba técnica: `frontend/artifacts/playwright/phase_b_4/education-1795567722135/` (`pare-simulado-y-hud.png`, `detencion-correcta-antes-de-linea.png`, `omision-de-pare.png`, `evaluacion-final.png`). Vistas nuevas de las tres zonas: `frontend/artifacts/playwright/phase_b_4/routes-1795567570023/`; vistas previas B.1–B.3 se preservaron.
- SwiftShader observó Ruta 9 5 FPS/130 draw calls/47.694 triángulos, Mercado 2 FPS/369/122.216, Centro 4 FPS/483/63.532. No es rendimiento en Intel Iris Plus.

No medir SwiftShader como rendimiento Intel. El ejercicio técnico usa una escena simple, no valida gasto en dispositivos reales. Sin persistencia de reglas entre sesiones, catálogo completo de señales y evidencia de reglas reales, el estado permanece PARCIAL.

## Addenda B.4.1 — CEDA

Se añadió un ejercicio separado y explícitamente sintético de CEDA con cruce libre o un vehículo transversal visible. El motor existente registra espera, entrada insegura, continuación tras despeje o cruce libre; el score penaliza solo la entrada con conflicto y concede una acción positiva al ceder de manera segura. PARE sigue funcionando. Se muestra además un catálogo técnico visual con límite “20”, NO GIRO, PEATÓN y CRUCE, sin asignarles vigencia normativa ni geográfica.

- Validación: `npm test` 16/16, `npm run build` aprobado (bundle principal 848,72 kB, warning >500 kB), `npm run test:e2e` 6/6. E2E CEDA repetido tras ajuste visual: 1/1.
- Capturas reales: `frontend/artifacts/playwright/phase_b_4_1/1795570258185/`. La captura inicial incompleta de reintentos anteriores también se conserva y no fue sobrescrita. El E2E CEDA final incluye reinicio del vehículo de conflicto.
- Limitaciones: no hay señales CEDA verificadas en rutas OSM, señalización oficial homologada, control automatizado de límite de práctica ni evaluación de giros/prohibiciones. El actor y los umbrales son valores didácticos; sin prueba física de Iris Plus. Ver `MEGAFASE_B4_1_CEDA.md`.

**B.4 continúa PARCIAL en conjunto. B.4.1, alcance educativo de CEDA, queda implementado y validado; no se inició B.5.**

## Addenda B.4.2 — giros e intersecciones

Se añadieron evaluación por trayectoria para giros, direccionales, cruce sintético y salida por un anillo técnico; el instructor y score internos reciben esos eventos. Se reutilizan los controles Q/E y el auto existente con luces intermitentes. La normativa consultada no da distancia temporal/técnica numérica para direccional, así que el umbral es configurable de juego. La rotonda y el cruce son escenas educativas; la rotonda OSM de Ruta 9 se mantiene intacta y no recibe salidas inventadas.

- Unit tests: `cd frontend && npm test`, 17/17 archivos aprobados (10 subcasos nuevos B.4.2). Build aprobado; bundle principal 850,42 kB/223,30 kB gzip y advertencia >500 kB. `git diff --check` aprobado.
- Playwright B.4.2: 3/3 aprobadas; suite global `npm run test:e2e`: 9/9 aprobadas en 6,8 min.
- Capturas reales finales B.4.2: `frontend/artifacts/playwright/phase_b_4_2/1795574253388/`. Incluye giro izquierdo correcto, giro sin señal tras reinicio, giro derecho, HUD, rotonda, circulación/salida y evaluación. Capturas anteriores se conservaron.
- Rendimiento: escena de pocos agentes y detector de coste proporcional a los escenarios de maniobra configurados; los artefactos se capturaron con Chromium SwiftShader. No se midió Intel Iris Plus física. Continúa el aviso de chunk grande.
- No se habilitan maniobras geográficas certificadas, prioridades locales ni normativa de giro oficial completa. **B.4 sigue PARCIAL y no se inició B.5.** Informe técnico: `MEGAFASE_B4_2_GIROS_INTERSECCIONES.md`.

## Addenda — Sprint B.4.3, estacionamiento (2026-11-24)

En la entrega inicial B.4.3 se implementó y validó la batería; permaneció parcial hasta que B.4.3B añadió paralelo y entrada completa en reversa. Los tres ejercicios ya están implementados y validados. El estado global B.4 sigue **PARCIAL** por requisitos normativos, geográficos, formativos y de persistencia ajenos al estacionamiento.

- Criterios geométricos, referencia normativa, pruebas y limitaciones: `docs/MEGAFASE_B4_3_ESTACIONAMIENTO.md`.
- Validación: `npm test` 18/18, `npm run build` aprobado, `npm run test:e2e` 10/10 en 7,6 min y `git diff --check` aprobado. La trayectoria de batería, evaluación y reinicio se validaron con Playwright.
- Capturas en `frontend/artifacts/playwright/phase_b_4_3/`, sin sustituir evidencia previa.
- La plaza de aprendizaje no representa lugar de Yacuiba. Reglamento art. 123 incluye la condición de permiso para aparcamiento angular; no se aplican multas ni criterios oficiales de examen.

## Addenda — Sprint B.4.3B, paralelo y reversa (2026-11-25)

Los modos paralelo y batería con entrada obligatoria en reversa están implementados sobre el detector de B.4.3. B.4.3B se declara implementado en el alcance de sus dos ejercicios sintéticos; B.4 sigue **PARCIAL**. La modalidad en reversa rechaza una entrada frontal; paralelo valida el giro inverso, señal, hueco lateral, longitud del espacio, posición y contacto. Se mantuvo disponible la batería original.

- Informe: `docs/MEGAFASE_B4_3B_ESTACIONAMIENTO_COMPLETO.md`.
- Pruebas: 18/18 unitarias, build aprobado, E2E específico 2/2 y E2E global 12/12 en 8,2 min; `git diff --check` aprobado.
- Capturas Chromium reales, nuevas y separadas: `frontend/artifacts/playwright/phase_b_4_3b/` (10 vistas del selector, aproximación, maniobras y resultados). La revalidación global quedó en un subdirectorio timestamped para preservar el primer set.
- No son plazas reales ni reglas locales. No se midió FPS en Intel Iris Plus. No se avanzó a B.4.4/B.5.

## Sprint B.4.4 — Escuela y progresión
Se añadió el catálogo de lecciones basado en los ejercicios existentes, guardado local con versión y recuperación, progreso por módulo, historial y transición manual entre etapas integrales. El modo libre y los sistemas anteriores permanecen disponibles. La fase B.4 sigue PARCIAL; la práctica integral completa aún requiere validación E2E de sus seis etapas.

### Validación B.4.4
Pruebas unitarias 19/19; build correcto; E2E específico de B.4.4 3/3 después de correcciones. La ejecución completa de E2E quedó 8/15: además de una aserción antigua del menú (corregida y aprobada de forma aislada), fallaron una captura geográfica, el giro derecho y la prueba de estacionamiento paralelo. La batería global no se volvió a ejecutar tras corregir. B.4.4 sigue PARCIAL; falta validar E2E las seis etapas integrales.

## Addenda — B.4.4A (2026-11-25)

El E2E integral condujo las seis etapas, guardó sus resultados, mostró evaluación global y recuperó historial/progreso tras recarga: aprobado aislado y en la suite global (3,3 min). `npm run test:e2e`: 16/16 en 11,9 min; `npm test`: 19/19; build aprobado con advertencia del chunk principal de 866 kB; `git diff --check` aprobado. Capturas: `frontend/artifacts/playwright/phase_b_4_4a/run-1795607521433/`; informe: `docs/MEGAFASE_B4_4A_ESTABILIZACION.md`. B.4.4A está **COMPLETADO** en escenas educativas sintéticas. B.4 sigue **PARCIAL** por requisitos normativos y geográficos sin verificar; no se inició B.5.

## Addenda — Sprint B.4.5, integración geográfica (2026-11-25)

El modo libre de las tres vistas geográficas ya comparte el motor educativo de la escuela. Las ayudas se pueden ocultar sin detener la conducción ni la observación; límites legales desconocidos no se evalúan; giros se describen desde trayectoria sin declarar si son permitidos. El aviso y cruce rojo usan señales de práctica B.2 identificadas como simuladas, con posición local/progreso de ruta. El resumen informa recorrido parcial y solo declara llegada con el evento real de destino. Se corrigió además el puente entre la vista geográfica y los métodos de reglas del controlador: antes estaban publicados en el elemento anfitrión, no en la instancia que el controlador consultaba.

- Informe/matriz OSM: `docs/MEGAFASE_B4_5_INTEGRACION_GEOGRAFICA.md`. Referencia legal actualizada: `docs/NORMATIVA_TRANSITO_BOLIVIA.md`.
- Capturas finales en `frontend/artifacts/playwright/phase_b_4_5/run-1795613058357/`; incluyen las tres rutas, aviso de semáforo simulado y resumen parcial.
- `npm test`: 20/20 suites; build aprobado con aviso de bundle principal 866,39 kB; `git diff --check`: aprobado.
- Suite E2E global: 17/18 en 14,4 min. Las E2E B.4.5 y la ruta geográfica anterior pasan globalmente; falló la prueba B.4.3B de paralelo por timeout angular, y al repetirla aislada aprobó 1/1. Por eso B.4.5 se registra **PARCIAL** respecto de la validación global, aunque sus pruebas específicas pasaron.
- B.4 general continúa **PARCIAL** por ausencia de validación de campo de señales, cruces, giros, prioridad y límites. No se inició B.5/B.6.

## Addenda — Sprint B.4.5A, estabilización y rendimiento (2026-11-25)

B.4.5A queda **PARCIAL**: el panel de rendimiento activable se probó en sesión geográfica y descarga métricas JSON con renderer, navegador, ruta y fecha. `Race` pasó a carga diferida, separando un chunk de 60,31 kB; el inicial bajó a 807,39 kB minificados (211,38 kB gzip), aún por encima del aviso Vite de 500 kB. No se cambió el umbral.

Validación: `npm test` 21/21; `npm run build` aprobado; E2E global más reciente 16/19 en 13,4 min. Fallaron giro izquierdo (95/100 vs 100), rotonda y estacionamiento paralelo (`curb-distance`). El E2E del diagnóstico/descarga aprobó aislado y las métricas del navegador headless fueron 27 FPS medio / p10 18 con renderer SwiftShader; no representan la Iris Plus. Medición física pendiente. Informe: `docs/MEGAFASE_B4_5A_ESTABILIDAD_RENDIMIENTO.md`; captura y JSON: `frontend/artifacts/playwright/phase_b_4_5a/run-1795617977600/`. B.4 permanece **PARCIAL** y no se inició B.5/B.6.

## Sprint B.4.5B — estabilización

Se incorporó el modo de pasos fijos solo para escenarios Playwright en DEV y se sincronizaron maniobras con hitos físicos observables. Giro izquierdo, rotonda, paralelo y diagnóstico de render aprobaron focalizados (4/4); ingreso inverso actualizado aprobó 1/1. Unitarias: 21/21; build aprobado con aviso de chunk principal (807,39 kB); `git diff --check` aprobado antes de E2E global.

La suite global posterior al ajuste aprobó **19/19 en 11,0 min**. El recorrido batería se corrigió solo en el test, iniciando antes el giro para acomodar su arco; plaza y condiciones físicas/evaluación no cambiaron. Informe del sprint, limitaciones SwiftShader y método de framebuffer: `docs/MEGAFASE_B4_5B_ESTABILIZACION_FINAL.md`; evidencia: `frontend/artifacts/playwright/phase_b_4_5b/run-1795623703959/`. B.4 permanece **PARCIAL** por falta de validación externa/geográfica; no se inició B.5.
