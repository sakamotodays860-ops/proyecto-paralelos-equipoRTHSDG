# Pipeline OSM y QGIS

1. `python3 geography/scripts/download_osm.py --route all` descarga únicamente los tres bbox registrados y conserva XML original. Repetir comando usa caché. `--refresh` vuelve a pedir los datos.
2. `python3 geography/scripts/process_geography.py --route all` transforma con pyproj, exporta GeoJSON WGS84, JSON local para navegador y `geography/processed/yacuiba-rutas.gpkg` en EPSG:32720.
3. `python3 geography/scripts/validate_geography.py` revisa referencias XML, ODbL, contrato CRS, alturas positivas, round trip y 300 m del prototipo; escribe `geography/reports/validation-latest.json`.
4. `QT_QPA_PLATFORM=offscreen /usr/bin/python3 geography/scripts/create_qgis_project.py` crea `geography/qgis/yacuiba-fase3.qgz`. El proyecto usa once capas del GeoPackage (calles, edificios, lugares, tramo preview y sus puntos).

Verificado con QGIS 3.40.15, GDAL/OGR 3.12.2, PROJ 9.7.1 y pyproj 3.7.2. EPSG:32720 es UTM 20S, metros, y cubre la longitud de Yacuiba. Los estilos del QGIS son categorías de visualización, no clasificación oficial. Huecos y multipolígonos complejos no se incorporan aún en el extrusor WebGL.
