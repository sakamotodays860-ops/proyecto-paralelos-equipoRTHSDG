# Sprint J.3.3A — ampliación del banco teórico

Fecha: 2026-11-27
Estado: **PARCIAL**.

## Resultado

Se conservó íntegro el banco TEO-001–TEO-023 y se incorporaron tres IDs nuevos, usando `TheoryQuestionBank.js` y el esquema existente:

| ID | Tema | Fuente | Estado | Motivo |
|---|---|---|---|---|
| TEO-024 | Identificación de la bocina mostrada en la lámina | Archivoguia.pdf, p. 8 | verified, elegible | Evalúa únicamente lectura de documento; no afirma que la restricción de uso de la lámina sea norma vigente. |
| TEO-025 | Reconocimiento del término encandilamiento | Archivoguia.pdf, p. 13 | verified, elegible | La palabra es legible; no se infiere una regla técnica sobre luces. |
| TEO-026 | Derecho del peatón a terminar un cruce iniciado ante cambio de semáforo | Ley N.º 165, art. 190.I(g), ABC | pending, excluida | Se localizó el texto oficial, pero no se certificó su vigencia consolidada ni modificaciones posteriores. |

**Balance:** 26 registros; 22 preguntas verificadas y elegibles; 4 pendientes y excluidas. Aumentó el banco elegible en 2 preguntas, de 20 a 22. La meta deseada de 40 elegibles no se alcanzó; faltan 18 para esa meta y 38 para completar 60.

El examen continúa desactivado. No se alteraron puntuación (5 puntos), umbral interno (16/20), selección de 20, menú, OSM, física, controles ni módulos C++/OpenMP/MPI. B.5 continúa POSPUESTA.

## Auditoría y fuentes

- Se revisaron las 23 preguntas, el validador, las pruebas, el catálogo, el informe J.3.3, la matriz `NORMATIVA_TRANSITO_BOLIVIA.md` y las lecciones/IDs de J.3.2.
- Los IDs TEO-001–TEO-023 y sus respuestas permanecen presentes y sin cambios.
- Las láminas 8 y 13 del PDF escaneado se ampliaron para comprobar legibilidad. Se añadieron preguntas de reconocimiento de contenido explícito, evitando convertir en reglas actuales las afirmaciones normativas de la guía.
- La [Ley General de Transporte N.º 165 alojada por ABC](https://www.abc.gob.bo/wp-content/uploads/2025/09/Ley_165.pdf) identifica el artículo 190.I(g). Se registra el organismo, fecha de promulgación y artículo, con `page: null`; no se inventa una página del PDF. El texto consultado no basta para certificar el estado normativo consolidado a noviembre de 2026, por lo que TEO-026 permanece excluida.
- No se cambió TEO-021 (20 m para direccional), TEO-022 (relevo después de 300 km) ni TEO-023 (clasificación jurídica de accidentes): no se obtuvo justificación documental suficiente para convertirlas en preguntas elegibles. Permanecen pendientes.
- Varias páginas no usadas contienen velocidades, infracciones, sanciones, preferencia en rotonda, restricciones y distancias en láminas antiguas, tenues o sin fuente normativa actual consolidada. No se convirtieron en respuestas jurídicas activas. El manual técnico de señalización aplicable tampoco quedó disponible para confirmar una ampliación fiable de ese grupo.

## Cambio del esquema

`validateTheoryQuestionBank` acepta ahora dos procedencias de fuente:

- `archivoguia-57p`: exige página entera entre 1 y 57.
- `OFFICIAL`: requiere la etiqueta exacta **COMPLEMENTARIA — FUENTE OFICIAL**, organismo, fecha, URL, artículo y página nula.

La elegibilidad continúa requiriendo simultáneamente `verification.status === 'verified'` y `examEligible === true`. Las preguntas normativas pendientes no aparecen en `getEligibleTheoryQuestions` ni en la selección del examen. Se mantiene compatibilidad con A/B/C y con los 23 registros anteriores.

## Pruebas automatizadas de datos

Las pruebas del banco verifican conservación de los 23 IDs previos, unicidad, cuatro alternativas, clave única, referencias de fuente, procedencia oficial sin página ficticia, exclusión de pendientes, 22 preguntas activas, selección de 20 y compatibilidad con los nueve lesson IDs existentes. Se mantuvieron las funciones de mezcla y puntuación sin cambios.

Validación final: `npm test` **26/26**; `npm run build` aprobado (862,28 kB minificado / 228,00 kB gzip; persiste el aviso de chunk mayor a 500 kB); `npm run test:e2e` **27/27 en 23,8 min**; `git diff --check` aprobado. Playwright reutilizó la instancia persistente del proyecto en `http://localhost:5174`, que respondió HTTP 200; se confirmó Vite con `--strictPort` y no se inició una instancia adicional.

## Límites y estado de fase

J.3.3A queda **PARCIAL** conforme al criterio cuantitativo: hay 22 elegibles, no 40. La fuente disponible produjo solo dos conceptos adicionales verificables sin duplicación superficial ni afirmaciones legales cuya vigencia se desconoce. Se requiere una fuente didáctica autorizada, legible y de mayor amplitud, o una revisión normativa consolidada oficial, para seguir expandiendo con seguridad.

No se inició J.3.3B, J.3.4 ni B.8. No se creó commit y se conservaron los cambios locales existentes.
