# Arquitectura del simulador urbano

```text
main.js (navegación y ciclo de pantallas)
  └─ UrbanPracticeController (input, tick fijo, sesión y HUD)
       ├─ UrbanVehicleModel (estado y cinemática SI; sin dependencia Three.js)
       ├─ RouteProgress (proyección a destino de recorrido abierto)
       ├─ DrivingSession (ciclo de vida y eventos únicos en memoria)
       ├─ TechnicalTestScenario (geometría sintética en metros)
       └─ UrbanDrivingView (Three.js, cámara, malla y recursos visuales)

RouteCatalog (tres ubicaciones previstas, geometría null/no disponible)
```

El controlador es propietario del estado del vehículo y usa paso fijo de 1/60
s con delta por frame acotado. Las entidades de Three.js solo reflejan ese
estado; no conducen ni calculan colisiones. El modelo limita movimiento al
rectángulo técnico y detiene el vehículo al salir. Esto no sustituye colisión
vehículo-vehículo ni modelos de superficie.

`UrbanDrivingView.destroy()` desconecta `ResizeObserver`, elimina el canvas,
libera geometrías/materiales y destruye el renderer. El controlador cancela RAF
y retira listeners de teclado/puntero/click. `main.js` desmonta la práctica al
cambiar de pantalla; el guard de carga diferida descarta imports tardíos.

## Frontera de autoridad

- Carrera NEON RUSH: conserva su propia autoridad local y modos backend ya
  existentes.
- Prototipo urbano Fase 1: JavaScript local controla vehículo, sesión y llegada.
- C++ HTTP/OpenMP: validado por las pruebas de backend como servicio separado;
  no controla la práctica urbana.
- WebSocket multijugador: salas del juego existente; no sincroniza sesiones
  educativas.
- MPI y Docker: no son parte del loop urbano; MPI no se encontró en este host y
  Docker no se levantó.

No se añadieron imports de YUKA/GSAP. No hay agentes de tráfico que los
justifiquen todavía. La vista urbana se carga con `import()` para aislar su
código; la base todavía reporta un chunk principal mayor a 500 kB.
