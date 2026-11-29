# Sprint J.3.3 — banco de preguntas teóricas

**Estado: PARCIAL.** Se implementó el esquema, 23 preguntas trazables y las utilidades puras del futuro examen, pero no hay base documental suficiente para declarar 60 preguntas válidas. Veinte preguntas están verificadas en el documento y son elegibles; tres quedan registradas, pero excluidas por verificación pendiente. La interfaz del examen no se habilitó. No se inició J.3.4.

## Auditoría previa y fuentes

- El PDF entregado, `/home/helen/Descargas/Archivoguia.pdf`, continúa disponible: 57 páginas, 3.069.901 bytes. Es un escaneo fotográfico; `pdftotext` no permite transcribirlo de forma fiable.
- Se revisó `docs/SPRINT_J3_2_MATERIAL_ESTUDIO.md`, las cinco unidades y nueve lecciones de `StudyGuide.js`, y se volvieron a inspeccionar visualmente las páginas relacionadas. Las láminas de contacto cubren las 57 páginas; páginas 36–57 fueron revisadas individualmente por lotes. No se transcribieron datos personales de la página 11.
- No se encontró OCR instalado en el entorno. Las alternativas o etiquetas ilegibles no se reconstruyeron.
- La guía carece de bibliografía/fecha legible. Se reutilizó `docs/NORMATIVA_TRANSITO_BOLIVIA.md` y se consultaron el [Código en Gaceta Oficial](https://gacetaoficialdebolivia.gob.bo/normas/verGratis_gob/5941), la [compilación del Ministerio de Gobierno](https://web.mingobierno.gob.bo/wp-content/uploads/2025/09/LEY-3988-CODIGO-NAL-DE-TRANSITO-Y-SU-REGLAMENTO.pdf) y el [documento técnico de señalización de la ABC](https://escritorio.abc.gob.bo/certificacion/docs/2019/10/16/GPT-RTE-6-47-2019/TDR.pdf). La compilación ministerial es histórica y no certifica por sí sola el texto consolidado ni su aplicabilidad local en 2026.

## Criterios de extracción y selección

1. Se aceptaron conceptos que se leen directamente en la lámina y coinciden con las nueve lecciones existentes.
2. Procedencia **A** conserva un enunciado o respuesta identificable de la guía; se normalizó ortografía o se añadió un distractor cuando hacía falta completar el formato de cuatro opciones. **B** reformula un concepto legible. **C** aplica un concepto dentro del contexto explícito de la misma lámina/lección.
3. Una pregunta solo es elegible si está marcada `verified` y `examEligible: true`. “Verificada” significa que se comprobó la lectura de la fuente declarada; no implica certificación jurídica.
4. Distancias, velocidad, prioridades, infracciones y sanciones que dependen de reglas actuales o de texto borroso no se afirman como ley vigente. El banco conserva tres registros pendientes para trazabilidad, no para el examen.
5. Alternativas añadidas se identifican en la procedencia. No se copiaron imágenes del PDF porque su legibilidad/licencia de redistribución no está confirmada.

## Resultado de cobertura

- Registros trazables: **23 de 60** (faltan 37 para la meta).
- Verificadas y elegibles: **20**. Pendientes y excluidas: **3**.
- Procedencia: **A: 10; B: 9; C: 4**.
- Temas presentes: elementos del tránsito; factores de riesgo; manejo defensivo; maniobras seguras; funciones y clases de señalización; señal preventiva, informativa y reglamentaria; paso peatonal; mecánica básica.
- Páginas usadas: **2, 3, 4, 5, 6, 9, 10, 12, 35, 40, 42, 43, 44, 45, 47, 48, 49, 52 y 56**.
- Cobertura insuficiente: direccionales y bocina como reglas vigentes; rotondas/prioridades; límites y sanciones; marcas horizontales; obligaciones; mantenimiento preventivo; accidentes y normativa actual. Las páginas 14, 20, 31, 37–39, 41, 50–51 y 55 no aportan respuestas suficientemente legibles/seguras para preguntas activas.

No se añadieron preguntas genéricas para alcanzar la cifra. La guía disponible no contiene 60 conceptos distintos, legibles y verificables sin reutilizar el mismo hecho con redacciones superficiales. Se requiere una fuente educativa adicional autorizada o una copia nítida y completa para continuar la expansión.

## Discrepancias normativas relevantes

- **Direccional a 20 m (p. 4, repetida en p. 7):** el número de la lámina se lee, pero el art. 46 del Reglamento consultado formula la señalización como oportuna y no fija esos 20 m. `TEO-021` conserva la trazabilidad, estado `pending` y `examEligible: false`.
- **Velocidades, rotondas, infracciones/sanciones y demarcación continua:** el material previo ya documenta diferencias y problemas de alcance frente a la compilación histórica. No se incluyeron como respuestas normativas activas.
- **Clasificación/forma de señales:** las preguntas activas se plantean como lectura de la guía. No certifican el diseño de una señal oficial; el manual técnico aplicable completo no quedó disponible para este sprint.
- **Relevo tras 300 km (p. 5):** se entiende la recomendación mostrada, pero no se presenta esa distancia como umbral universal; `TEO-022` queda pendiente y no elegible.
- **Clases doloso/culposo/fortuito (p. 40):** la diapositiva es legible, pero su formulación jurídica y actualización no quedaron verificadas; `TEO-023` queda pendiente y no elegible.

## Integración técnica

- `frontend/src/data/education/TheoryQuestionBank.js`: banco separado de UI, referencias a IDs de lección existentes, metadatos de fuente/procedencia/verificación, filtro de elegibilidad, constructor aleatorio, evaluación de puntuación y validador estructural.
- `frontend/tests/theory-question-bank.test.js`: unicidad, formato de cuatro opciones, páginas, procedencias, estados, lecciones, exclusión de pendientes, selección de 20 sin duplicados, mezcla de alternativas y clave estable, puntuación 16/20 y duplicados de enunciado.
- La utilidad falla explícitamente si hay menos preguntas elegibles que el tamaño solicitado. La implementación no conecta ni habilita el botón de examen, no agrega UI ni persistencia de intentos.
- Umbral interno futuro: 5 puntos por correcta; 16/20 = 80/100. No se describe como exigencia oficial boliviana.

## Pruebas y limitaciones

Validación final desde `frontend`: `npm test` **26/26 aprobado**; `npm run build` **aprobado** (chunk principal 862,28 kB minificado / 228,00 kB gzip, aviso Vite por superar 500 kB); `npm run test:e2e` **27/27 aprobado en 23,6 min**. Desde la raíz, `git diff --check` **aprobado**. En dos corridas globales anteriores hubo timeouts de larga duración en `phase3-geography` y B.6 audio; ambos casos pasaron aislados y la repetición global final pasó por completo. La prueba global generó nuevas capturas versionadas por fecha bajo `frontend/artifacts/playwright/`; el sprint no requiere capturas de una UI nueva porque no se modificó la interfaz.

El servidor persistente ya existente de Vite responde **HTTP 200** en `http://localhost:5174` con `server.strictPort: true`; no se inició otra instancia. El banco no modifica la interfaz de estudio o conducción.

La limitación principal es de contenido: 23 registros trazables y 20 elegibles no cumplen la meta de 60. No declarar el examen listo. El botón definitivo permanece desactivado. B.5 continúa POSPUESTA; no se inició B.8 ni J.3.4.
