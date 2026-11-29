# Pipeline Blender → GLB

Ejecutar desde la raíz: `blender --background --python geography/blender/generate_assets.py`. Blender 5.0.1 genera diez recursos procedurales originales en `frontend/public/models/`; no se instalan complementos y no se dejan archivos `.blend` temporales.

Activos: `residential_1f`, `commercial_store`, `residence_2f`, `street_light`, `traffic_signal`, `pedestrian_signal`, `bench`, `tree`, `curb`, `barrier`. Son props low-poly genéricos, no geolocalizados. La vista carga `tree.glb` con `GLTFLoader` en un visor de biblioteca explícitamente separado del mapa. Materiales Principled conservan los colores base en glTF.

Los diez GLB suman 93,368 bytes; cada uno ocupa entre 2.1 y 15.4 kB (`du -b frontend/public/models/*.glb`). Blender avisa que Draco no está disponible, pero exporta GLB sin esa compresión y la importación se prueba en Playwright. No hay texturas externas ni bibliotecas `.blend` pesadas.
