"""Build connected, source-derived driving previews from cached OSM graphs.

The result is a candidate route, not field or traffic-law validation. OSM turn
restrictions are unresolved in the source graph and remain explicitly flagged.
"""
from __future__ import annotations

import heapq
import json
import math
from pathlib import Path

from pyproj import Transformer

ROOT = Path(__file__).resolve().parents[2]
PROCESSED = ROOT / "geography" / "processed"
PUBLIC = ROOT / "frontend" / "public" / "maps" / "yacuiba"
PROJECT = Transformer.from_crs("EPSG:4326", "EPSG:32720", always_xy=True)
NON_MOTOR_HIGHWAYS = {"footway", "path", "pedestrian", "cycleway", "steps", "bridleway", "corridor"}


def load_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def local_from_wgs84(world: dict, lon: float, lat: float) -> tuple[float, float]:
    east, north = PROJECT.transform(lon, lat)
    origin = world["origin"]["utm"]
    return east - origin["eastM"], -(north - origin["northM"])


def graph(world: dict) -> tuple[dict, dict]:
    nodes = {node["id"]: node for node in world["graph"]["nodes"]}
    outgoing: dict[tuple[str, str], list[tuple[tuple[str, str], dict]]] = {}
    for edge in world["graph"]["edges"]:
        if edge.get("highway") in NON_MOTOR_HIGHWAYS:
            continue
        layer = str(edge.get("layer", "0"))
        start, end = (edge["from"], layer), (edge["to"], layer)
        outgoing.setdefault(start, []).append((end, edge))
        if edge.get("oneway") == "-1":
            outgoing.setdefault(end, []).append((start, edge))
        elif edge.get("oneway") not in ("yes", "1", "true"):
            outgoing.setdefault(end, []).append((start, edge))
    return nodes, outgoing


def shortest_paths(nodes: dict, outgoing: dict, starts: list[tuple[str, str]]):
    distances = {}
    previous = {}
    queue = []
    for state in starts:
        distances[state] = 0.0
        heapq.heappush(queue, (0.0, state))
    while queue:
        distance, state = heapq.heappop(queue)
        if distance != distances[state]:
            continue
        for following, edge in outgoing.get(state, ()):
            candidate = distance + edge["lengthM"]
            if candidate < distances.get(following, math.inf):
                distances[following] = candidate
                previous[following] = (state, edge)
                heapq.heappush(queue, (candidate, following))
    return distances, previous


def reconstruct(previous: dict, end: tuple[str, str]) -> tuple[list[tuple[str, str]], list[dict]]:
    states = [end]
    edges = []
    while states[-1] in previous:
        before, edge = previous[states[-1]]
        states.append(before)
        edges.append(edge)
    states.reverse()
    edges.reverse()
    return states, edges


def all_states(nodes: dict, outgoing: dict):
    return {state for state in outgoing} | {target for links in outgoing.values() for target, _ in links}


def nearest_states(nodes: dict, states: set, point: tuple[float, float], *, limit=math.inf):
    ranked = sorted((math.dist(nodes[node]["position"], point), (node, layer)) for node, layer in states)
    return [(distance, state) for distance, state in ranked if distance <= limit]


def node_states(nodes: dict, outgoing: dict, node_ids: set[str]):
    return sorted(state for state in all_states(nodes, outgoing) if state[0] in node_ids)


def feature_coordinates(geometry: dict) -> list[tuple[float, float]]:
    coordinates = geometry["coordinates"]
    if geometry["type"] == "Polygon":
        coordinates = coordinates[0]
    elif geometry["type"] != "LineString":
        raise ValueError("Expected a road-side line or polygon geometry")
    return [(point[0], point[1]) for point in coordinates]


def add_landmark(world: dict, geojson_name: str, source_id: str, label: str, kind: str):
    features = load_json(PROCESSED / f"{geojson_name}.geojson")["features"]
    feature = next(item for item in features if str(item["properties"].get("osmId")) == source_id)
    world.setdefault("landmarks", []).append({
        "osmId": source_id,
        "name": label,
        "kind": kind,
        "coordinatesLocalXZ": [list(local_from_wgs84(world, *point)) for point in feature_coordinates(feature["geometry"])],
        "sourceTags": feature["properties"].get("tags", {}),
        "sourceTimestamp": feature["properties"].get("sourceTimestamp"),
    })


