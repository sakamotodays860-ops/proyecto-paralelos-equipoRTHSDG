# Estrategia geográfica y de assets

## Fuentes y alcance

- **OpenStreetMap:** candidatos para ejes de vía, nodos, huellas de edificios,
  cruces y atributos etiquetados. Es base comunitaria editable; cobertura y
  atributos locales pueden variar. Consultar una extracción acotada y fechada
  en Overpass o archivo regional durante preparación, no por petición de cada
  cliente/jugador. El API Overpass es de solo lectura y los servidores
  públicos comparten capacidad; almacenar un snapshot y revisar la política
  vigente del servidor elegido
  ([Overpass API](https://wiki.openstreetmap.org/wiki/Overpass_API)).
- **GeoBolivia / Geoportal INE:** buscar capas oficiales de referencia,
  límites y contexto territorial. Leer metadatos, resolución, licencia y
  limitaciones por capa antes de usar. El Geoportal INE declara un alcance
  geoestadístico y referencial para sus mapas, por lo que no se debe usar como
  levantamiento topográfico de una calle
  ([GeoBolivia](https://geobolivia.planificacion.gob.bo/),
  [Geoportal INE](https://geoportal.ine.gob.bo/)).
- **Revisión de campo/fuentes locales:** validar alineación, circulación y
  señal presente; no registrar rostros, matrículas ni conversaciones salvo
  necesidad y permiso documentados.
- **DEM, ortofoto, imágenes, edificios/monumentos:** solo si el proveedor
  publica alcance, fecha, precisión y licencia compatible con modelado y
  distribución. Tener mapa visible no significa que sus teselas puedan
  descargarse o usarse como textura.

## Flujo de producción propuesto

1. **Inventariar:** por dataset registrar proveedor, URL/cobertura, descarga,
   versión/fecha, CRS, escala/resolución, licencia, atribución, procesado y
   responsable.
2. **Extraer:** seleccionar únicamente corredores acordados y margen técnico
   pequeño. Consultar roads/buildings/amenities cuando necesarios; preservar
   tags originales y feature IDs. Respetar política y disponibilidad de
   Overpass; consulta única/reproducible y cache local versionado.
3. **Controlar en QGIS:** fijar CRS del proyecto, validar geometría/topología,
   conectar segmentos, revisar gaps y duplicados, aislar datos fuente frente
   a edición/atributos inferidos y exportar GeoPackage maestro más GeoJSON de
   intercambio.
4. **Corroborar:** comparar eje/edificios con otra fuente autorizada y
   fotografía de referencia/terreno cuando el detalle cambie seguridad o
   enseñanza. Mantener observaciones en un `route_manifest` y no en notas
   dispersas del artista.
5. **Modelar en Blender:** importar vectores/relieve mediante flujo probado
   (BlenderGIS es una opción de edición, no una dependencia runtime). Su
   upstream documenta Shapefile, raster/GeoTIFF y OSM XML; GeoJSON/GPKG debe
   verificarse con la versión elegida o convertirse en QGIS a un formato
   probado, dejando conversión y CRS en manifiesto. Construir
   road mesh, aceras, terreno, edificios y señalización en capas separadas;
   alturas desconocidas no se presentan como observadas.
6. **Exportar:** GLB/glTF por bloques/zonas con origen local y metadata del
   paquete; escala métrica consistente, pivote y ejes anotados; colisiones
   simplificadas como assets separados. Blender documenta exportación glTF/GLB
   ([Blender glTF 2.0](https://docs.blender.org/manual/en/5.2/addons/scene_gltf2.html)).
7. **Integrar:** GLTFLoader en Three.js, mantener `ScenarioDefinition` y malla
   separadas; cargar cerca del jugador, descartar lejos, liberar recursos y
   validar transiciones entre bloques. Repeticiones (postes/árboles) pueden
   usar `InstancedMesh` cuando comparten geometría/material
   ([GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html),
   [InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html)).

## CRS y coordenadas Three.js

GeoJSON RFC 7946 representa coordenadas en WGS 84 como longitud, latitud en
grados decimales; no interpretar el orden como latitud/longitud
([RFC 7946](https://www.rfc-editor.org/info/rfc7946/)). GeoJSON se conserva en
ese CRS en la frontera de intercambio. Para modelar y medir, reproyectar en
QGIS a un CRS métrico apropiado y almacenar su EPSG en manifest.

**Candidato, sujeto a comprobar las coordenadas reales:** WGS 84 / UTM zona 20S,
EPSG:32720, cubre longitudes 66°W–60°W en hemisferio sur y usa metros
([ficha EPSG:32720](https://epsg.io/32720)). No fijar este CRS hasta comprobar
que los anchors/localizaciones definitivos están dentro de su área de uso y
que las transformaciones fuente tienen datum correctamente identificado.

Después de reproyectar un punto a Este/Norte (E,N), seleccionar un origen
`(E0,N0)` real y aprobado, próximo al bloque de escena. La conversión para
Three.js de eje Y vertical queda:

```text
x_local =  (E - E0) * escala
y_local =  altura_metrica - altura_origen
z_local = -(N - N0) * escala
```

`escala=1` significa un metro de terreno por unidad Three. El signo de Z fija
convención del juego; documentarla y probar puntos cardinales. La altura debe
usar un datum/resolución conocida; GeoJSON puede omitir elevación, por lo que
`y=0` sin fuente solo expresa terreno plano simulado, no altitud observada.
No usar lat/long directamente como unidades de malla ni alimentar Three con
coordenadas UTM globales grandes.

## Capas, incertidumbre y nivel de detalle

- **Vial:** centerline + grafo dirigido, IDs de intersección, sentido,
  geometría de carriles, giros y restricciones. Guardar por separado
  `source_value`, `normalized_value`, `confidence`, `source_id`, `valid_at`.
- **Calzada/aceras:** anchura desde tag/medición con calidad; faltante no es
  un carril inferido. Las mallas pueden ser visualmente simples sin deformar
  conectividad ni área peatonal.
- **Edificios:** huella como hecho cuando proviene de dataset; altura/número de
  plantas solo medidos/tagged, de otro modo masa genérica marcada simulada.
- **Terreno/vegetación/monumentos/señales:** entidad separada con fuente,
  fecha y escala. Elemento legal visible exige verificación local.
- **LOD:** proximidad por zonas, edificios lejanos como instancias/mallas
  simplificadas, colisión simple solo donde el aprendizaje la necesita,
  texturas comprimidas por dispositivo, sombra solo cerca y atlas/materiales
  compartidos después de perfilar.
- **No streaming de OSM en ejecución:** empaquetar snapshot derivado,
  atribución, fecha y licencia para que el recorrido siga siendo estable y
  funcione offline.

## Licencias y cadena de custodia

OpenStreetMap publica datos bajo ODbL y requiere crédito visible a sus
contribuidores y referencia a licencia; sus condiciones para bases derivadas
y obras producidas dependen del tipo de uso
([OSM copyright/licencia](https://www.openstreetmap.org/copyright/sp)). No
inferir que toda malla/render tiene automáticamente la misma licencia ni que
un render elimina obligaciones sobre una base derivada: analizar exactamente
qué se distribuye y cumplir texto completo ODbL.

Para cada asset independiente (DEM, foto, textura, audio, vehículo GLB, fuente)
guardar licencia, atribución y permiso comercial/no comercial. Rechazar
capturas de Street View/teselas como texturas salvo autorización específica.
La licencia GPL del addon BlenderGIS no cambia la licencia de los datos que
importa; verificar versión, compatibilidad de Blender y procedencia desde el
[repositorio del proyecto](https://github.com/domlysz/blendergis) antes de
instalarlo. No instalar QGIS, Blender, BlenderGIS, datasets ni herramientas
en esta fase.
# Addenda Fase 3

Se obtuvieron extractos acotados para las tres zonas mediante OSM API 0.6 después de fallos 504/timeout de Overpass. La zona del Mercado es candidata solamente y no identifica de manera confirmada al Mercado Petrolero actual. El JSON de Ruta 9 usa EPSG:32720, ejes X Este, Y arriba, Z sur y origen local; el prototipo corto conserva estado preview. No se deben interpretar `maxspeed` de OSM ni anchos/alturas estimados como normativa o medición. Fuentes y extractos: `FUENTES_GEOGRAFICAS.md`.
