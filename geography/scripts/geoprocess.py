"""Small OSM XML → WGS84 GeoJSON + local metre scene data processor."""
from __future__ import annotations

import json
import math
import xml.etree.ElementTree as ET
from pathlib import Path

from pyproj import Transformer

CRS_SOURCE = "EPSG:4326"
CRS_METRIC = "EPSG:32720"
ATTRIBUTION = "© OpenStreetMap contributors"
LICENSE = "ODbL-1.0"
_FORWARD = Transformer.from_crs(CRS_SOURCE, CRS_METRIC, always_xy=True)
_INVERSE = Transformer.from_crs(CRS_METRIC, CRS_SOURCE, always_xy=True)


def parse_osm(path: str | Path) -> tuple[dict, list[dict], list[dict], list[dict]]:
    root = ET.parse(path).getroot()
    nodes = {element.attrib["id"]: (float(element.attrib["lon"]), float(element.attrib["lat"]))
             for element in root.findall("node")}
    ways, relations = [], []
    for element in root.findall("way"):
        ways.append({"id": element.attrib["id"], "timestamp": element.attrib.get("timestamp"),
                     "nodes": [node.attrib["ref"] for node in element.findall("nd")],
                     "tags": {tag.attrib["k"]: tag.attrib["v"] for tag in element.findall("tag")}})
    for element in root.findall("relation"):
        relations.append({"id": element.attrib["id"], "timestamp": element.attrib.get("timestamp"),
                          "members": [{**member.attrib} for member in element.findall("member")],
                          "tags": {tag.attrib["k"]: tag.attrib["v"] for tag in element.findall("tag")}})
    return nodes, ways, relations, list(root.findall("node"))


def to_local(lon: float, lat: float, origin_e: float, origin_n: float) -> tuple[float, float]:
    east, north = _FORWARD.transform(lon, lat)
    return east - origin_e, -(north - origin_n)


def to_wgs84(x: float, z: float, origin_e: float, origin_n: float) -> tuple[float, float]:
    lon, lat = _INVERSE.transform(origin_e + x, origin_n - z)
    return lon, lat


def metres(lon: float, lat: float) -> tuple[float, float]:
    return _FORWARD.transform(lon, lat)


def _closed_ring(points: list[tuple[float, float]]) -> bool:
    return len(points) >= 4 and points[0] == points[-1]


def _simple_ring(points: list[tuple[float, float]]) -> bool:
    if not _closed_ring(points):
        return False
    vertices = points[:-1]
    area = sum(vertices[i][0] * vertices[(i + 1) % len(vertices)][1] -
               vertices[(i + 1) % len(vertices)][0] * vertices[i][1] for i in range(len(vertices)))
    if abs(area) < 1e-8:
        return False
    def orient(a, b, c): return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
    count = len(vertices)
    for i in range(count):
        a, b = vertices[i], vertices[(i+1) % count]
        for j in range(i+1, count):
            if j == i or (j+1) % count == i or (i+1) % count == j:
                continue
            c, d = vertices[j], vertices[(j+1) % count]
            if orient(a,b,c)*orient(a,b,d) < -1e-10 and orient(c,d,a)*orient(c,d,b) < -1e-10:
                return False
    return True


def _road_width(tags: dict) -> tuple[float, str]:
    raw = tags.get("width", "").split(";")[0].strip().lower().replace("meters", "m")
    try:
        value = float(raw.removesuffix("m").strip())
        if value > 1:
            return value, "osm-width-tag"
    except ValueError:
        pass
    try:
        lanes = max(1, int(tags.get("lanes", "1").split(";")[0]))
        return round(lanes * 3.5, 1), "estimated-from-osm-lanes"
    except ValueError:
        return {"motorway": 7.0, "trunk": 7.0, "primary": 7.0, "secondary": 6.0,
                "tertiary": 6.0, "residential": 5.0, "unclassified": 5.0,
                "service": 3.5}.get(tags.get("highway"), 5.0), "estimated-by-highway-class"


