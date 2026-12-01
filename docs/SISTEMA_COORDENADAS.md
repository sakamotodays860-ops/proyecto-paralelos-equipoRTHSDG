# Sistema de coordenadas del mundo

Fuente: WGS84 geográfico EPSG:4326 (longitud, latitud). Proyección métrica local: WGS84 / UTM zona 20 Sur EPSG:32720. Coordenadas del mundo: `X = Este - EsteOrigen`, `Y = altura`, `Z = -(Norte - NorteOrigen)`. Así norte es `-Z`, este es `+X` y 1 unidad Three.js equivale a 1 metro. El origen por zona se guarda en cada JSON; en Ruta 9 coincide con el nodo OSM 3406353322 del comienzo de la muestra.

El código navegador en `GeographicTransform.js` implementa forward/inverse Transverse Mercator acotado al área EPSG:32720. Python usa PROJ mediante pyproj. La prueba automática coteja ida-vuelta; el validador geográfico midió error numérico menor a 0.000000001 m en los puntos comprobados. Esto comprueba consistencia matemática, no exactitud GPS ni adecuación de campo.

QGIS/GPKG se conserva en el CRS proyectado. Los GeoJSON de intercambio usan lon/lat. Las escenas Three no cargan coordenadas UTM absolutas, por lo que evitan magnitudes grandes y mantienen precisión de flotantes.
