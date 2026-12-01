# Contrato de datos de rutas

El catálogo actual en `frontend/src/data/routes/RouteCatalog.js` solo contiene
los tres identificadores y nombres de destino suministrados para el proyecto.
Todos tienen `geometry: null`, `geometryStatus: "unavailable"`,
`distanceKm: null` y `verifiedAt: null`. No se puede iniciar navegación en
ellas.

## Forma objetivo versionada

```js
{
  id, name, description,
  start: { label, coordinate: null },
  destination: { label, coordinate: null },
  geometry: null, geometryStatus: 'unavailable',
  segments: null, lanes: null, intersections: null,
  sidewalks: null, signs: null, signals: null,
  speedLimits: null, crossings: null, parking: null,
  navigationPoints: null, distanceKm: null,
  source: null, license: null, verifiedAt: null, dataDate: null
}
```

Los campos nulos significan desconocido/no cargado; no equivalen a ausencia
confirmada en terreno. Al importar datos, exigir fuente, licencia, fecha,
procedimiento de transformación, revisión y estado por segmento. No rellenar
vacíos por inferencia visual. El escenario técnico vive en otro módulo y no se
incluye en el catálogo oficial.
# Addenda Fase 3 — estados del catálogo

`RouteCatalog.js` diferencia `prototype` (Ruta 9; 300 m), `geography-obtained` (Centro; área sin ruta) y `pending` (Mercado; identidad por confirmar). La geometría navegable usa JSON con `schemaVersion`, EPSG, origen local, fuente, ODbL, fecha, grafo y `prototypePath`. El trazado no hereda legalidad de `maxspeed`; ancho/altura incluyen procedencia. No se deben cambiar estados a ruta completa sin verificación de campo y fuente.
