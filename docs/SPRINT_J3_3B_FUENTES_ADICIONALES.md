# Sprint J.3.3B — investigación de fuentes y ampliación verificable

Fecha: 2026-11-27
Estado: **PARCIAL**.

## Resultado

Se conservaron las 26 preguntas de J.3.3A. Se añadieron **TEO-027**, pregunta complementaria sobre una estadística nacional histórica del OBSCD, y una explicación breve con la misma fuente en la lección `paso-peatonal`. No se habilitó el examen ni se inició J.3.4.

**Balance al cierre:** 27 preguntas registradas; **23 elegibles y 4 pendientes/excluidas**. El objetivo sigue en 60 elegibles; faltan 37. El banco contiene dos preguntas con procedencia complementaria oficial: TEO-026 (norma pendiente) y TEO-027 (estadística elegible).

## Auditoría del material existente

- Se revisaron el módulo `TheoryQuestionBank.js`, sus pruebas, catálogo, informes J.3.2, J.3.3, J.3.3A y la matriz normativa.
- `Archivoguia.pdf` sigue disponible con 57 páginas. Se comprobaron metadatos y se ampliaron las páginas 53–55: p. 53 formula una regla sobre línea blanca continua sin respaldo consolidado disponible; p. 54 repite la respuesta “radiador” ya usada en TEO-015; p. 55 presenta una pregunta sobre fluido de dirección con contraste/exposición insuficientes. No se agregaron como elegibles ni se cambió ninguna respuesta anterior.
- Las 26 preguntas de partida, sus respuestas y la elegibilidad se conservaron. TEO-026 continúa pendiente. Se actualizó su referencia primaria de consulta a la copia de Ley 165 que ATT identifica como texto actualizado a noviembre de 2019; esa edición no certifica modificaciones de 2019 a 2026.

## Fuentes examinadas

