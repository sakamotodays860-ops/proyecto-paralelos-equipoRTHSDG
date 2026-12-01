# Auditoría visual — Megafase A

## Evidencia disponible

Las capturas existentes del preview Ruta 9 están copiadas en `frontend/artifacts/playwright/megafase-a/`, con estados de HUD/minimapa y cámara en sus carpetas correspondientes. Se originan en Playwright Chromium headless/SwiftShader.

## Resultado

La inspección de la captura 1280×720 del preview detecta una carretera plana/esquemática; el HUD y los controles inferiores quedan parcialmente fuera del encuadre inicial y requieren comprobarse en pantalla desplazable. No se realizó inspección visual exhaustiva nueva de los tres escenarios: solo Ruta 9 tiene renderer de geografía integrado. Por tanto, huecos de carretera, edificios flotantes, render nocturno, colocación en Mercado y Plaza, y diferencias visuales entre tres rutas no pueden declararse corregidos o aprobados. Mercado y Centro necesitan integración antes de su auditoría.

La siguiente corrección visual para el preview debe comprobar el flujo del canvas/HUD en 1280×720, después mejorar continuidad/material de la carretera, y repetir la captura para verificar la legibilidad. La prueba Playwright valida carga de GLB, geometría y minimapa en Ruta 9; no sustituye revisión de capturas a escala completa ni conducción de extremo a extremo.