def _height(tags: dict, osm_id: str) -> tuple[float, str]:
    raw = tags.get("height", "").split(";")[0].strip().lower().replace("meters", "m")
    try:
        value = float(raw.removesuffix("m").strip())
        if 2.2 <= value <= 100:
            return value, "osm-height-tag"
    except ValueError:
        pass
    try:
        levels = int(tags.get("building:levels", "").split(";")[0])
        if 1 <= levels <= 30:
            return levels * 3.1, "estimated-from-osm-building-levels"
    except ValueError:
        pass
    seed = sum((i + 1) * byte for i, byte in enumerate(osm_id.encode("ascii")))
    return (3.2, "procedural-height-estimate") if seed % 3 else (6.2, "procedural-height-estimate")


def _feature(kind: str, osm_id: str, geometry: dict, tags: dict, timestamp: str | None, route_id: str) -> dict:
    return {"type": "Feature", "id": f"way/{osm_id}" if kind != "node" else f"node/{osm_id}",
            "geometry": geometry, "properties": {"osmType": kind, "osmId": osm_id,
            "sourceTimestamp": timestamp, "source": "OpenStreetMap", "license": LICENSE,
            "routeId": route_id, "tags": tags}}


def process_area(area: dict, root: Path, output_dir: Path, extracted_at: str) -> dict:
    raw_path = root / area["rawPath"]
    nodes, ways, relations, node_elements = parse_osm(raw_path)
    anchor = area["anchor"]
    origin_lon, origin_lat = float(anchor["lon"]), float(anchor["lat"])
    prototype = area.get("prototypePath")
    start_lon, start_lat = origin_lon, origin_lat
    selected_way = None
    if prototype:
        selected_way = next((way for way in ways if way["id"] == str(prototype["osmWayId"])), None)
        if selected_way is None or str(prototype["startNodeId"]) not in selected_way["nodes"]:
            raise ValueError("The configured prototype path is absent from its OSM XML extract")
        start_node = str(prototype["startNodeId"])
        start_lon, start_lat = nodes[start_node]
    origin_e, origin_n = metres(start_lon, start_lat)
    features = []
    road_features, building_features, place_features = [], [], []
    road_count = building_count = invalid_count = 0
    for way in ways:
        tags = way["tags"]
        points = [nodes[node_id] for node_id in way["nodes"] if node_id in nodes]
        if len(points) < 2:
            continue
        is_building = "building" in tags and _simple_ring(points)
        if "building" in tags and not is_building:
            invalid_count += 1
        is_area = is_building or (points[0] == points[-1] and tags.get("area") == "yes")
        if "highway" in tags and not is_area:
            if any(points[i] == points[i + 1] for i in range(len(points) - 1)):
                invalid_count += 1
                continue
            geometry = {"type": "LineString", "coordinates": [[lon, lat] for lon, lat in points]}
            feature = _feature("way", way["id"], geometry, tags, way["timestamp"], area["id"])
            local = [list(to_local(lon, lat, origin_e, origin_n)) for lon, lat in points]
            width, width_source = _road_width(tags)
            road_features.append({"osmId": way["id"], "coordinates": local, "widthM": width,
                                  "widthSource": width_source, "highway": tags["highway"],
                                  "name": tags.get("name"), "ref": tags.get("ref"),
                                  "oneway": tags.get("oneway"), "lanesTag": tags.get("lanes"),
                                  "rawTags": tags, "sourceTimestamp": way["timestamp"]})
            features.append(feature); road_count += 1
        elif is_building:
            geometry = {"type": "Polygon", "coordinates": [[[lon, lat] for lon, lat in points]]}
            feature = _feature("way", way["id"], geometry, tags, way["timestamp"], area["id"])
            height, height_source = _height(tags, way["id"])
            local = [list(to_local(lon, lat, origin_e, origin_n)) for lon, lat in points]
            building_features.append({"osmId": way["id"], "footprint": local, "heightM": height,
                                      "heightSource": height_source, "buildingTag": tags.get("building"),
                                      "levelsTag": tags.get("building:levels"), "name": tags.get("name"),
                                      "rawTags": tags, "sourceTimestamp": way["timestamp"]})
            features.append(feature); building_count += 1
        elif is_area:
            geometry = {"type": "Polygon", "coordinates": [[[lon, lat] for lon, lat in points]]}
            features.append(_feature("way", way["id"], geometry, tags, way["timestamp"], area["id"]))
        elif any(key in tags for key in ("name", "amenity", "shop", "natural", "leisure", "highway")):
            geometry = {"type": "LineString", "coordinates": [[lon, lat] for lon, lat in points]}
            features.append(_feature("way", way["id"], geometry, tags, way["timestamp"], area["id"]))
    for node in node_elements:
        tags = {tag.attrib["k"]: tag.attrib["v"] for tag in node.findall("tag")}
        if not tags:
            continue
        lon, lat = float(node.attrib["lon"]), float(node.attrib["lat"])
        geometry = {"type": "Point", "coordinates": [lon, lat]}
        feature = _feature("node", node.attrib["id"], geometry, tags, node.attrib.get("timestamp"), area["id"])
        if any(key in tags for key in ("name", "amenity", "shop", "natural", "leisure", "highway", "barrier")):
            place_features.append({"osmId": node.attrib["id"], "coordinate": list(to_local(lon, lat, origin_e, origin_n)),
                                   "rawTags": tags, "sourceTimestamp": node.attrib.get("timestamp")})
        features.append(feature)

    origin = {"wgs84": {"lon": start_lon, "lat": start_lat}, "utm": {"eastM": origin_e, "northM": origin_n}}
    graph_nodes: dict[str, dict] = {}
    graph_edges = []
    node_way_layer: dict[tuple[str, str], set[str]] = {}
    for way in ways:
        highway = way["tags"].get("highway")
        if not highway or len(way["nodes"]) < 2:
            continue
        layer = way["tags"].get("layer", "0")
        refs = way["nodes"]
        for node_id in refs:
            if node_id in nodes:
                graph_nodes.setdefault(node_id, {"id": node_id, "position": list(to_local(*nodes[node_id], origin_e, origin_n))})
                node_way_layer.setdefault((node_id, layer), set()).add(way["id"])
        for first, second in zip(refs, refs[1:]):
            if first not in nodes or second not in nodes:
                continue
            e1, n1 = metres(*nodes[first]); e2, n2 = metres(*nodes[second])
            graph_edges.append({"osmWayId": way["id"], "from": first, "to": second,
                                "lengthM": math.hypot(e2 - e1, n2 - n1), "layer": layer,
                                "oneway": way["tags"].get("oneway"), "highway": highway,
                                "restrictionStatus": "turn-restrictions-not-resolved"})
    for node in graph_nodes.values():
        node["connectedWayIds"] = sorted(set().union(*(node_way_layer.get((node["id"], layer), set()) for layer in {edge["layer"] for edge in graph_edges if edge["from"] == node["id"] or edge["to"] == node["id"]})))
    restrictions = [relation for relation in relations if relation["tags"].get("type") == "restriction"]
    latest_timestamp = max((element.attrib.get("timestamp", "") for element in ET.parse(raw_path).getroot()
                            if element.tag in ("node", "way", "relation")), default=None)
    geojson = {"type": "FeatureCollection", "name": area["id"], "license": LICENSE,
               "attribution": ATTRIBUTION, "source": "OpenStreetMap", "crs": CRS_SOURCE, "features": features}
    roads_geojson = {**geojson, "name": f"{area['id']}_roads", "features": [feature for feature in features
        if feature["geometry"]["type"] == "LineString" and "highway" in feature["properties"]["tags"]]}
    buildings_geojson = {**geojson, "name": f"{area['id']}_buildings", "features": [feature for feature in features
        if "building" in feature["properties"]["tags"] and feature["geometry"]["type"] == "Polygon"]}
    places_geojson = {**geojson, "name": f"{area['id']}_places", "features": [feature for feature in features
        if feature not in roads_geojson["features"] and feature not in buildings_geojson["features"]]}
    base = {"schemaVersion": 1, "routeId": area["id"], "source": "OpenStreetMap",
            "license": LICENSE, "attribution": ATTRIBUTION, "extractedAt": extracted_at,
            "maxSourceObjectTimestamp": latest_timestamp, "sourceSnapshot": str(area["rawPath"]),
            "sourceBoundsWgs84": area["bbox"], "crs": {"source": CRS_SOURCE, "metric": CRS_METRIC,
            "worldUnitsPerMetre": 1, "x": "east", "y": "up", "z": "south = -north"},
            "origin": origin, "roads": road_features, "buildings": building_features,
            "places": place_features, "graph": {"nodes": list(graph_nodes.values()), "edges": graph_edges,
            "turnRestrictionRelations": restrictions},
            "counts": {"osmNodes": len(nodes), "osmWays": len(ways), "osmRelations": len(relations),
                       "roads": road_count, "buildings": building_count, "invalidGeometries": invalid_count}}
    prototype_line = prototype_points = None

    if prototype and selected_way:
        refs = selected_way["nodes"]
        start_index = refs.index(str(prototype["startNodeId"]))
        positions = [metres(*nodes[node_id]) for node_id in refs[start_index:] if node_id in nodes]
        path = [positions[0]]
        remaining = float(prototype["lengthM"])
        for point in positions[1:]:
            previous = path[-1]
            segment_length = math.hypot(point[0] - previous[0], point[1] - previous[1])
            if segment_length <= remaining:
                path.append(point); remaining -= segment_length
            else:
                ratio = remaining / segment_length
                path.append((previous[0] + ratio * (point[0] - previous[0]), previous[1] + ratio * (point[1] - previous[1])))
                remaining = 0
                break
        if remaining > 1e-4:
            raise ValueError(f"Prototype path is short by {remaining:.3f} metres")
        start_e, start_n = path[0]
        local_path = [[e - start_e, -(n - start_n)] for e, n in path]
        dest_lon, dest_lat = _INVERSE.transform(path[-1][0], path[-1][1])
        prototype_line = {"type": "FeatureCollection", "name": "ruta9_prototype_path", "license": LICENSE,
            "attribution": ATTRIBUTION, "source": "OpenStreetMap way " + selected_way["id"], "crs": CRS_SOURCE,
            "features": [{"type": "Feature", "id": "route/ruta9-prototype", "geometry": {"type": "LineString",
                "coordinates": [[_INVERSE.transform(e, n)[0], _INVERSE.transform(e, n)[1]] for e, n in path]},
                "properties": {"status": "preview", "lengthM": float(prototype["lengthM"]), "osmWayId": selected_way["id"]}}]}
        prototype_points = {"type": "FeatureCollection", "name": "ruta9_prototype_points", "license": LICENSE,
            "attribution": ATTRIBUTION, "source": "OpenStreetMap", "crs": CRS_SOURCE, "features": [
                {"type": "Feature", "id": "node/" + str(prototype["startNodeId"]), "geometry": {"type": "Point", "coordinates": [start_lon, start_lat]}, "properties": {"kind": "start", "osmNodeId": str(prototype["startNodeId"]), "status": "preview"}},
                {"type": "Feature", "id": "destination/ruta9-prototype", "geometry": {"type": "Point", "coordinates": [dest_lon, dest_lat]}, "properties": {"kind": "destination", "osmWayId": selected_way["id"], "status": "preview"}}]}
        base["prototypePath"] = {"status": "preview", "osmWayId": selected_way["id"],
            "osmNodeId": str(prototype["startNodeId"]), "lengthM": float(prototype["lengthM"]),
            "coordinatesLocalXZ": local_path,
            "destinationWgs84": {"lon": dest_lon, "lat": dest_lat},
            "sourceTags": selected_way["tags"], "widthM": next((road["widthM"] for road in road_features if road["osmId"] == selected_way["id"]), 7.0),
            "widthSource": "estimated-from-osm-lanes", "trafficLawVerified": False}

    output_dir.mkdir(parents=True, exist_ok=True)
    (output_dir / f"{area['id']}.geojson").write_text(json.dumps(geojson, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    for name, collection in (("roads", roads_geojson), ("buildings", buildings_geojson), ("places", places_geojson)):
        (output_dir / f"{area['id']}-{name}.geojson").write_text(json.dumps(collection, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    if prototype_line and prototype_points:
        for name, collection in (("prototype-path", prototype_line), ("prototype-points", prototype_points)):
            (output_dir / f"{area['id']}-{name}.geojson").write_text(json.dumps(collection, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    output_json = output_dir / ("ruta9-prototype.json" if prototype else f"{area['id']}.json")
    output_json.write_text(json.dumps(base, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    return {"geojson": str(output_dir / f"{area['id']}.geojson"), "world": str(output_json), "counts": base["counts"], "maxSourceObjectTimestamp": latest_timestamp}
