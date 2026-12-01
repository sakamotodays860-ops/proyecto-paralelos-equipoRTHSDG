# Fase 3 — implementación

Estado de entrega: **PARCIAL**, limitado por datos incompletos de OSM y falta de verificación de campo. Se conservaron los modos arcade, backend y laboratorio paralelo.

## Resultados por sprint

- 3.0: estructura `geography/`, caché reproducible, scripts y referencia visual del usuario. No se añadió BlenderGIS.
- 3.1: tres extractos locales pequeños; Ruta 9 tiene un tramo preview medido de 300 m sobre way `1482120643`. La identidad del actual Mercado Petrolero requiere el pin del usuario. La zona Centro contiene la Plaza 12 de Agosto OSM way `333201692`, pero no una ruta.
- 3.2–3.3: descargas OSM originales, transformación EPSG:32720, JSON local y GeoPackage. Overpass dio 504/timeout, por lo que se usó OSM API `/api/0.6/map` con recortes pequeños.
- 3.4–3.6: generadores Three.js para carreteras y edificios; escena conducible separada de la práctica sintética; minimapa de la misma geometría; colisión simplificada con huellas; diez modelos GLB de biblioteca. Ningún mobiliario se coloca como si su ubicación real estuviera comprobada.
- QGIS 3.40.15 genera `geography/qgis/yacuiba-fase3.qgz` con once capas. La edición detallada de terreno, señalización y los tres recorridos sigue pendiente.

## Datos y estados

Ruta 9: 73 vías, 5 huellas, un recorte de 300 m, estado **prototipo conducible / preview**. Mercado: 87 vías y 9 huellas en un área candidata, estado **pendiente de identidad**. Centro: 72 vías y 13 huellas, estado **geografía obtenida; recorrido pendiente**. Ninguna zona tiene validación de campo, normativa vial verificada ni elevación.

## Reproducción

Desde la raíz del repositorio: `python3 geography/scripts/download_osm.py --route all`, `python3 geography/scripts/process_geography.py --route all`, `QT_QPA_PLATFORM=offscreen /usr/bin/python3 geography/scripts/create_qgis_project.py`, `python3 geography/scripts/validate_geography.py`, `blender --background --python geography/blender/generate_assets.py`. Para frontend: `cd frontend && npm test && npm run build && npm run test:e2e`.

Las capturas y mediciones de Chromium se guardan en `frontend/artifacts/playwright/phase3/`. No representan GPU Intel física. Este trabajo no inicia Fase 4.
