# Biblioteca compartida de assets 3D

## Inventario existente

`frontend/public/models/` contiene diez GLB generados por el pipeline del proyecto: `commercial_store`, `curb`, `bench`, `street_light`, `pedestrian_signal`, `tree`, `residential_1f`, `traffic_signal`, `barrier` y `residence_2f`. Se reutilizan, sin regeneración en esta sesión. Su presencia/carga en el preview no acredita que cada asset esté integrado en los tres escenarios.

El sistema arcade mantiene sus vehículos existentes. No hay evidencia de ocho modelos urbanos separados (compacto, sedán, pickup, SUV, furgón, camión, bus y moto), ni de indicadores funcionales en todos ellos.

## Procedencia y pendientes

Los modelos son procedurales del proyecto; no se importaron texturas externas. Consultar `geography/blender/generate_assets.py` y `docs/PIPELINE_BLENDER_GLB.md`. Pendiente: inventario de polígonos/escala GLB, prueba de GLTFLoader por asset, variantes arquitectónicas deterministas, materiales compartidos y validación de colisiones/orientación vehicular.
