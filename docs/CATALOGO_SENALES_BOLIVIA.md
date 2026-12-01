# Catálogo de señalización — estado B.4

## Alcance implementado

| Señal o marca | Uso | Origen | Estado visual/funcional |
|---|---|---|---|
| PARE octogonal con texto | Detenerse antes de la línea y continuar tras el alto | Solo escena de entrenamiento sintética; fuente `simulated-educational`, `verified:false` | Geometría y placa compartidas por `TrainingRoadSignLayer.js`; ligada a la detección PARE y a la evaluación de práctica. No se ubica en las rutas de Yacuiba. |
| CEDA triangular con texto | Observar tráfico y esperar antes de entrar si el cruce simulado está ocupado | Solo escena de entrenamiento sintética B.4.1; fuente `simulated-educational`, `verified:false` | Placa triangular didáctica con lógica de paso libre/espera/conflicto. No se declara conformidad con láminas oficiales ni se ubica en las rutas de Yacuiba. |
| Límite “20” de práctica | Etiqueta visual educativa, sin control de velocidad en este sprint | Solo escena técnica; `verified:false` | No se atribuye valor ni aplicación legal. |
| “NO GIRO” | Recordatorio visual didáctico | Solo escena técnica; `verified:false` | No representa una prohibición real ni dispara evaluación de giro. |
| “PEATÓN” y “CRUCE” | Advertencias visuales didácticas | Solo escena técnica; `verified:false` | No geolocalizadas; no alteran las reglas de cruce peatonal. |
| Línea transversal de detención | Delimita punto de detención de PARE sintético | Escenario de entrenamiento | Marca blanca simplificada; no se afirma que reproduce dimensiones/color oficiales. |
| Semáforos vehiculares | Ciclo didáctico en intersecciones ancla | B.2, simulación educativa | Se reutiliza `traffic_signal.glb` y `SignalController`; cruce rojo crea observación de simulación. |
| Señal peatonal | Estado del cruce educativo | B.3, simulación educativa | Se reutiliza `pedestrian_signal.glb`; coordina la ventana peatonal de B.2. |
| Franjas peatonales | Cruce educativo | B.3, simulación educativa | Visualización existente; no verificada como demarcación OSM ni municipal. |

## Señales solicitadas que siguen pendientes

| Grupo | Señales | Razón/estado |
|---|---|---|
| Reglamentarias | Prohibido estacionar, prohibición de giros, retorno U, dirección obligatoria, límite de velocidad, sentido único | Catálogo gráfico/funcional no implementado. Límites y sentidos no se asignan sin objeto de señal geográfica verificado. PARE y CEDA solo existen en ejercicios sintéticos. |
| Preventivas | Curva, cruce peatonal, intersección, zona escolar, reduzca velocidad, otros peligros | Pendientes de obtener y comprobar láminas/colocación según la edición aplicable del Manual. No se inventan condiciones reales de Yacuiba. |
| Informativas | Destinos, rutas, servicios, estacionamiento permitido e información de conducción | Pendientes; destinos y restricciones no se derivan automáticamente de los nombres de ruta. |
| Horizontales | Ejes/bordes regulatorios, flechas, estacionamiento, líneas de detención oficiales | Las marcas de ambientación existentes siguen separadas de OSM y de evaluación normativa. Solo el ejercicio PARE dispone de línea simulada. |

El Código, arts. 61–62, remite al sistema del Código y al Manual Interamericano; la Ley 165, art. 199, asigna la definición de estándares a la autoridad competente. La ABC reconoce el “Manual de Dispositivos de Control de Tránsito” en su normativa externa. No se obtuvo para esta fase el ejemplar/edición íntegra con láminas y dimensiones. Por eso los modelos PARE y CEDA de entrenamiento no se declaran homologados ni se representan como señales reales de Yacuiba. Lógica y capturas B.4.1: `MEGAFASE_B4_1_CEDA.md` y `frontend/artifacts/playwright/phase_b_4_1/`.