def mapped_sidewalks(world: dict):
    sidewalks = []
    for road in world["roads"]:
        tags = road.get("rawTags", {})
        side_tag = tags.get("sidewalk")
        if side_tag not in ("both", "yes", "left", "right"):
            continue
        width = float(tags.get("sidewalk:width", 1.4))
        half_road = road["widthM"] / 2
        points = road["coordinates"]
        sides = ("left", "right") if side_tag in ("both", "yes") else (side_tag,)
        for side in sides:
            sign = 1 if side == "left" else -1
            offset = half_road + width / 2
            shifted = []
            for index, (x, z) in enumerate(points):
                before, after = points[max(0, index - 1)], points[min(len(points) - 1, index + 1)]
                dx, dz = after[0] - before[0], after[1] - before[1]
                magnitude = math.hypot(dx, dz)
                if magnitude <= 1e-8:
                    continue
                shifted.append([x + sign * (-dz / magnitude) * offset,
                                z + sign * (dx / magnitude) * offset])
            if len(shifted) >= 2:
                sidewalks.append({"osmId": road["osmId"], "side": side,
                                  "coordinates": shifted, "widthM": width,
                                  "widthSource": "OSM sidewalk:width" if tags.get("sidewalk:width") else "approximation; sidewalk side from OSM",
                                  "highway": "sidewalk"})
    world["sidewalks"] = sidewalks


def point_to_line_distance(point, line):
    best = math.inf
    for a, b in zip(line, line[1:]):
        dx, dz = b[0] - a[0], b[1] - a[1]
        length_sq = dx * dx + dz * dz
        t = 0 if length_sq == 0 else max(0.0, min(1.0, ((point[0] - a[0]) * dx + (point[1] - a[1]) * dz) / length_sq))
        best = min(best, math.hypot(point[0] - (a[0] + t * dx), point[1] - (a[1] + t * dz)))
    return best


def point_in_ring(point, ring):
    x, z = point
    inside = False
    for (x1, z1), (x2, z2) in zip(ring, ring[1:]):
        if (z1 > z) != (z2 > z) and x < (x2 - x1) * (z - z1) / (z2 - z1) + x1:
            inside = not inside
    return inside


def path_from_one_of(nodes, outgoing, starts, end):
    best = None
    for start in starts:
        distances, previous = shortest_paths(nodes, outgoing, [start])
        if end in distances and (best is None or distances[end] < best[0]):
            states, edges = reconstruct(previous, end)
            best = (distances[end], states, edges)
    if best is None:
        raise ValueError(f"No connected OSM route reaches graph state {end}")
    return best


def build_world(route_id: str, world: dict, states: list, edges: list, *, start_label: str,
                destination_label: str, endpoint_offset_m: float, extra: dict | None = None):
    if len(states) < 2 or len(edges) != len(states) - 1:
        raise ValueError(f"{route_id} route has no connected edges")
    node_by_id = {node["id"]: node for node in world["graph"]["nodes"]}
    coordinates = [node_by_id[node_id]["position"] for node_id, _ in states]
    length = sum(edge["lengthM"] for edge in edges)
    if any(not math.isfinite(v) for point in coordinates for v in point) or length <= 0:
        raise ValueError(f"{route_id} route contains invalid geometry")
    world["drivingPath"] = {
        "status": "candidate-preview",
        "lengthM": round(length, 2),
        "coordinatesLocalXZ": coordinates,
        "nodeIds": [node_id for node_id, _ in states],
        "layers": [layer for _, layer in states],
        "pathEdgeWayIds": [edge["osmWayId"] for edge in edges],
        "start": {"nodeId": states[0][0], "label": start_label, "coordinateLocalXZ": coordinates[0]},
        "destination": {"nodeId": states[-1][0], "label": destination_label,
                        "coordinateLocalXZ": coordinates[-1], "referenceOffsetM": round(endpoint_offset_m, 1)},
        "osmWayIds": sorted({edge["osmWayId"] for edge in edges}),
        "oneWayTagsHonored": True,
        "turnRestrictionsResolved": False,
        "trafficLawVerified": False,
        "reviewStatus": "OSM route candidate; field review pending",
        **(extra or {}),
    }
    world["routeId"] = route_id
    world["counts"]["routeVertices"] = len(coordinates)
    mapped_sidewalks(world)
    return world


