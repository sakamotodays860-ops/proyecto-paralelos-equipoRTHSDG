# Recursos visuales de señalización — actualización J.3.9

## Revisión del nuevo archivo

Se inspeccionaron visualmente las seis páginas de `senales_de_transito_2.pdf` (27-11-2026). El PDF contiene una imagen raster por página; las páginas no ofrecen texto extraíble ni crédito/licencia visible. Sus metadatos de autoría y licencia no identifican titular, fuente original, permiso de reproducción ni licencia abierta. La ausencia de marca de agua visible, incluida la imagen de aeropuerto, no se considera autorización.

| Página | Contenido observado | Contraste técnico | Decisión de uso de la imagen recibida |
|---:|---|---|---|
| 1 | Rombo amarillo, borde negro y flecha que curva a la derecha | Coincide en significado general con advertencia P-1b del Manual Interamericano; la página no indica variante/ángulo ni origen del dibujo | No se copia. Esquema SVG original y atribuido en la guía |
| 2 | Rombo amarillo con peatón y franjas | Corresponde en sentido general a advertencia de proximidad de paso P-31; la marca de cruce sobre calzada es un elemento distinto | No se copia. Esquema SVG original y atribuido |
| 3 | Círculo de prohibición sobre dos vehículos; uno coloreado rojo | Coincide en significado con R-7. La referencia técnica muestra dos pictogramas negros; la diferencia del vehículo rojo se registra como divergencia gráfica | No se copia. Esquema SVG propio siguiendo la referencia, no el pictograma del PDF |
| 4 | Semáforo vertical con rojo, amarillo y verde | Orden y colores coinciden con la disposición vertical descrita en la referencia | No se copia. Esquema SVG original |
| 5 | Fotografía/ilustración de calzada con doble línea central amarilla continua | Coincide para ciertos casos del manual (carretera rural de cuatro o más carriles; calle urbana de cuatro o más carriles, con excepción de canales reversibles). El PDF no identifica el tipo de vía fotografiada | No se copia. Diagrama SVG propio, acompañado de alcance y advertencia de no generalizar |
| 6 | Campo cuadrado azul con avión blanco | La referencia consultada describe I-21 como señal informativa azul rectangular con pictograma de avión negro; existe diferencia de forma/color/pictograma | **No incorporada.** Autoría/licencia no identificadas y representación no coincidente en todos los rasgos con I-21 |

## Estado de integración

Se añadieron cinco ilustraciones SVG elaboradas para el proyecto (no extractos ni trazados de las páginas del PDF): curva P-1b, proximidad de cruce P-31, prohibición R-7, semáforo de tres lentes y doble línea central continua. En la guía se identifican como **ilustración educativa**, con alt text, categoría, significado, respuesta de conducción, ejemplo y fuente técnica.

La referencia usada es el Manual Interamericano de Dispositivos de Control del Tránsito, disponible en el repositorio institucional UNASEV de Uruguay. Es una referencia técnica histórica (OEA/COPACA), no evidencia de instalación en Yacuiba ni de adopción municipal actual. El Código boliviano consultado remite al Manual Interamericano, pero no se pudo verificar aquí una edición consolidada vigente ni una regla municipal para cada señal. Por ello la UI mantiene visible “aplicación local pendiente”. No se rotulan las imágenes como fotografías documentales u oficiales.

| Recurso | Revisión | Significado/diseño | Derechos/uso | Incorporación |
|---|---|---|---|---|
| Pág. 1, curva derecha | REVISADA | Contraste técnico general con P-1b | Raster original no reutilizado; SVG original del proyecto | INCORPORADA como ilustración educativa |
| Pág. 2, paso peatonal | REVISADA | Contraste general con P-31 | Raster original no reutilizado; SVG original del proyecto | INCORPORADA como ilustración educativa |
| Pág. 3, no adelantar | REVISADA | R-7; divergencia de color del auto documentada | Raster original no reutilizado; SVG original del proyecto | INCORPORADA como ilustración educativa |
| Pág. 4, semáforo | REVISADA | Secuencia vertical contrastada | Raster original no reutilizado; SVG original del proyecto | INCORPORADA como ilustración educativa |
| Pág. 5, doble línea | REVISADA | Función/color para tipos concretos de vía | Raster original no reutilizado; SVG original del proyecto | INCORPORADA como ilustración educativa con alcance limitado |
| Pág. 6, aeropuerto | REVISADA | Diferencias con I-21 | Licencia, autor y procedencia pendientes | NO INCORPORADA |
| Gestos de agente | No hay lámina aportada | Gestos específicos no verificables con el material disponible | Fuente e imagen legible pendientes | Sin imagen; se conserva explicación textual prudente |

## Referencias

- Código Nacional de Tránsito y Reglamento, compilación institucional del Ministerio de Gobierno: <https://web.mingobierno.gob.bo/wp-content/uploads/2025/09/LEY-3988-CODIGO-NAL-DE-TRANSITO-Y-SU-REGLAMENTO.pdf>. El texto consultado menciona el Manual Interamericano (art. 61); no se toma como confirmación de consolidación legal actual.
- UNASEV, repositorio institucional: *Manual Interamericano de Dispositivos para el Control del Tránsito de Calles y Carreteras*, OEA/COPACA. P-1b p. impresa 53; P-31 p. 63; R-7 p. 39; I-21 p. 82; semáforos pp. 175–177; líneas centrales pp. 117–119. <https://www.gub.uy/unidad-nacional-seguridad-vial/sites/unidad-nacional-seguridad-vial/files/documentos/publicaciones/Manual%20Interamericano%20de%20Dispositivos%20de%20Control.pdf>
- Administradora Boliviana de Carreteras, MI/SGC-002 v3 (2022), catálogo que confirma la existencia de un manual de dispositivos de control entre la documentación ABC, pero no confirma por sí solo una edición aplicable al ámbito urbano municipal: <https://www.abc.gob.bo/wp-content/uploads/2025/09/MI-SGC-002-v3.pdf>.

La copia del Manual Interamericano alojada por UNASEV conserva el crédito “Cortesía de HORIZONTES DE VIAS Y SEÑALES C.A.” y “Sin valor comercial”; sus diagramas no se copiaron. Las SVG del proyecto son dibujos propios basados en la descripción técnica y no en la reproducción de esos diagramas.
