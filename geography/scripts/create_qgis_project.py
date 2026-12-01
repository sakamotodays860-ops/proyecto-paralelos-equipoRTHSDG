#!/usr/bin/env python3
"""Build a portable QGIS project from the reproducible GeoPackage outputs."""
from pathlib import Path
from qgis.core import (Qgis, QgsApplication, QgsProject, QgsVectorLayer, QgsCoordinateReferenceSystem,
                       QgsFillSymbol, QgsLineSymbol, QgsMarkerSymbol, QgsRectangle, QgsReferencedRectangle)

ROOT = Path(__file__).resolve().parents[2]
app = QgsApplication([], False)
app.initQgis()
project = QgsProject.instance()
project.setCrs(QgsCoordinateReferenceSystem('EPSG:32720'))
project.setTitle('Yacuiba · Fase 3 · datos OSM y estados de verificación')
gpkg = ROOT / 'geography/processed/yacuiba-rutas.gpkg'
groups = {
    'Ruta 9 · prototipo 300 m': [('ruta9_roads','Calles OSM', 'line'),('ruta9_buildings','Huella de edificios OSM','fill'),('ruta9_places','Lugares OSM','marker'),('ruta9_prototype_path','Tramo Ruta 9 · vista previa','line'),('ruta9_prototype_points','Inicio y destino · estimado','marker')],
    'Mercado Petrolero · identidad pendiente': [('mercado_petrolero_roads','Calles OSM','line'),('mercado_petrolero_buildings','Edificios OSM','fill'),('mercado_petrolero_places','Lugares OSM','marker')],
    'Centro de Yacuiba · área obtenida': [('centro_yacuiba_roads','Calles OSM','line'),('centro_yacuiba_buildings','Edificios OSM','fill'),('centro_yacuiba_places','Lugares OSM','marker')]
}
extent = None
for group_name, specs in groups.items():
    group = project.layerTreeRoot().addGroup(group_name)
    for layer_name, title, kind in specs:
        uri = f'{gpkg}|layername={layer_name}'
        layer = QgsVectorLayer(uri, title, 'ogr')
        if not layer.isValid(): raise RuntimeError(f'Invalid QGIS layer: {uri}')
        if kind == 'line':
            color = '#c9833e' if 'prototype_path' in layer_name else '#555b58'
            layer.renderer().setSymbol(QgsLineSymbol.createSimple({'line_color': color, 'line_width': '0.75' if 'prototype_path' in layer_name else '0.35'}))
        elif kind == 'fill':
            layer.renderer().setSymbol(QgsFillSymbol.createSimple({'color':'#c8ad8c,190','outline_color':'#716c63','outline_width':'0.2'}))
        else:
            layer.renderer().setSymbol(QgsMarkerSymbol.createSimple({'name':'circle','color':'#44795e','outline_color':'#f5f0dc','size':'2.2'}))
        project.addMapLayer(layer, False); group.addLayer(layer)
        if layer_name == 'ruta9_roads': extent = layer.extent()
if extent and not extent.isEmpty():
    extent.scale(1.12)
    project.viewSettings().setDefaultViewExtent(QgsReferencedRectangle(extent, project.crs()))
project.setFileName(str(ROOT / 'geography/qgis/yacuiba-fase3.qgz'))
if not project.write(): raise RuntimeError('Could not write QGIS project')
print(f'QGIS {Qgis.QGIS_VERSION}: wrote geography/qgis/yacuiba-fase3.qgz with {sum(len(s) for s in groups.values())} layers')
app.exitQgis()
