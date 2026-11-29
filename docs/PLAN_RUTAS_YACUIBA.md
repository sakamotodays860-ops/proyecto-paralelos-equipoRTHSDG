# Plan de rutas — Yacuiba

## Estado

Son tres corredores preliminares definidos por el encargo del proyecto. Esta
Fase 0 no consultó un extracto geográfico de Yacuiba ni verificó circulación,
longitud, carriles, accesos, señalización o puntos de interés. No se debe
dibujar ni codificar geometría a partir de este documento.

## Rutas iniciales

| Ruta | Anclas indicadas por el encargo | Objetivos educativos | Dato pendiente y puerta de validación |
| --- | --- | --- | --- |
| 1 — Ruta 9 | Rotonda Los Libertadores en dirección a Campo Pajoso | Incorporación, carriles, límites, distancia segura y prioridades | Geometría de salida, intersecciones y llegada; si la propuesta de 2–3 km existe dentro del corredor; carretera/urbano, límites y cambios de sección; confirmación local |
| 2 — Mercado Petrolero | Rotonda Los Libertadores hacia el Mercado Petrolero y alrededores | Zona comercial, tráfico, peatones, motocicletas, estacionamiento y conducción defensiva | Identidad y punto de llegada exactos, perímetro, accesos actuales, cruces, aceras, carga/estacionamiento, flujo horario y señalización |
| 3 — Centro | Alrededores de Plaza 12 de Agosto y calles céntricas | Semáforos, intersecciones, PARE, sentidos, prioridades y estacionamiento | Calles seleccionadas, sentidos vigentes, semáforos/señales, geometría y estacionamiento; validar en sitio/autoridad |

Los objetivos son temas de aprendizaje solicitados, no aseveraciones de que
cada elemento exista hoy en cada tramo. No se añaden calles nominales ni
coordenadas hasta recopilar y contrastar fuentes.

## Revisión normativa pendiente

Como punto de partida documental se encontraron el texto del [Código
Nacional de Tránsito en la Gaceta Oficial](https://gacetaoficialdebolivia.gob.bo/normas/verGratis_gob/5941)
y el [Reglamento alojado por el Ministerio de Gobierno](https://web.mingobierno.gob.bo/wp-content/uploads/2025/09/LEY-3988-CODIGO-NAL-DE-TRANSITO-Y-SU-REGLAMENTO.pdf).
Son documentos base de 1973/1978, no prueba de que el texto consolidado
contenga todas las modificaciones vigentes en 2026 ni de cómo se señaliza
cada intersección local. Antes de codificar teoría, límites, sanciones o
prioridades, revisar reformas posteriores en la Gaceta y obtener validación de
una autoridad/profesional local. Esta Fase 0 no transcribe ni interpreta
artículos como reglas de juego.

## Ficha requerida por segmento

Antes de aceptar un trayecto, documentar:

- ID estable de ruta y segmento, versión y fecha de snapshot de datos.
- Coordenadas/feature IDs de origen y destino comprobados; fuente y licencia.
- Secuencia de vías e intersecciones, sentidos/giros, continuidad, accesos y
  si la geometría fue trazada en terreno o derivada de OSM.
- Atributos tal como están en la fuente, ausentes y contrastados; separar dato
  medido, tag OSM, interpretación y valor simulado.
- Fotos/referencias autorizadas de señales y escena, con fecha y ubicación;
  evitar datos personales de peatones/placas.
- Objetivo pedagógico, condición de aparición y resultado observable.
- Pruebas de conectividad de ruta, colisiones, giros, HUD, paradas y fallback
  si una señal/dato no está verificado.
- Aprobación de revisión geográfica/local y revisión del contenido vial.

## Criterios de cobertura educativa (no geometría)

- **Ruta 9:** incluir oportunidades seguras para incorporación y mantener
  espacio; la velocidad mostrada depende de límite vigente del segmento.
- **Mercado:** representar variabilidad de usuarios y visibilidad. Peatones y
  motos no se generan por volumen aleatorio sin interacción y reglas.
- **Centro:** enseñar anticipación ante intersecciones; no afirmar prioridad
  cuando los signos/código/condición son desconocidos.

## Verificación de recorrido

1. Obtener trazado candidato y metadatos de fuente en GeoJSON/GPKG, con fecha.
2. Corroborar puntos con cartografía oficial disponible, datos OSM y revisión
   visual/terreno autorizada; cada fuente conserva una identidad/licencia.
3. Detectar gaps (sentido, giro, anchura, señal, semáforo, velocidad) y
   mantenerlos como desconocidos hasta resolverlos.
4. Revisar con una persona local competente y con responsable del contenido
   vial; una imagen satelital no verifica la señal actual.
5. Aprobar un manifiesto de ruta y un paquete de prueba con casos del recorrido.

La ruta se considera “lista para modelado” solo con cadena de origen/destino
conectada, revisión temporal y de circulación, licencia anotada y vacíos
críticos resueltos. La posterior malla visual puede simplificar detalles, pero
no cambiar topología, accesos o decisiones didácticas.
# Addenda Fase 3 — estado geográfico (2026-11-23)

La Ruta 9 cuenta únicamente con un preview de 300 m sobre OSM way 1482120643, inicio node 3406353322; no es todavía el viaje hasta Campo Pajoso. El pin de Mercado Petrolero ya fue aportado y se contrastó contra el recorte existente; way 628810849 coincide espacialmente con el punto pero su nombre OSM es Mercado Campesino (2018), por lo que la identidad actual sigue sin confirmar. Centro tiene zona de datos alrededor de Plaza 12 de Agosto way 333201692, pero ningún recorrido. Ver `GEOGRAFIA_YACUIBA.md` y `ESTADO_EJECUCION.md`.
