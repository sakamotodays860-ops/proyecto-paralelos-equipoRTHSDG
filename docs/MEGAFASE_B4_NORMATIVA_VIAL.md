# Megafase B.4 — normativa vial y educación

**Estado de fase: PARCIAL.** Se verificaron fuentes oficiales accesibles, se creó trazabilidad y un motor modular inicial. PARE y CEDA tienen ejercicios técnicos sintéticos (CEDA se incorporó en B.4.1); B.2/B.3 se reutilizan y conservan explícitamente su carácter simulado. No se habilita examen oficial ni se presenta ningún límite como aplicable a una calle de Yacuiba sin la fuente correspondiente. Ver `MEGAFASE_B4_1_CEDA.md` para la addenda.

## Arquitectura inspeccionada

- Sesión: `frontend/src/simulator/core/DrivingSession.js`, con estados y registro de eventos por ID.
- Control/jugador: `frontend/src/app/UrbanPracticeController.js`, ciclo fijo 60 Hz y controles Q/E existentes.
- Rutas: `frontend/src/data/routes/RouteCatalog.js`, tres candidatos OSM con restricciones/condiciones locales sin verificar.
- Semáforos/tráfico: `PlayerTrafficRules`, `SignalController`, `IntersectionController`, `TrafficSystem` y capas geográficas B.1/B.2.
- Peatones: `PedestrianSystem` y capa geográfica B.3; sus cruces son educativos.
- Progresión arcade: `frontend/src/storage/PlayerProgression.js`; se mantiene independiente, sin añadir premios arcade ni alterar su esquema.

## Entregables funcionales

- `TrafficRuleRegistry.js`: reglas con estado legal/de desarrollo separado.
- `DrivingRuleEngine.js`: `SpeedLimitResolver`, `DrivingEventDetector`, deduplicación/scoring en `DriverEvaluation` y `DrivingInstructor` con cooldown. No se hizo un motor paralelo de sesiones ni de señales.
- Velocidad desconocida como valor por defecto. La clase de calle o la velocidad máxima física no se interpreta como límite legal. Resuelve local verificado > señal aplicable verificada > regla condicionada probada > límite de ejercicio etiquetado > desconocido.
- PARE 3D sintético y línea en la vía técnica; el alto completo antes de la línea es detectable y un cruce sin alto produce omisión. El jugador conduce con las teclas actuales; el E2E usa esas teclas para ambas maniobras.
- Semáforo y peatones existentes se reportan como observaciones simuladas, se mantienen reglas B.2/B.3 y no se sustituyen sus controladores.
- HUD añade límite aplicable/desconocido, score interno, conteo de observaciones e instructor. Al finalizar se muestra resumen básico no oficial.
- Fuentes, condiciones y diferencias de la guía en `NORMATIVA_TRANSITO_BOLIVIA.md`; inventario honesto de señales en `CATALOGO_SENALES_BOLIVIA.md`.

## Qué no se completó

No hay catálogo gráfico completo/conformidad oficial de señales; señales de velocidad y demás grupos están pendientes como reglas. No hay límites verificados para segmentos ni radio urbano confirmado de Ruta 9. PARE/CEDA no están geolocalizados; CEDA solo tiene un ejercicio didáctico, no una regla local validada. No se detecta cambio de carril, dirección contraria, giros, prioridad real de intersección ni ejercicio de rotonda; no hay estacionamiento. El jugador no colisiona físicamente con mallas de peatones y la evaluación de riesgo es observacional. No hay persistencia de evaluación, resultado detallado con duración/distancia consolidada ni interruptor de instructor. Modo aprendizaje/práctica evaluada siguen deshabilitados.

La guía de estudio tiene afirmaciones generales que difieren del texto normativo; ver `NORMATIVA_TRANSITO_BOLIVIA.md`. En particular, el art. 83 del Reglamento describe la circulación giratoria, no otorga por sí solo prioridad absoluta a quien ya está dentro. No se avanzó a B.5 ni B.6.
