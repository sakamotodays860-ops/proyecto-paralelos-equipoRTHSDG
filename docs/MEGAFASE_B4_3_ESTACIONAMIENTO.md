# Megafase B.4.3 — estacionamiento, reversa y maniobras de precisión

**Estado consolidado B.4.3 + B.4.3B: COMPLETADO en tres ejercicios sintéticos.** La entrega inicial de B.4.3 añadió batería; B.4.3B añadió y validó paralelo y batería con entrada obligatoria en reversa. La Megafase B.4 general sigue **PARCIAL**.

## Alcance implementado

- `ParkingTrainingScenario.js` define una zona sintética independiente de Yacuiba, con pasillo de circulación, plaza P1 marcada, bordillo de tope y dos vehículos aparcados. No modifica datos OSM ni afirma que la plaza exista en una zona real.
- `ParkingGeometry.js` y `ParkingManeuverDetector.js` usan rectángulos orientados (SAT y comprobación de esquinas) para detectar entrada, ocupación completa con margen, orientación, detención, uso de R, exceso de velocidad de maniobra y contactos tipados. Los contactos se deduplican mientras el contacto persiste y se vuelven a habilitar tras separarse.
- La huella se toma del catálogo `neon-starter` (4,1 × 1,9 m de catálogo) y la escala visual/técnica existente de 0,5; la huella calculada para el ejercicio es 2,05 × 0,95 m. No es una medida homologada del vehículo real.
- El detector se conecta a `DrivingRuleEngine`, instructor, sesión y puntuación existentes. La recompensa solo se aplica si el vehículo está dentro, alineado, detenido, con freno de estacionamiento activado y sin contactos registrados. Contactos y velocidad de maniobra tienen penalizaciones configurables.
- R selecciona marcha atrás y F selecciona avance con el vehículo detenido. Espacio activa/desactiva el freno de estacionamiento. Esto reutiliza el estado de marcha R/D, límite de velocidad en reversa y deceleración de freno que ya existían; no implementa una caja manual completa. El cambio de marcha durante movimiento se rechaza.
- Finalizar registra el intento fallido cuando no se ha completado. Reiniciar restaura estado, indicadores, freno, detector, colisiones y escenario.

## Criterios del ejercicio

La plaza mide 4,8 × 3,4 m y el margen de ocupación es configurable (0,12 m por lado). Se usa tolerancia angular de 0,18 rad y velocidad de detención de 0,06 m/s. El aviso de velocidad se activa por encima de 2,5 m/s a menos de 8 m de la plaza. Estos valores son umbrales internos de juego, no normativa ni examen oficial.

La escena incluye las etiquetas «SIMULACIÓN · PLAZA P1». No utiliza semáforos o cruces reales. Las densidades, tolerancias y puntos de la plaza no describen tránsito observado.

## Referencia normativa

La matriz mantiene BO-PARK-01 como norma general verificada y aplicación local pendiente. El Reglamento consultado trata estacionamiento y restricciones en arts. 121–128; el art. 123 contempla estacionamiento transversal/oblicuo cuando esté permitido; el art. 125 trata precauciones antes de abandonar el vehículo, incluyendo motor apagado, marcha y freno de estacionamiento; el Código art. 47 trata señalizar la parada/partida. La plaza del ejercicio no se presenta como autorización real ni como ubicación legal. No se implementan multas. Fuente primaria consultada: [compilación del Ministerio de Gobierno](https://web.mingobierno.gob.bo/wp-content/uploads/2025/09/LEY-3988-CODIGO-NAL-DE-TRANSITO-Y-SU-REGLAMENTO.pdf). La vigencia consolidada y el Manual de Dispositivos aplicable deben confirmarse institucionalmente.

## Pruebas y evidencias

- Pruebas unitarias: `cd frontend && npm test` aprobó 18/18 archivos. `frontend/tests/parking-maneuver.test.js` cubre huella parcial, orientación, detención, freno, contactos tipados/deduplicados, prevención de recompensa tras colisión, reversa, reset y compatibilidad con ejercicios existentes. Las suites generales incluyen PARE, CEDA, giros, direccionales y rotonda.
- Build: `cd frontend && npm run build` aprobado; el chunk principal permanece en ~851 kB y Vite conserva su aviso de tamaño >500 kB.
- Playwright: `cd frontend && npm run test:e2e` aprobó 10/10 pruebas en 7,6 min. El caso de estacionamiento conduce mediante teclado, produce intento incorrecto, selecciona y utiliza R, entra físicamente al espacio, detiene/asegura el auto, muestra resultado y reinicia. No modifica directamente el estado ni la puntuación.
- Capturas reales de Chromium/Playwright, conservadas en `frontend/artifacts/playwright/phase_b_4_3/`: `01-plaza-inicial.png`, `02-evaluacion-posicion-incorrecta.png`, `03-aproximacion.png`, `04-marcha-atras.png`, `05-maniobra-y-obstaculos.png`, `06-posicion-correcta.png` y `07-evaluacion-completada.png`. La captura correcta registra `x=9,51 m`, `z=-6,90 m`, rumbo `1,557 rad`, 0 contactos y 100/100.
- `git diff --check`: aprobado.

## Limitaciones y pendiente

- La entrega original B.4.3 permaneció parcial hasta que B.4.3B añadió paralelo y reversa; ambos modos ya tienen validación E2E.
- La reversa se demuestra como control seleccionable y evento observado; no se exige en la solución de batería.
- El sistema inmoviliza el vehículo al detectar intersección de huellas con un obstáculo sintético. No sustituye un solver rígido de colisión ni evalúa daños.
- No se obtuvo medición de FPS del escenario desde la ejecución E2E; SwiftShader y el hardware físico no se deben confundir. El render usa el viewport y modelo existentes, escena acotada, geometrías/materiales reutilizados donde aplica, y libera texturas/materiales/geometrías en `destroy()`.
- El juego no implementa apagado de motor ni simulación de llave/ignición que permitiría completar todas las acciones descritas por el art. 125.
- No se modificaron backend, física base, rutas OSM, B.1–B.3 ni maniobras anteriores.

## Addenda B.4.3B — modalidades añadidas

La continuación B.4.3B añade y selecciona desde el mismo menú los ejercicios de estacionamiento paralelo y de batería con entrada en reversa. Ambos reutilizan el detector B.4.3. Sus criterios, controles, pruebas y capturas se describen en [MEGAFASE_B4_3B_ESTACIONAMIENTO_COMPLETO.md](MEGAFASE_B4_3B_ESTACIONAMIENTO_COMPLETO.md). Las tres modalidades están implementadas y probadas; el estado global B.4 continúa PARCIAL por trabajo ajeno a este sprint.

En la primera suite global, el E2E histórico de batería aún escribía tres capturas de aproximación en su ruta fija original. Después se configuraron rutas `revalidation-*` timestamped y las ejecuciones globales posteriores conservan evidencia previa en lugar de reemplazarla.
