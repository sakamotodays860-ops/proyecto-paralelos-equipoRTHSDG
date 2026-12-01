#!/usr/bin/env python3
"""Fetch or reuse small, manifest-bounded OpenStreetMap XML extracts."""
from __future__ import annotations

import argparse
import json
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MANIFEST = ROOT / "geography/queries/osm-api-extracts.json"
API = "https://api.openstreetmap.org/api/0.6/map?bbox={}"
USER_AGENT = "ConducirYacuiba3D/0.1 (bounded educational mapping research)"


def fetch_area(area: dict, *, refresh: bool = False) -> dict:
    path = ROOT / area["rawPath"]
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists() and not refresh:
        ET.parse(path)  # refuse a corrupt cache instead of silently reusing it
        return {"id": area["id"], "path": str(path.relative_to(ROOT)), "status": "cached", "bytes": path.stat().st_size}

    west, south, east, north = area["bbox"]
    url = API.format(",".join(map(str, (west, south, east, north))))
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    try:
        with urllib.request.urlopen(request, timeout=90) as response:
            payload = response.read()
            if response.status != 200 or b"<osm " not in payload[:512]:
                raise RuntimeError(f"Unexpected OSM response for {area['id']}")
            ET.fromstring(payload)
            path.write_bytes(payload)
    except (urllib.error.URLError, TimeoutError, ET.ParseError) as error:
        raise RuntimeError(f"OSM download failed for {area['id']}: {error}") from error
    return {"id": area["id"], "path": str(path.relative_to(ROOT)), "status": "downloaded", "bytes": len(payload), "url": url}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--route", choices=["ruta9", "mercado-petrolero", "centro-yacuiba", "all"], default="all")
    parser.add_argument("--refresh", action="store_true", help="re-download the small bboxes; default reuses valid local XML")
    args = parser.parse_args()
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    areas = [area for area in manifest["areas"] if args.route == "all" or area["id"] == args.route]
    results = []
    for index, area in enumerate(areas):
        results.append(fetch_area(area, refresh=args.refresh))
        if index + 1 < len(areas) and results[-1]["status"] == "downloaded":
            time.sleep(2)  # leave public OSM infrastructure room between requests
    record = {"retrievedAt": datetime.now(timezone.utc).isoformat(), "license": "ODbL-1.0", "results": results}
    report = ROOT / "geography/reports/downloads-latest.json"
    report.parent.mkdir(parents=True, exist_ok=True)
    report.write_text(json.dumps(record, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(record, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
