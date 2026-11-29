import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "geography" / "scripts"))
import build_driving_routes as routes


def point_in_ring(point, ring):
    inside = False
    x, z = point
    for index in range(len(ring) - 1):
        x1, z1 = ring[index]
        x2, z2 = ring[index + 1]
        if (z1 > z) != (z2 > z) and x < (x2 - x1) * (z - z1) / (z2 - z1) + x1:
            inside = not inside
    return inside


class DrivingRouteTests(unittest.TestCase):
    def test_three_routes_are_connected_osm_edge_sequences_and_avoid_building_interiors(self):
        builders = (routes.route9, routes.mercado, routes.centro)
        minimum_lengths = {"ruta-9": 500, "mercado-petrolero": 900, "centro-yacuiba": 300}
        for build in builders:
            world = build()
            route = world["drivingPath"]
            self.assertGreater(route["lengthM"], minimum_lengths[world["routeId"]])
            self.assertEqual(len(route["nodeIds"]), len(route["coordinatesLocalXZ"]))
            self.assertEqual(len(route["layers"]), len(route["nodeIds"]))
            self.assertEqual(len(route["pathEdgeWayIds"]), len(route["nodeIds"]) - 1)
            self.assertEqual(route["turnRestrictionsResolved"], False)
            nodes = {node["id"]: node for node in world["graph"]["nodes"]}
            edge_pairs = set()
            for edge in world["graph"]["edges"]:
                layer, oneway = str(edge.get("layer", "0")), edge.get("oneway")
                if oneway != "-1":
                    edge_pairs.add((edge["from"], edge["to"], layer))
                if oneway not in ("yes", "1", "true"):
                    edge_pairs.add((edge["to"], edge["from"], layer))
            for index, (before, after) in enumerate(zip(route["nodeIds"], route["nodeIds"][1:])):
                self.assertIn((before, after, route["layers"][index]), edge_pairs)
                edge = next(edge for edge in world["graph"]["edges"]
                            if edge["osmWayId"] == route["pathEdgeWayIds"][index]
                            and ((edge.get("oneway") != "-1" and (edge["from"], edge["to"], str(edge.get("layer", "0")))
                                  == (before, after, route["layers"][index]))
                                 or (edge.get("oneway") not in ("yes", "1", "true")
                                     and (edge["to"], edge["from"], str(edge.get("layer", "0")))
                                     == (before, after, route["layers"][index]))))
                self.assertNotIn(edge.get("highway"), routes.NON_MOTOR_HIGHWAYS)
            for coordinate, node_id in zip(route["coordinatesLocalXZ"], route["nodeIds"]):
                self.assertEqual(coordinate, nodes[node_id]["position"])
                self.assertFalse(any(point_in_ring(coordinate, building["footprint"])
                                     for building in world["buildings"]),
                                 f"route node {node_id} lies in a building footprint")
            if world["routeId"] == "centro-yacuiba":
                plaza = world["landmarks"][0]["coordinatesLocalXZ"]
                self.assertTrue(all(not point_in_ring(point, plaza) for point in route["coordinatesLocalXZ"]))
                self.assertTrue(world["sidewalks"], "mapped sidewalks should be rendered when OSM tags them")

    def test_route_one_uses_rotonda_and_continues_on_mapped_ruta9_trunk(self):
        world = routes.route9()
        self.assertIn("46860941", world["drivingPath"]["sourceObjects"])
        self.assertIn("1482120643", world["drivingPath"]["sourceObjects"])
        self.assertEqual(world["drivingPath"]["trafficLawVerified"], False)

    def test_mercado_endpoint_stays_a_nearby_road_candidate_not_a_claimed_access(self):
        world = routes.mercado()
        route = world["drivingPath"]
        self.assertLess(route["destination"]["referenceOffsetM"], 100)
        self.assertFalse(route["marketIdentityConfirmed"])
        self.assertIn("acceso al mercado no verificado", route["destination"]["label"])


if __name__ == "__main__":
    unittest.main()