def route9():
    world = load_json(PROCESSED / "ruta9-prototype.json")
    nodes, outgoing = graph(world)
    states = all_states(nodes, outgoing)
    starts = node_states(nodes, outgoing, {node_id for node_id, node in nodes.items()
                                           if "46860941" in node["connectedWayIds"]})
    if not starts:
        raise ValueError("Ruta 9 OSM roundabout way 46860941 is absent from the connected graph")
    distances, _ = shortest_paths(nodes, outgoing, starts)
    trunk_ids = {edge["to"] for edge in world["graph"]["edges"]
                 if edge["highway"] == "trunk" and (edge["to"], str(edge.get("layer", "0"))) in distances}
    destinations = [(nodes[node_id]["position"][1], node_id, str(next(
        edge.get("layer", "0") for edge in world["graph"]["edges"]
        if edge["to"] == node_id and edge["highway"] == "trunk"))) for node_id in trunk_ids]
    if not destinations:
        raise ValueError("No reachable Ruta 9 trunk destination exists in the cached extract")
    # Continue north along the mapped trunk corridor, without extending beyond the OSM extract.
    _, destination_node, destination_layer = min(destinations)
    end = (destination_node, destination_layer)
    total, states_path, edge_path = path_from_one_of(nodes, outgoing, starts, end)
    start_way = "46860941"
    world = build_world("ruta-9", world, states_path, edge_path,
                        start_label="Vía OSM 46860941, rotonda (aproximación de grafo)",
                        destination_label=f"Ruta 9 OSM · nodo {destination_node}", endpoint_offset_m=0,
                        extra={"corridor": "Ruta 9 hacia el norte", "sourceApproachM": round(total, 2),
                               "sourceObjects": sorted({edge["osmWayId"] for edge in edge_path} | {start_way})})
    add_landmark(world, "ruta9", "443783947", "Isla vial OSM · Rotonda Los Libertadores", "traffic-island")
    return world


def mercado():
    world = load_json(PROCESSED / "mercado-petrolero.json")
    nodes, outgoing = graph(world)
    states = all_states(nodes, outgoing)
    features = load_json(PROCESSED / "mercado-petrolero.geojson")["features"]
    plaza = next(f for f in features if str(f["properties"].get("osmId")) == "566426480")
    local_outline = [local_from_wgs84(world, *point) for point in feature_coordinates(plaza["geometry"])]
    # Use a mapped road graph point closest to the reference plaza; do not start inside the park.
    start_offset, start = min((point_to_line_distance(nodes[node]["position"], local_outline), state)
                              for node, layer in states for state in [(node, layer)])
    pin = local_from_wgs84(world, -63.675642, -22.003072)
    end_offset, end = nearest_states(nodes, states, pin)[0]
    distances, previous = shortest_paths(nodes, outgoing, [start])
    if end not in distances:
        choices = [(distance, state) for distance, state in nearest_states(nodes, states, pin) if state in distances]
        if not choices:
            raise ValueError("User Mercado pin has no connected OSM street candidate")
        end_offset, end = choices[0]
    states_path, edge_path = reconstruct(previous, end)
    return build_world("mercado-petrolero", world, states_path, edge_path,
                       start_label="Vía próxima a Plaza de los Libertadores (OSM)",
                       destination_label="Vía más próxima al pin del usuario; acceso al mercado no verificado",
                       endpoint_offset_m=end_offset,
                       extra={"marketReferenceWgs84": {"lon": -63.675642, "lat": -22.003072},
                              "startOffsetFromPlazaBoundaryM": round(start_offset, 1),
                              "osmMarketCandidate": "way 628810849 · Mercado Campesino · 2018",
                              "marketIdentityConfirmed": False})


