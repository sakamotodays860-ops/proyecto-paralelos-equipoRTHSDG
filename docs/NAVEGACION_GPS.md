# Navegación y GPS

La vista previa de Ruta 9 usa geometría proyectada localmente y progreso sobre una polilínea de 300 m. Existe minimapa en esa misma geometría. Esto es navegación local de prototipo, no GPS de dispositivo ni guiado calle a calle.

Mercado y Centro no tienen geometría navegable en el catálogo. No hay cálculo de giros sobre red vial, instrucciones habladas, recálculo, tolerancia GNSS ni integración GPS. Mantener los tres estados en [RouteCatalog.js](../frontend/src/data/routes/RouteCatalog.js) y su procedencia; no promoverlos a rutas hasta probar continuidad y destino sobre vía.
