# Generación procedural de escenarios

`RoadMeshGenerator.js` convierte polilíneas locales en tiras de malla con ancho observado o estimado explícitamente, conserva tags OSM en `userData` y usa materiales compartidos. `BuildingGenerator.js` valida anillos cerrados, rechaza autointersecciones, extruye huellas y genera detalles deterministas. La altura porta su `heightSource` y no se comunica como medición si fue estimada.

`GeographicWorldLoader.js` valida esquema, ruta, licencia, longitud preview y coordenadas antes de cargar. `GeographicDrivingView.js` genera terreno plano provisional, carretera y edificios y muestra GLB únicamente en un visor de biblioteca separado, sin geolocalizarlo. El minimapa se dibuja desde las mismas vías y polyline del mundo. La conducción reutiliza `UrbanPracticeController`; el entorno sintético continúa aparte.

Colisión actual: los puntos del vehículo no pueden entrar en huellas de edificios, más un rectángulo de límites del tramo. No hay colisión de casco del coche, acera, curva de carretera o paredes interiores. El suelo plano no representa elevación local. La malla vial es vista previa y no resuelve todavía uniones topológicas complejas, rotondas ni puentes/túneles con colisión por capa.

No se colocan árboles, postes ni semáforos por inferencia. Para futura densidad se deben agrupar recursos por material y usar instancias, sectores espaciales y LOD, conservando IDs fuente.
