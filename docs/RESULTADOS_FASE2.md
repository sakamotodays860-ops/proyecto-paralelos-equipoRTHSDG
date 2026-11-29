# Resultados — Fase 2

## Verificación

| Comprobación | Resultado |
| --- | --- |
| Pruebas unitarias frontend | 59 casos, aprobados |
| Playwright Chromium | 3 specs, 3 aprobados: visual de 12 pantallas, smoke de menú/arcade/Three.js, flujo de práctica |
| Build Vite | aprobado; se mantiene aviso de chunk principal mayor de 500 kB |
| Errores JS críticos en navegador | ninguno en los specs aprobados |
| Aviso de navegador | `PCFSoftShadowMap` eliminado, Three.js cae a `PCFShadowMap` |

## Bundle y oportunidades

| Artefacto JS | Fase 1 | Fase 2 | Cambio minificado / gzip |
| --- | ---: | ---: | ---: |
| Entrada principal | 768,22 kB / 201,22 kB | 786,06 kB / 206,11 kB | +17,84 / +4,89 kB |
| Chunk urbano diferido | 10,99 kB / 3,89 kB | 12,40 kB / 4,36 kB | +1,41 / +0,47 kB |

No se generó un desglose por módulo con analizador de bundle: las cifras son
artefactos medidos por Vite. La entrada importa el menú/código existente y
Three.js; el nuevo módulo de práctica permanece separado. A futuro, analizar
con source map/visualizador, extraer menús arcade y pantallas pesadas a
chunks bajo demanda y medir su impacto en carga. Revisar también
instancias/materiales/render loop y el aviso de sombra: el fallback de Three.js
evita un bloqueo, pero conviene normalizar la configuración tras revisar los
perfiles y renderizadores. No se tocó calidad gráfica ni se descargaron
dependencias.

Playwright usa `127.0.0.1:5176` porque 5175 estaba ocupado; no se detuvo el
proceso ajeno. Su servidor de prueba se inicia desde `playwright.config.js`.
Los specs mockean `/api/health`, así que no acreditan integración real del
API. El resultado C++/OpenMP histórico de Fase 1 permanece en
`docs/RESULTADOS_FASE1.md`; el detalle de benchmarks está en
[`RESULTADOS_RENDIMIENTO.md`](RESULTADOS_RENDIMIENTO.md). Los documentos
históricos no fueron modificados. El laboratorio muestra mediciones de la
ejecución actual; sus resultados históricos siguen separados de esa salida.

## Clasificación de funcionalidades

| Funcionalidad | Estado |
| --- | --- |
| Marca, tokens, componentes base y pantallas educativas | **Completada y probada** en Chromium/tamaños objetivo |
| Navegación arcade ↔ educativa, foco en encabezado, ajustes | **Completada y probada** |
| Tres rutas y modos guiados/teoría/examen | **Parcial**: catálogo/estados listos; geometría y contenido curricular pendientes |
| Garaje con modelos actuales | **Completada y probada** como vista provisional; datos no homologados |
| Perfil/progreso y recompensas educativas | **Parcial**: estados sin datos; persistencia y reglas pendientes |
| Laboratorio paralelo | **Completado y probado** para salida de ejecución actual; benchmarks históricos quedan en el informe preservado |
| HUD/práctica técnica | **Completada y probada** como prototipo sintético; navegación real/legal pendiente |
| Multijugador educativo | **Pendiente**; el multijugador arcade sigue accesible desde NEON RUSH |
| Carga diferida/análisis granular del bundle y medición AA automática | **Pendiente** |

## Ejecución

Desde `frontend/`: `npm test`, `npm run build`, `npm run test:e2e`.
Servidor de desarrollo: `npm run dev -- --host 127.0.0.1 --port 5174`;
si 5174 está ocupado, usar `--port 5177`. Playwright reserva 5176.

## Cambios de regresión hallados

El flujo completo encontró que `data-screen="home"` desde la plantilla arcade
se interpretaba como inicio arcade. Se agregó destino explícito
`educationHome`, conservando el retorno `home` de páginas arcade al menú
arcade. En el HUD, reglas `display:flex/inline-flex` prevalecían sobre el
atributo HTML `hidden`; se añadió regla educativa de precedencia para que los
estados de sesión oculten controles correctamente. Una prueba de frenado
alcanzaba el límite espacial antes de probar el freno; el caso ahora usa
límites amplios para aislar aceleración/frenado sin relajar los asertos.

La prueba de conducción también reveló dirección NaN si faltaban claves de
steer; la implementación convierte explícitamente entradas booleanas a 0/1.
Está cubierta por aserto de finitud. Esto conserva el modelo y el escenario,
sin cambiar vehículos ni progresión arcade.

## Estado de alcance

Las 49 pruebas originales siguen incluidas en los 59 casos actuales; no se
redujeron expectativas. El catálogo de rutas, el perfil sin persistencia y la
disponibilidad de lecciones reflejan límites reales del proyecto. No es una
certificación vial. La compilación avisa que el chunk principal minificado
supera 500 kB; la separación/lazy-loading se reserva para una optimización
futura evaluada con herramientas de bundle. No se redujo calidad gráfica.
