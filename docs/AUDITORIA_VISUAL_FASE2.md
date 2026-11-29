# Auditoría visual — Fase 2

## Capturas

Doce referencias quedan en `frontend/artifacts/playwright/phase2/`:

1. bienvenida; 2. menú educativo 1920×1080; 3. rutas 1280×720; 4. modos
1024×768; 5. garaje; 6. perfil sin datos; 7. laboratorio; 8. práctica
preparada; 9. HUD activo; 10. pausa; 11. configuración; 12. menú
1366×768. `before/` contiene copias de las capturas previas para contraste.
No se sobrescribieron dichas copias ni los artefactos de estabilización.

## Revisión

- Bienvenida: una acción principal y configuración secundaria; marca y nota
  de producto en desarrollo.
- Menú: propósito educativo primero, datos pendientes visibles; NEON RUSH
  está enlazado al pie como modo arcade secundario.
- Rutas/modos: contenidos no implementados no parecen activos; rutas no se
  dibujan ni se habilitan sin geometría corroborada.
- Garaje: reutiliza vista 3D; aclara que modelo y dimensiones son
  procedurales. Perfil no inventa métricas y separa recompensas.
- Laboratorio: panel técnico independiente y etiqueta de carga sintética;
  disponibilidad refleja el endpoint en el momento de captura.
- HUD: velocidad y unidad, cap técnico no legal, límite desconocido,
  controles, pausa/reanudación y destino sintético. No hay score o
  infracciones durante la marcha.
- 1024, 1280, 1366 y 1920 px pasan la comprobación automatizada de overflow
  horizontal incluida en el flujo de diseño. Se revisaron capturas con
  Chromium.

## Hallazgos/límites

El garaje conserva la estética de modelos arcade existentes por reutilización;
se identifica como modelo sintético provisional. Algunas pantallas exceden
la altura del viewport y usan scroll vertical normal. En este entorno Three.js
emite un `console.warn` de compatibilidad `PCFSoftShadowMap` retirado; Three.js
usa el fallback `PCFShadowMap`. No se observó error crítico de consola ni
`pageerror` en los flujos aprobados. La prueba enmascara `/api/health`; no
representa integración real del backend en navegador. Contraste AA diseñado
pero no medido de forma automática en esta fase.

Las capturas son evidencia de implementación, no aprobación geográfica o
municipal.

El bundle principal pasó de 768,22 kB minificados (201,22 kB gzip) a
786,06 kB (206,11 kB gzip); el chunk de práctica pasó de 10,99 kB
(3,89 kB gzip) a 12,40 kB (4,36 kB gzip). El aviso Vite de chunk principal
mayor de 500 kB permanece. No se generó desglose por módulo; las prioridades
futuras son analizar módulos Three.js/juego existentes y cargar pantallas
pesadas por demanda, midiendo el efecto antes de modificar.
