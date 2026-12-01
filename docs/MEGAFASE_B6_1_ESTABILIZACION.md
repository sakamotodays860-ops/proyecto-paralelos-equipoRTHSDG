# Sprint B.6.1 — estabilización y regresiones

Fecha: 2026-11-25
Estado: **ESTABILIZACIÓN AUTOMATIZADA COMPLETADA.** La calidad audible física de B.6 sigue pendiente de escucha manual.

## Auditoría y causa de los fallos

La última batería global (18/20) falló en dos ejercicios educativos de batería: `phase4_3-parking` terminó en `x=10.20, z=-8.46`; la etapa 6 de la secuencia integral terminó en `x=9.909, z=-8.296`. Ambos quedaron fuera de la huella válida y del margen existente. No era un error de física, reinicio del vehículo, acumulación de estado entre escenarios ni interferencia del audio: eran tests que conducían con duraciones de pared (`waitForTimeout`) mientras el RAF de Chromium/SwiftShader puede retrasarse y limita cada avance real a 100 ms. El resultado aislado del primer test difería del global y confirmó sensibilidad al orden/carga.

## Corrección E2E

- Se reutilizó el reloj fijo E2E ya disponible en DEV (`?testSimulation=fixed`), establecido anteriormente para otras maniobras. La simulación avanza en pasos de 1/60 s únicamente mientras los controles Playwright están pulsados.
- `frontend/e2e/helpers/fixed-simulation.js` centraliza avance por condición, avance en pasos y frenado hasta la velocidad real del vehículo `<0,06 m/s`.
- La batería independiente y la etapa de batería de la escuela ahora sincronizan con telemetría del vehículo en lugar de depender de sleeps. Siguen usando acelerador, freno, reversa y dirección mediante teclado; no se inyectan coordenadas, estados completados ni resultados educativos.
- La secuencia escolar mantiene sus seis ejercicios, criterios, tráfico/escenarios y comprobaciones de persistencia. No se tocó física, OSM, el detector ni márgenes/tolerancias.
- Las capturas de regresión se generan en directorios nuevos con timestamp, sin sobrescribir evidencias anteriores.

## Compatibilidad del audio B.6

B.6 observa el estado del vehículo y no alimenta fuerzas ni entradas. Los tests de audio existentes comprueban nodo de motor reutilizado, una sola fuente de tráfico, liberación de bocina/ambiente, pausa/suspensión y persistencia de preferencias. La E2E B.6 recorre Ruta 9, Mercado y Centro y comprueba activar, pausar/reanudar, silencio, controles y limpieza al cambiar de ruta. El test específico B.6 y la suite completa vuelven a ejecutarse en esta validación; confirmar resultados al cerrar.

## Validación

- `npm test`: **22/22 suites aprobadas**.
- `npm run build`: **aprobado**. Bundle inicial: 817,30 kB minificado / 213,56 kB gzip; permanece el aviso de Vite sobre chunks mayores a 500 kB.
- E2E de batería y secuencia integral: **2/2 aprobados juntos** aislados y también aprobados en la suite global final.
- `npm run test:e2e`: **20/20 aprobadas en 10,9 min**. La E2E de audio y las tres rutas aprobaron; los dos recorridos de batería que fallaban antes aprobaron dentro de la suite global.
- Una corrida global intermedia agotó el timeout geográfico: la página volvió al menú mientras el test intentaba restaurar la cámara tras la captura del semáforo del Centro. La prueba aprobó aislada en 2,3 min y en la suite global final en 2,0 min; el incidente no se reprodujo.
- `git diff --check`: aprobado al cierre.

## Capturas

- B.6, configuración y rutas: `frontend/artifacts/playwright/phase_b_6/run-1795627307661/`.
- Regresión B.6.1: `frontend/artifacts/playwright/phase_b_4_3/revalidation-1795633016175/` y `frontend/artifacts/playwright/phase_b_4_4a/run-1795633091852/`. Geografía renovada: `frontend/artifacts/playwright/phase_b_4/routes-1795632797686/`.

Las capturas muestran escenas e interfaz, no acreditan sonido audible.

## Lista de escucha física pendiente

En Chrome/Chromium con salida de audio real, habilitar el sonido con el gesto de activación y escuchar:

- [ ] Motor al ralentí, al acelerar detenido y al circular; comprobar cambios con velocidad y marcha D/R.
- [ ] Bocina mientras se mantiene B y su liberación al soltar, pausar o salir.
- [ ] Clic suave de cada direccional sincronizado con el destello visual; también luces de emergencia.
- [ ] Frenado (una señal por aplicación, sin repetición molesta).
- [ ] Colisión única y deduplicada; probar solo en un entorno de práctica.
- [ ] Paso de un vehículo autónomo cercano y atenuación/desaparición con distancia.
- [ ] Ambientes sintéticos distintos de Ruta 9, Mercado y Centro, con niveles cómodos.
- [ ] Volumen general, motor, efectos, ambiente, silencio total y persistencia tras recargar.
- [ ] Pausa/reanudación, cambio entre las tres rutas, abandono y confirmación de que no queda audio reproduciéndose.

No declarar la calidad auditiva validada hasta que el usuario complete y comunique esta escucha. Headless/SwiftShader no representa el audio físico ni el rendimiento de Intel Iris Plus.

## Restricciones y pendientes

No se modificó OSM, backend, físicas, reglas educativas ni criterios. No se creó commit. B.5 (clima y ciclo día/noche) permanece **POSPUESTA**. El sprint de estabilización queda cerrado con suite global verde. La calidad audible y medición en Iris Plus requieren verificación física; B.6 conserva estado parcial para esa validación subjetiva.
