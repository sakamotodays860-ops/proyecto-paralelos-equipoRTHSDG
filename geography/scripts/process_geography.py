#!/usr/bin/env python3
"""Process cached OSM XML into WGS84 exchange data, local metre JSON and GPKG."""
from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(Path(__file__).resolve().parent))
from geoprocess import process_area  # noqa: E402


def write_gpkg(gpkg: Path, output_dir: Path, areas: list[dict]) -> None:
    if gpkg.exists():
        gpkg.unlink()  # derived output owned by this reproducible processing command
    for area_index, area in enumerate(areas):
        for kind in ("roads", "buildings", "places"):
            source = output_dir / f"{area['id']}-{kind}.geojson"
            layer = f"{area['id'].replace('-', '_')}_{kind}"
            command = ["ogr2ogr", "-f", "GPKG", str(gpkg), str(source), "-nln", layer, "-t_srs", "EPSG:32720"]
            if gpkg.exists() or area_index or kind != "roads":
                command.insert(3, "-update")
            subprocess.run(command, check=True, capture_output=True, text=True)
            if area["id"] == "ruta9" and kind == "places":
                for extra in ("prototype-path", "prototype-points"):
                    source = output_dir / f"ruta9-{extra}.geojson"
                    layer = f"ruta9_{extra.replace('-', '_')}"
                    subprocess.run(["ogr2ogr", "-update", "-f", "GPKG", str(gpkg), str(source), "-nln", layer, "-t_srs", "EPSG:32720"], check=True, capture_output=True, text=True)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--route", choices=["ruta9", "mercado-petrolero", "centro-yacuiba", "all"], default="all")
    args = parser.parse_args()
    manifest = json.loads((ROOT / "geography/queries/osm-api-extracts.json").read_text(encoding="utf-8"))
    areas = [area for area in manifest["areas"] if args.route == "all" or area["id"] == args.route]
    output_dir = ROOT / "geography/processed"
    output_dir.mkdir(parents=True, exist_ok=True)
    public_maps = ROOT / "frontend/public/maps/yacuiba"
    public_maps.mkdir(parents=True, exist_ok=True)
    extracted_at = manifest["retrievedAt"]
    results = []
    for area in areas:
        result = process_area(area, ROOT, output_dir, extracted_at)
        public_name = "ruta9-prototype.json" if area["id"] == "ruta9" else f"{area['id']}.json"
        shutil.copy2(output_dir / public_name, public_maps / public_name)
        results.append({"routeId": area["id"], **result})
    if args.route == "all":
        write_gpkg(output_dir / "yacuiba-rutas.gpkg", output_dir, areas)
    report = {"processedAt": datetime.now(timezone.utc).isoformat(), "crs": "EPSG:32720",
              "results": results, "gpkg": "geography/processed/yacuiba-rutas.gpkg" if args.route == "all" else None}
    (ROOT / "geography/reports/processing-latest.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
