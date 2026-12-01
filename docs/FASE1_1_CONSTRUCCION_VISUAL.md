# Fase 1.1 — Construcción visual

## Cambios implementados

- Se enriqueció el generador procedural existente con paletas variadas, techos diferenciados, toldos, cornisas y balcones ligeros. El detalle es determinista y conserva las huellas OSM.
- Se mantienen calles, aceras etiquetadas, islas/plaza OSM, textura de suelo/asfalto y vegetación instanciada mediante el GLB existente.
- Se conservaron perfiles gráficos y liberación de materiales/recursos de la vista.
- Inventario GLB por nombre: viviendas (`residential_1f`, `residence_2f`), comercio (`commercial_store`), vegetación (`tree`), mobiliario (`bench`, `street_light`), señalización (`traffic_signal`, `pedestrian_signal`) y elementos urbanos (`curb`, `barrier`). La vista integra el árbol; los demás modelos no se colocaron arbitrariamente por falta de ubicaciones confiables.
- El generador Blender existente está en `geography/blender/generate_assets.py`; no se ejecutó Blender ni se exportaron duplicados.

## Alcance y límites

Los cambios de fachada aparecen sobre edificios derivados de datos geográficos en Ruta 9, Mercado y Centro. Es una mejora incremental, no una ciudad de alta densidad ni una identificación del Mercado Barrio Petrolero. Las líneas de guía son aproximaciones visuales. Las aceras aparecen solo donde el extracto aporta geometría.

Capturas de navegador en `frontend/artifacts/playwright/megafase-a/final/routes-1795482949041/`, con cámaras y minimapa por escenario. Playwright pasó 4/4. `npm test` pasó 66/66 y `npm run build` aprobó, con advertencia de bundle principal grande. Las métricas headless usan SwiftShader y no miden la Iris Plus.

Pendiente: verificar ubicación de comercios, mercado, señales y mobiliario; mejorar bordillos; añadir LOD/sectorización real; medir rendimiento en GPU física. No se marcaron recursos genéricos como ubicaciones reales.
