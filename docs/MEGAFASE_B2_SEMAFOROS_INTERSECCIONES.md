# Megafase B.2 — Semáforos e intersecciones

**Estado: implementada y validada en Playwright para el alcance simulado.** Los semáforos de esta fase son ayudas educativas construidas sobre nodos y vías del grafo OSM. No corresponden a dispositivos verificados en campo ni afirman describir la señalización real de Yacuiba.

## Implementación

- `SignalController.js` ejecuta fases deterministas sincronizadas: verde, amarillo y despeje en rojo para los grupos mayor y menor. Cada zona usa duraciones propias de demostración.
- `IntersectionController.js` clasifica cruces conectados y rotondas sobre la red existente. Mantiene prioridad de circulación en anillos de rotonda. No coloca semáforos en nodos que tocan vías etiquetadas como rotonda.
- `GeographicTrafficLayer.js` enlaza el controlador a los agentes B.1. Los autos reducen velocidad progresivamente al aproximarse, esperan antes de la línea con rojo, paran en amarillo si pueden hacerlo con suavidad y continúan con verde. El modelo visual reutiliza poste y carcasa GLB, con lentes emisivos por fase añadidos al clon porque los lentes originales quedan ocultos en la malla. Se ajusta la orientación del clon, sin modificar `traffic_signal.glb`.
- `UrbanPracticeController.js` consulta el cruce cercano, muestra estado y distancia en el HUD, y registra observaciones y cruces en rojo en la sesión. El aviso no aplica freno automático ni cambia el modelo físico del jugador.
- Las luces del jugador dicen explícitamente “Semáforo simulado · educativo”. El conteo OSM verificado permanece separado del conteo simulado.

## Cruces ilustrativos

| Zona | Nodo OSM usado como ancla | Vía grupo principal | Vía grupo secundario | Enfoque |
|---|---:|---:|---:|---|
| Ruta 9 | `13592069518` | `1482120643` | `333200434` | Tránsito fluido; ciclo principal más largo |
| Mercado Barrio Petrolero | `1682159228` | `155823619` | `155861482` | Ciclo urbano moderado |
| Centro de Yacuiba | `3403145754` | `333201689` | `1328294248` | Ciclo urbano más denso |

Los identificadores sitúan elementos dentro de la red disponible; no certifican que allí exista una intersección semaforizada real. Las fases, prioridades y comportamiento son didácticos, no normativa boliviana. No se alteraron nodos, trazas ni etiquetas OSM.

## Validación y capturas

- `cd frontend && npm test`: 14/14 archivos de prueba aprobados. Incluye ciclos, grupos de aproximación, fuentes no verificadas, aviso/cruce del jugador, detención y salida de autos AI, y liberación de recursos existente.
- `cd frontend && npm run build`: aprobado. Sigue el aviso de Vite sobre el bundle principal de aproximadamente 846 kB minificado; el chunk geográfico es de aproximadamente 112 kB.
- `cd frontend && npm run test:e2e`: 4/4 pruebas aprobadas. La prueba geográfica confirma un semáforo por ruta, dos cabezales por cruce, carga de `traffic_signal.glb`, y genera capturas de conducción, panorámica, tráfico y cruce semaforizado.
- Capturas reales (Chromium headless, Three.js): `frontend/artifacts/playwright/phase_b_2/signals-1795560716776/`. Hay vistas de primera y tercera persona, panorámica y tráfico para cada zona, además de `interseccion-semaforizada-simulada.png` por ruta.
- Comparación con B.1: se conservaron intactas sus capturas en `frontend/artifacts/playwright/phase_b_1/traffic-1795558064832/`. B.1 muestra agentes autónomos sin semáforo funcional; B.2 añade dos cabezales visibles, fases cambiantes, control de parada/reanudación y advertencia contextual al jugador. Los PNG de B.2 provienen del juego renderizado y no son imágenes conceptuales.

## Rendimiento y límites

En SwiftShader headless la escena se mantuvo dentro de los límites de agentes configurados (3 Ruta 9, 4 Mercado, 5 Centro); se midieron 128 draw calls/45.534 triángulos en Ruta 9, 356/112.466 en Mercado y 475/59.534 en Centro, con 2–6 FPS. El dato no representa la Iris Plus G1 física. La capa añade dos cabezales por zona y no crea luces dinámicas; usa geometrías/materiales compartidos en los respaldos procedurales, cabezales GLB clonados con materiales locales y culling de frustum.

Queda pendiente medir en la computadora objetivo, verificar ubicación/identidad de los cruces con trabajo de campo y contrastar cualquier regla con fuentes locales autorizadas. Las rutas todavía son candidatos OSM. No se inicia B.3.