| Organismo | Documento y fecha | Tipo / periodo | Referencia consultada | Estado y uso |
|---|---|---|---|---|
| OBSCD, Ministerio de Gobierno | [“Más de 104 mil accidentes de tránsito en cinco años”](https://obscd.mingobierno.gob.bo/index.php/node/315), 19-12-2025; resumen del Dossier Estadístico de Seguridad Vial Vol. 3, Tomo II | Publicación estadística oficial, datos 2019–2024; no es norma | Apartado de fallecidos por tipo de hecho | Texto consultado directamente. Confirma, entre otras cifras, 2.451 fallecidos por atropello; fuente de TEO-027. No se extrapola a Yacuiba ni a riesgos individuales. |
| OBSCD, Ministerio de Gobierno | [Atlas de Seguridad Vial en Bolivia](https://obscd.mingobierno.gob.bo/sites/default/files/2025-11/ATLAS%20DE%20SEGURIDAD%20VIAL%20EN%20BOLIVIA.pdf), publicado en diciembre de 2025 | Atlas estadístico y geoespacial de datos 2023; no es norma | Guía de usuario y capítulos de mapas nacionales/municipales | Fuente oficial consultada. Es útil para interpretar mapas y puntos de incidencia; no se generaron preguntas de memoria geográfica porque sus datos son 2023 y muchos resultados se concentran fuera de Yacuiba. |
| ATT | [Ley General de Transporte N.º 165, texto actualizado a noviembre de 2019](https://www.att.gob.bo/static/Ley_165.pdf) | Texto jurídico consolidado en la copia consultada; promulgación de la ley: 16-08-2011 | Art. 190.I(g) | Confirma el texto citado por TEO-026, pero su estado actual posterior a noviembre de 2019 no quedó certificado. TEO-026 permanece pendiente/excluida. |
| ABC | [Manual de Dispositivos de Control de Tránsito en Carreteras](https://www.abc.gob.bo/wp-content/uploads/2018/09/manual_de_dispositivo_de_control_de_transito.pdf); en documentos de ABC se citan ediciones de 2004/2008 | Manual técnico, no se obtuvo una copia institucional utilizable en esta revisión | La URL institucional examinada devuelve 404; el Manual del Sistema de Gestión de Calidad ABC, versión 3, diciembre de 2022, lista un manual de dispositivos pero no incluye su contenido | No utilizado para formular respuestas sobre señales o marcas. Hay copias en servicios no oficiales, que no se tomaron como fuente única para validar normas. |
| Ministerio de Gobierno | [Compilación del Código Nacional de Tránsito y Reglamento](https://web.mingobierno.gob.bo/wp-content/uploads/2025/09/LEY-3988-CODIGO-NAL-DE-TRANSITO-Y-SU-REGLAMENTO.pdf), publicada en 2025 | Compilación de textos de 1973/1978 | Arts. de velocidad, señalización y circulación previamente documentados | Fuente oficial de texto histórico; no certifica consolidación vigente en 2026. No se usó para activar nuevas preguntas legales. |

El [Dossier del OBSCD](https://obscd.mingobierno.gob.bo/index.php/node/315) informa 6.665 personas fallecidas en hechos viales a lo largo de 2019–2024 y desglosa 2.451 asociadas a atropellos, 1.689 a colisiones y 800 a choques. TEO-027 pregunta por el recuento explícito de atropellos, no por su causa, riesgo individual, tasa ni prevalencia actual. La ficha institucional permite revisar cifras históricas y fomentar atención a personas peatonas; el texto de `StudyGuide.js` deja claro su alcance.

## Cambio en Estudiar y banco

- Se reutiliza la lección existente `paso-peatonal`; no se creó otra Escuela, módulo ni lección independiente.
- Se agregó la sección “Contexto estadístico nacional (2019–2024)”, con la fuente, intervalo, ámbito nacional y advertencia de que el dato no describe Yacuiba ni es una obligación normativa.
- TEO-027 lleva la etiqueta **COMPLEMENTARIA — FUENTE OFICIAL**, organismo, fecha de publicación, URL y sección del artículo; `page: null` evita simular que el HTML tenga páginas.
- El validador ahora admite, en fuentes oficiales, referencias `article` para leyes o `sourceSection` para publicaciones HTML; sigue exigiendo fuente, institución, fecha, URL y página nula. La compatibilidad con preguntas A/B/C y TEO-001–TEO-026 se conserva.
- TEO-026 usa la copia ATT de noviembre de 2019 para su referencia textual, pero sigue `pending` y excluida por falta de comprobación de enmiendas posteriores.

## Categorías y límites

La expansión incorpora `estadistica-seguridad-peatonal`; no crea conocimiento de reglas de conducción ni recicla un conteo en varias preguntas. TEO-024/025 siguen siendo lecturas documentales de Archivoguia, TEO-026 está pendiente, TEO-027 es elegible. TEO-021–023 siguen pendientes sin modificación.

No se añadieron preguntas sobre normas históricas, diseño de señales, línea continua, velocidades, prioridad o sanciones porque las fuentes consultadas no permiten certificar el manual actual o la aplicabilidad jurídica. El Atlas usa datos agregados y mapas; no acredita rasgos ni siniestralidad local de las rutas OSM del simulador. Se necesita material educativo oficial y amplio para aumentar con diversidad sin convertir el examen en una prueba de memorización estadística.

## Pruebas

Se amplían las pruebas para verificar conservación de los 26 IDs anteriores, 27 preguntas en total, 23 elegibles, 4 pendientes, correspondencia con lecciones, fuentes oficiales por artículo/sección sin página inventada, duplicados, estructura y selección de 20.

Resultados de cierre:

- `npm test`: **26/26 aprobadas**.
- `npm run build`: **aprobado**; Vite reporta el bundle principal en 863,04 kB minificado / 228,31 kB gzip y advierte que supera el umbral de 500 kB.
- `npm run test:e2e`: **27/27 aprobadas en 24,3 minutos**. Incluye navegación educativa, guía, menú y flujos de conducción ya existentes.
- `git diff --check`: **aprobado**.
- Vite persistente en `http://localhost:5174`, con `strictPort: true`; Playwright reutilizó esa instancia.

La suite completa valida regresiones funcionales del proyecto; no sustituye la verificación de vigencia normativa ni transforma la estadística nacional en una regla local.

## Estado

J.3.3B queda **PARCIAL**. Hay 23 elegibles de 60; no se incorporaron datos no verificados ni afirmaciones de vigencia legal pendientes. Se conservaron cambios locales, no se creó commit, B.5 sigue POSPUESTA y no se iniciaron J.3.4 ni B.8.
