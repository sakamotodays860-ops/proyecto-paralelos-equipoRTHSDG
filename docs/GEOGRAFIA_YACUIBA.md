# Geografía de Yacuiba — corte Fase 3

Las posiciones siguientes vienen de OpenStreetMap y sus extractos locales, recuperados el 23-11-2026. Los límites de descarga son áreas de datos; no son límites administrativos.

| Zona | Referencia e identificador | Estado y confianza |
|---|---|---|
| Ruta 9 | Rotonda vial OSM way 46860941; isla separada way 443783947. El prototipo recorta 300 m de Ruta 9 way 1482120643 desde node 3406353322. | Geometría OSM disponible. Asociación contextual con la rotonda/dirección Campo Pajoso no validada en campo. Preview conducible. |
| Mercado Petrolero | El pin aportado por el usuario (-22.003072, -63.675642) cae dentro del polígono OSM way 628810849, llamado Mercado Campesino, última edición 2018. | La cercanía está contrastada, pero identidad actual, acceso y punto de parada siguen sin confirmar. El pin no demuestra que ambas denominaciones sean el mismo establecimiento. |
| Centro | Plaza 12 de Agosto OSM way 333201692 (`operator=GAMY`), en el extracto fechado 2026-11-23. | Zona geográfica obtenida; no hay recorrido de práctica. |

La localidad etiquetada Campo Pajoso (node 1809259704) queda aproximadamente 12 km al norte/noreste de la referencia de la rotonda; por ello no se debe presentar como destino del segmento de 300 m. Un recorrido de 2–3 km hacia Campo Pajoso es todavía una hipótesis distinta del prototipo corto.

Los valores `lanes`, `width`, `oneway` y `maxspeed` conservan sus tags de fuente. Anchos inferidos de carriles se marcan `estimated-from-osm-lanes`; ningún `maxspeed` se presenta como límite legal. Alturas sin atributo se marcan como estimación procedural. No se encontraron en estos recortes suficientes postes, señales o semáforos como para asignarlos a ubicaciones reales.

Archivos de candidatos, límites y fechas: `geography/reports/geocoding-candidates.json`, `geography/queries/osm-api-extracts.json`; geometrías: `geography/processed/`.
