# Megafase B.6 — sonidos del vehículo y ambiente urbano

Fecha: 2026-11-25
Estado: **PARCIAL hasta la escucha manual en un navegador/dispositivo físico**. El sistema funcional está implementado; las pruebas automáticas no certifican calidad auditiva.

## Arquitectura

- Se reutiliza el `AudioManager` singleton existente y su único `AudioContext`; no se añadió una biblioteca.
- `DrivingAudioControllers.js` separa `VehicleAudioController`, `TrafficAudioController` y `AmbientAudioController`. El contexto y los buses de ganancia viven en `AudioManager` para compartir mezcla y preferencias con el modo arcade.
- Se añadieron buses independientes de motor y ambiente, además de los existentes de música y efectos. Las preferencias se guardan bajo la clave `neon-rush-audio-settings`; el progreso de la Escuela mantiene su almacenamiento separado.
- Motor, tráfico y ambiente usan osciladores/filtros persistentes y parámetros suavizados. No se crean nodos por cada frame. La capa de tráfico muestrea a ~8 Hz, considera hasta ocho vehículos y reproduce como máximo una fuente, la más próxima.
- Pausa y salida reducen voces, sueltan la bocina y suspenden el contexto. Reanudar o entrar de nuevo lo desbloquea tras una interacción. Al cambiar de ruta los controladores se desmontan; las voces ambientales compartidas se silencian/reutilizan en lugar de acumular instancias.

## Audio y controles

- **Motor:** tono continuo filtrado que cambia con velocidad, acelerador y marcha. El prototipo no expone RPM: la carga/tono son una aproximación audiovisual, no telemetría real. El ralentí sigue sonando detenido.
- **Bocina:** mantener **B** o mantener presionado el botón Bocina. Se detiene al soltar, perder foco, pausar o salir. Es solo un efecto; no registra infracciones.
- **Direccionales:** Q/E; un clic suave usa el mismo ciclo visual de un segundo (45 % encendido). H mantiene las luces de emergencia; C cambia cámara.
- **Frenado:** efecto breve y limitado a la primera desaceleración significativa por aplicación del freno, con velocidad mayor a 2 m/s.
- **Colisión:** efecto deduplicado en el inicio del contacto y con intervalo mínimo de 650 ms; no cambia la física.
- **Tráfico:** un murmullo de motor filtrado de la unidad autónoma más cercana, atenuado con distancia; se silencia a más de 42 m.
- **Ambiente:** tono grave filtrado, sintético y discreto, con perfiles diferenciados: Ruta 9 (abierto), Mercado (comercial simulado) y Centro (urbano simulado). No son grabaciones ni datos acústicos reales de Yacuiba.
- **Instructor:** los textos y criterios existentes se mantienen; no se añadió voz obligatoria ni una capa repetitiva de notificaciones.
- **Volumen:** general, motor, efectos, tráfico/ambiente y silencio total, tanto en Configuración como en un desplegable compacto durante la conducción. Valores iniciales: general 70 %, motor 55 %, ambiente 38 %.
- El contexto se solicita después de una acción del usuario («Iniciar sesión», tecla de control o botón «Activar / reintentar sonido»). Si no existe API o el navegador rechaza `resume()`, la UI informa que sigue bloqueado.

## Fuentes/licencias

La auditoría no encontró WAV/OGG/MP3 en `frontend/public`. Los sonidos nuevos se generan localmente mediante Web Audio API (formas de onda, filtros y envolventes simples); no se descargaron muestras, scripts, música ni recursos de terceros. La música synthwave preexistente del arcade se conserva, pero B.6 no añade música obligatoria.

## Evidencia y comprobación

- Capturas de interfaz: `frontend/artifacts/playwright/phase_b_6/run-1795627307661/` (`01-menu-configuracion-audio.png`, ajustes/sonido, direccionales y conducción en las tres zonas). Son evidencia visual de UI y escena, no de sonido audible.
- Lista manual pendiente: con Chrome/Chromium y salida física, activar sonido desde Inicio; escuchar ralentí, aceleración detenida/en movimiento, reversa, frenado, bocina mantenida, clic sincronizado con cada direccional, impacto único, vehículo cercano y los tres fondos; comprobar suavidad, volumen, fatiga y silencio; pausar/salir y confirmar que no queda audio.
- E2E B.6 enfocado: **1/1 aprobado** en Chromium headless; valida desbloqueo, motor, bocina, señal, deslizadores, silencio, pausa/suspensión, reanudación y cambio/limpieza entre Ruta 9, Mercado y Centro. No usa PNG para inferir sonido. El navegador expone diagnósticos solo en DEV.
- `npm test`: **22/22** suites aprobadas.
- `npm run build`: aprobado; chunk inicial **817,30 kB / 213,55 kB gzip**, aproximadamente **+9,91 kB minificados / +2,17 kB gzip** frente a 807,39 / 211,38 kB. Continúa el aviso Vite >500 kB.
- `git diff --check`: aprobado al cierre.
- Suite E2E global, en ejecución al preparar esta versión; actualizar al cierre.

## Límites

El prototipo no tiene RPM ni señales de intensidad física de impacto, por eso ambas mezclas son estimaciones sintéticas. La voz del instructor, neumáticos, superficies, sirenas y grabaciones ambientales no se añadieron. La prueba se ejecuta en headless/SwiftShader y la escucha real sigue pendiente; no se declara validada la fidelidad auditiva ni rendimiento en Iris Plus.

Se mantiene **B.4 PARCIAL** por verificación normativa/geográfica externa. **B.5 clima y día/noche permanece POSPUESTA**; no se comenzó la transformación gráfica ni otra fase.