def centro():
    world = load_json(PROCESSED / "centro-yacuiba.json")
    nodes, outgoing = graph(world)
    states = all_states(nodes, outgoing)
    features = load_json(PROCESSED / "centro-yacuiba.geojson")["features"]
    plaza = next(f for f in features if str(f["properties"].get("osmId")) == "333201692")
    local_outline = [local_from_wgs84(world, *point) for point in feature_coordinates(plaza["geometry"])]
    eligible_states = {state for state in states if not point_in_ring(nodes[state[0]]["position"], local_outline)}
    ranked_starts = sorted((point_to_line_distance(nodes[node]["position"], local_outline), (node, layer))
                           for node, layer in eligible_states)
    start_offset, start = ranked_starts[0]
    street_network = {state: [(following, edge) for following, edge in outgoing.get(state, ())
                              if following in eligible_states] for state in eligible_states}
    distances, previous = shortest_paths(nodes, street_network, [start])
    destinations = [(abs(distance - 375), distance, state) for state, distance in distances.items()
                    if 300 <= distance <= 450 and state != start]
    if not destinations:
        raise ValueError("No connected 300–450 m street path is available around Plaza 12 de Agosto")
    _, distance, end = min(destinations)
    states_path, edge_path = reconstruct(previous, end)
    world = build_world("centro-yacuiba", world, states_path, edge_path,
                        start_label="Vía junto al contorno OSM de Plaza 12 de Agosto",
                        destination_label="Tramo de práctica sobre vía OSM; sin nombre de destino verificado",
                        endpoint_offset_m=0,
                        extra={"plazaWayId": "333201692", "startOffsetFromPlazaBoundaryM": round(start_offset, 1),
                               "destinationDistanceM": round(distance, 1)})
    add_landmark(world, "centro-yacuiba", "333201692", "Plaza 12 de Agosto · contorno OSM", "plaza")
    return world


def main():
    PUBLIC.mkdir(parents=True, exist_ok=True)
    for route_id, builder, name in (("ruta9", route9, "Ruta 9"),
                                    ("mercado-petrolero", mercado, "Mercado Petrolero"),
                                    ("centro-yacuiba", centro, "Centro de Yacuiba")):
        world = builder()
        world["displayName"] = name
        target = PUBLIC / f"{route_id}-drive.json"
        target.write_text(json.dumps(world, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
        print(f"{route_id}: {world['drivingPath']['lengthM']} m; {len(world['drivingPath']['coordinatesLocalXZ'])} vertices; {target}")
        points = world["drivingPath"]["coordinatesLocalXZ"]
        min_x, max_x = min(p[0] for p in points), max(p[0] for p in points)
        min_z, max_z = min(p[1] for p in points), max(p[1] for p in points)
        span = max(max_x - min_x, max_z - min_z, 1.0)
        scale = 270 / span
        coords = [(25 + (x - min_x) * scale, 155 - (z - min_z) * scale) for x, z in points]
        line = " ".join(f"{x:.1f},{y:.1f}" for x, y in coords)
        thumbnail = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" role="img" aria-label="Trazado OSM candidato de {name}"><rect width="320" height="180" rx="14" fill="#e9e7dc"/><path d="M12 35H308M12 90H308M12 145H308M70 12V168M160 12V168M250 12V168" stroke="#c7c7bd" stroke-width="4"/><polyline points="{line}" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><polyline points="{line}" fill="none" stroke="#52756d" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="{coords[0][0]:.1f}" cy="{coords[0][1]:.1f}" r="7" fill="#24724f"/><circle cx="{coords[-1][0]:.1f}" cy="{coords[-1][1]:.1f}" r="7" fill="#b34c3c"/><text x="12" y="172" font-family="system-ui,sans-serif" font-size="10" fill="#35433e">Trazado OSM candidato · revisión de campo pendiente</text></svg>'''
        (PUBLIC / f"{route_id}-thumbnail.svg").write_text(thumbnail + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
