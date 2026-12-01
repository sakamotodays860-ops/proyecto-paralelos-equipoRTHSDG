#!/usr/bin/env python3
"""Validate source XML references, metric payloads, route clipping and licenses."""
from __future__ import annotations
import json
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from pyproj import Transformer
sys.path.insert(0, str(Path(__file__).resolve().parent))
from geoprocess import _simple_ring

ROOT = Path(__file__).resolve().parents[2]
AREAS = ('ruta9', 'mercado-petrolero', 'centro-yacuiba')
to_metric = Transformer.from_crs('EPSG:4326','EPSG:32720',always_xy=True)
to_geo = Transformer.from_crs('EPSG:32720','EPSG:4326',always_xy=True)
errors=[]; results=[]
for area in AREAS:
    raw = ROOT / 'geography/raw' / area
    raw_file = next(iter(raw.glob('*.osm')), None)
    if raw_file is None: errors.append(f'{area}: raw OSM XML missing'); continue
    tree=ET.parse(raw_file); osm=tree.getroot()
    nodes={n.get('id') for n in osm.findall('node')}; ways=osm.findall('way')
    dangling=sum(1 for way in ways for nd in way.findall('nd') if nd.get('ref') not in nodes)
    if dangling: errors.append(f'{area}: {dangling} dangling node references')
    payload_name='ruta9-prototype.json' if area=='ruta9' else f'{area}.json'
    payload=json.loads((ROOT/'geography/processed'/payload_name).read_text())
    if payload.get('license')!='ODbL-1.0' or not payload.get('attribution'): errors.append(f'{area}: missing ODbL provenance')
    if payload['crs']['metric']!='EPSG:32720' or payload['crs']['worldUnitsPerMetre']!=1: errors.append(f'{area}: unexpected coordinate contract')
    if any(not (2 < b['heightM'] <= 100) for b in payload['buildings']): errors.append(f'{area}: invalid building height')
    invalid_rings=sum(not _simple_ring([tuple(point) for point in b['footprint']]) for b in payload['buildings'])
    invalid_roads=sum(any(not all(map(__import__('math').isfinite, point)) for point in road['coordinates']) or
        any(road['coordinates'][i]==road['coordinates'][i+1] for i in range(len(road['coordinates'])-1)) for road in payload['roads'])
    if invalid_rings or invalid_roads: errors.append(f'{area}: {invalid_rings} invalid footprints, {invalid_roads} invalid roads')
    max_error=0.0
    for x,z in [(0,0), *[tuple(r['coordinates'][0]) for r in payload['roads'][:20]]]:
        lon,lat=to_geo.transform(payload['origin']['utm']['eastM']+x,payload['origin']['utm']['northM']-z)
        east,north=to_metric.transform(lon,lat); max_error=max(max_error,abs(east-(payload['origin']['utm']['eastM']+x)),abs(north-(payload['origin']['utm']['northM']-z)))
    if max_error>0.002: errors.append(f'{area}: CRS round trip {max_error:.4f} m')
    proto=payload.get('prototypePath')
    if area=='ruta9' and (not proto or abs(proto['lengthM']-300)>0.01 or proto['status']!='preview'):
        errors.append('ruta9: prototype must be a 300 m preview')
    results.append({'area':area,'rawBytes':raw_file.stat().st_size,'nodes':len(nodes),'ways':len(ways),'roads':len(payload['roads']),'buildings':len(payload['buildings']),'invalidFootprints':invalid_rings,'invalidRoads':invalid_roads,'danglingRefs':dangling,'crsRoundTripMaxM':max_error,'worldBytes':(ROOT/'geography/processed'/payload_name).stat().st_size,'prototypeLengthM':proto.get('lengthM') if proto else None})
report={'valid':not errors,'crs':'EPSG:32720','results':results,'errors':errors}
(ROOT/'geography/reports/validation-latest.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
sys.exit(bool(errors))
