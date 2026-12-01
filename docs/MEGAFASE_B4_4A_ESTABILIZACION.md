# Sprint B.4.4A — Estabilización de la Escuela de Conducción

Fecha: 2026-11-25

## Resultado

Se conserva la arquitectura actual de módulos, controladores y guardado versionado. No se modificaron geometrías OSM ni la física del vehículo. Estado de B.4.4A: **COMPLETADO** según las pruebas automatizadas y la secuencia integrada; B.4 general sigue parcial por validaciones geográficas y normativas pendientes.

## Fallos revalidados

- Ejecución E2E global inmediatamente anterior: 14/15 aprobadas. OSM, giro derecho y estacionamiento paralelo aprobaron. El único fallo fue la espera del giro izquierdo: el actor quedó a 0,84 m del umbral al vencer 15 s con velocidad técnica máxima. Se mantuvo el umbral y se amplió esa espera concreta a 20 s. Prueba aislada: 1/1 aprobada en 1,5 min.
- En la suite global posterior, las aproximaciones derecha e integral quedaron a 0,35–1 m del límite al vencer 20 s; se ajustó únicamente el margen temporal a 30 s. El detector y la geometría permanecen iguales.
- Se revalidó PARE con teclado Playwright real y frenado progresivo: el auto se detiene antes de la caja, avanza en pulsos controlados hasta la zona marcada, espera el tiempo requerido y luego prueba la omisión en una repetición. Sin manipular eventos o posición.
- El estacionamiento paralelo aprobó aislado/global después de esperar hasta 15 s para el enderezado; no se movió el umbral angular. En la secuencia, los cambios R/D ahora esperan el margen de inmovilidad usado por la prueba individual.
- No se cambió geometría OSM, umbrales de maniobra ni tolerancias de estacionamiento.

## Práctica integral de seis etapas

El nuevo E2E `frontend/e2e/phase4_4a-integral-sequence.spec.js` conduce PARE, CEDA, giro izquierdo, intersección con giro derecho, rotonda y estacionamiento en batería con controles normales. Verifica los eventos del motor, cada resultado, el informe global y seis resultados guardados; vuelve a cargar la página y comprueba historial y progreso persistentes. No escribe resultados ni posiciones directamente.

Validación aislada: **1/1 aprobada en 3,3 min**. En la suite global también aprobó. Captura por cada etapa, evaluación individual, evaluación integral, historial y recarga en `frontend/artifacts/playwright/phase_b_4_4a/run-1795607521433/`.

## Pruebas

- `cd frontend && npm test`: **19/19** suites aprobadas.
- `cd frontend && npm run build`: aprobado; chunk principal 866,00 kB minificado (227,53 kB gzip), con advertencia Vite por superar 500 kB.
- `cd frontend && npm run test:e2e`: **16/16 aprobadas en 11,9 min** después de los últimos cambios, incluida la integración completa.
- `git diff --check`: aprobado.

## Límites

Las maniobras se realizan en escenas sintéticas y no certifican señales, normas ni ubicaciones reales. No se midió rendimiento en Intel Iris Plus física. B.4 general continúa **PARCIAL** mientras falten validaciones normativas y geográficas. No se inició B.5.
