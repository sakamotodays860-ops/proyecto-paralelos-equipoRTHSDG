# Fuentes geográficas

## Fuente usada

Los tres XML son extractos acotados de la API de datos OpenStreetMap 0.6 `/api/0.6/map`, conservados en `geography/raw/`. Se consultó Nominatim para localizar candidatos; esos resultados son indicios de identidad y no sustituyen inspección de campo. Se conservan las consultas Overpass Turbo intentadas en `geography/queries/*.overpassql`; dos instancias respondieron 504 o timeout, por lo que no se obtuvieron datos de allí.

La atribución visible de la vista geográfica es “© OpenStreetMap contributors” y enlaza la página de copyright. Datos OSM bajo ODbL 1.0; consultar `docs/LICENCIAS_RECURSOS.md` antes de redistribuir bases derivadas.

## Límites reproducibles

Los bounding boxes exactos y sello de descarga se encuentran en `geography/queries/osm-api-extracts.json`; las copias originales son 167,401 bytes (Ruta 9), 220,323 bytes (candidato Mercado), 280,409 bytes (Centro), total 668,133 bytes. Evitar descarga repetida; `download_osm.py` usa caché y sólo reemplaza con `--refresh`.

Los tiempos de objeto fuente más recientes son 2026-08-12 en el recorte Ruta 9 y 2026-10-12 en los otros. La hora de extracción no significa que los datos hayan sido comprobados localmente.

## Procedimiento Overpass manual

Si la API vuelve a estar disponible, importar el `.overpassql` correspondiente en Overpass Turbo, comprobar el bbox y exportar formato OSM XML a la carpeta `geography/raw/<área>/`. No usar consultas de toda Bolivia. Confirmar manualmente identidad de lugares antes de cambiar estados del catálogo.
