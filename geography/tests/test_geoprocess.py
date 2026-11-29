import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from geoprocess import _height, _road_width, _simple_ring, parse_osm, to_local, to_wgs84

ROOT = Path(__file__).resolve().parents[2]

class GeoProcessTests(unittest.TestCase):
    def test_local_axes_and_inverse_are_metric(self):
        lon, lat = -63.6732777, -21.9941053
        origin_e, origin_n = 430499.67670136056, 7567672.567781797
        x, z = to_local(lon, lat, origin_e, origin_n)
        self.assertAlmostEqual(x, 0, places=4)
        self.assertAlmostEqual(z, 0, places=4)
        lon2, lat2 = to_wgs84(100, -200, origin_e, origin_n)
        x2, z2 = to_local(lon2, lat2, origin_e, origin_n)
        self.assertAlmostEqual(x2, 100, places=3)
        self.assertAlmostEqual(z2, -200, places=3)

    def test_polygon_validation_rejects_self_crossing_or_open_rings(self):
        self.assertTrue(_simple_ring([(0,0),(4,0),(4,4),(0,4),(0,0)]))
        self.assertFalse(_simple_ring([(0,0),(4,4),(0,4),(4,0),(0,0)]))
        self.assertFalse(_simple_ring([(0,0),(4,0),(4,4),(0,4)]))

    def test_estimates_keep_provenance_distinct_from_source_tags(self):
        self.assertEqual(_road_width({'width':'8 m'}),(8.0,'osm-width-tag'))
        self.assertEqual(_road_width({'lanes':'2','highway':'trunk'}),(7.0,'estimated-from-osm-lanes'))
        self.assertEqual(_height({'building:levels':'2'},'1'),(6.2,'estimated-from-osm-building-levels'))
        self.assertEqual(_height({},'1')[1],'procedural-height-estimate')

    def test_downloaded_ruta9_source_contains_configured_way_and_start_node(self):
        raw=ROOT/'geography/raw/ruta9/prototype-map.osm'
        nodes,ways,_,_=parse_osm(raw)
        way=next(way for way in ways if way['id']=='1482120643')
        self.assertIn('3406353322',way['nodes'])
        self.assertIn('3406353322',nodes)
        world=json.loads((ROOT/'geography/processed/ruta9-prototype.json').read_text())
        self.assertEqual(world['prototypePath']['lengthM'],300)

if __name__=='__main__': unittest.main()
