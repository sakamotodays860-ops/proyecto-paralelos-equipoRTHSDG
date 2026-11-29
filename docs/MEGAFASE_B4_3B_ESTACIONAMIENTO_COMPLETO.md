# Megafase B.4.3B — estacionamiento paralelo y en reversa

**B.4.3B: COMPLETADO en ejercicios educativos sintéticos.** El estacionamiento paralelo y la entrada en reversa se conducen con controles normales, evalúan trayectoria/posición final y tienen pruebas unitarias y E2E. Junto con la batería B.4.3, quedan disponibles las tres modalidades. La Megafase B.4 completa continúa **PARCIAL**.

## Modalidades

| Selector | Modo de ingreso | Criterios específicos |
|---|---|---|
| Estacionamiento en batería | Adelante, ejercicio original B.4.3 | Huella completa, orientación por eje de plaza, detención, freno de estacionamiento y cero contactos para recompensa |
| Estacionamiento paralelo | Reversa con curva y contracurva | Entrada cruzando el límite de plaza en R, direccional derecha observada, huella dentro, desplazamiento longitudinal ≤2 m del centro, hueco lateral al bordillo 0,20–0,95 m, detención y freno |
| Estacionamiento en reversa | Plaza en batería, entrada desde el pasillo con R | Cruce de límite en movimiento hacia atrás, huella completa, orientación alineada (el sentido del eje admite frente hacia cualquiera de sus extremos), detención, freno y cero contactos |

Los tres modos usan `ParkingManeuverDetector` y `ParkingGeometry`; no se añadió un segundo motor. Cada escenario independiente se construye desde `ParkingTrainingScenario.js`, y el selector reemplaza de forma segura la escena/reglas/sesión previas mientras mantiene el vehículo y controles existentes.

## Geometría, controles y colisiones

- Huella técnica del `neon-starter`: 2,05 × 0,95 m, a escala existente 0,5. Es un dato del catálogo del juego, no una dimensión homologada.
- Tolerancias compartidas: borde de huella 0,12 m, detención ≤0,06 m/s, orientación ≤0,18 rad y aviso de velocidad sobre 2,5 m/s cerca de la plaza. El modo paralelo también restringe el desplazamiento longitudinal y la separación lateral indicados arriba. Son valores configurables del juego, no normativa.
- R y F seleccionan reversa/avance cuando el vehículo está detenido; W acelera según la marcha, S frena, A/D dirigen, Q/E activan las direccionales y Espacio conmuta el freno de estacionamiento. No se añadió transmisión manual completa.
- Los vehículos aparcados y bordillos son cajas OBB consultadas con la huella orientada del jugador. Si hay solapamiento, el paso se revierte, se detiene el vehículo y el contacto se registra por identificador/tipo una vez por episodio. La puntuación de 100 no se concede si hay contactos.
- La detección de obstáculos es geométrica y discreta por paso de simulación; no es un solver de deformación/contacto continuo. Las tolerancias y trayectorias no se anuncian como prácticas oficiales.

Las plazas, la acera, bordillo, vehículos y señalización son **SIMULADOS**; no representan estacionamientos observados o autorizados de Yacuiba. La matriz normativa existente se mantiene como referencia general con aplicación local pendiente: `docs/NORMATIVA_TRANSITO_BOLIVIA.md`.

## Verificación

- Unit tests: `cd frontend && npm test`, 18/18 archivos aprobados; incluyen selección/configuraciones, entrada frontal rechazada en modo reversa, reversa efectiva, distancia a bordillo, longitudinal, orientación, contactos tipados y deduplicados, puntuación, reinicio y preservación de batería/ejercicios B.4 previos.
- E2E específica: `cd frontend && npm run test:e2e -- phase4_3b-parking-modalities.spec.js`, 2/2 aprobadas. Ambas maniobras llegan físicamente al espacio mediante teclado, activan freno, muestran evaluación y reinician. La prueba no asigna coordenadas ni puntaje directamente.
- Validación global: `cd frontend && npm run test:e2e`, 12/12 aprobadas en 8,2 min; incluye batería, PARE, CEDA, giros, rotonda, otras rutas y los dos modos nuevos.
- Build: `cd frontend && npm run build` aprobado; el chunk principal ronda 851 kB minificado (aviso Vite >500 kB).
- `git diff --check`: aprobado.

## Capturas

Evidencia real de Chromium en `frontend/artifacts/playwright/phase_b_4_3b/`, sin sustituir las capturas B.4.3. El set raíz salió de la ejecución E2E específica; el set `validation-1795579455508/` corresponde a la suite global. Cada nueva ejecución guarda su propio subdirectorio con marca de tiempo.

1. `01-selector-y-paralelo-inicial.png`
2. `02-aproximacion-y-senal.png`
3. `03-entrada-en-reversa.png`
4. `04-maniobra-paralelo-y-obstaculos.png`
5. `05-posicion-paralelo-correcta.png`
6. `06-evaluacion-paralelo.png`
7. `07-reversa-espacio-y-obstaculos.png`
8. `08-ingreso-fisico-en-reversa.png`
9. `09-posicion-reversa-correcta.png`
10. `10-resultado-estacionamiento-reversa.png`

## Rendimiento y límites

Cada modo tiene solo dos autos-obstáculo y un bordillo. La escena reutiliza el constructor, escala y geometría/materiales de auto ya existentes; el detector evalúa tres rectángulos de obstáculo por paso, sin construir instancias independientes adicionales ni añadir dependencias. No se instrumentaron FPS en esta ejecución ni se midió la Intel Iris Plus física. Chromium usa SwiftShader en E2E y no representa el rendimiento real del hardware objetivo.

El ejercicio no simula ignición apagada/llave ni daños. No se modificaron OSM, backend, física base, B.1–B.3 o los ejercicios PARE, CEDA, giros y rotonda. No se implementó normativa nueva ni multas.
