#!/usr/bin/env python3
"""Parse existing simulator comparisons into raw and median CSV outputs."""
import argparse
import csv
import re
import statistics
from datetime import datetime
from pathlib import Path

RAW_FIELDS = ["campaign_id","comparison_id","mode","workers","repetition","vehicles","steps","delta_time_seconds","movement_seconds","collision_seconds","communication_seconds","total_seconds","collision_pairs","state_checksum","equivalence_status","measured_at"]
SUMMARY_FIELDS = ["campaign_id","comparison_id","mode","workers","repetitions","vehicles","steps","median_movement_seconds","median_collision_seconds","median_communication_seconds","median_total_seconds","sequential_baseline_median_seconds","speedup_vs_sequential","efficiency_vs_sequential","equivalence_status"]
NUMBER = r"([-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+)?)"

def read_sections(text):
    result, active = {}, None
    for line in text.splitlines():
        match = re.match(r"^(Sequential|OpenMP|MPI)(?: \(threads=\d+\))?$", line.strip())
        if match:
            active = match.group(1).lower()
            result[active] = {}
            continue
        if active is None:
            continue
        patterns = (("movement_seconds",rf"Median movement time \(s\):\s*{NUMBER}"),("collision_seconds",rf"Median collision detection time \(s\):\s*{NUMBER}"),("total_seconds",rf"Median total time \(s\):\s*{NUMBER}"),("communication_seconds",rf"Median MPI communication time \(s\):\s*{NUMBER}"),("collision_pairs",r"Collision pairs detected:\s*(\d+)"),("state_checksum",rf"State checksum:\s*{NUMBER}"))
        for key, pattern in patterns:
            found = re.search(pattern, line)
            if found:
                result[active][key] = found.group(1)
    return result

def append(args):
    text = Path(args.log).read_text(encoding="utf-8")
    sections = read_sections(text)
    if args.mode not in sections or "sequential" not in sections:
        raise SystemExit(f"No se encontraron resultados completos en {args.log}")
    valid = ("Matching state and collision counts: yes" in text or "Sequential/MPI state and collision pairs match: yes" in text)
    if not valid:
        raise SystemExit(f"La equivalencia no fue confirmada en {args.log}")
    path = Path(args.raw)
    new = not path.exists()
    with path.open("a", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=RAW_FIELDS)
        if new:
            writer.writeheader()
        for mode, workers, section in (("sequential",1,sections["sequential"]),(args.mode,args.workers,sections[args.mode])):
            missing = {"movement_seconds","collision_seconds","total_seconds","collision_pairs","state_checksum"} - section.keys()
            if missing:
                raise SystemExit(f"Métricas ausentes ({', '.join(sorted(missing))}) en {args.log}")
            writer.writerow({"campaign_id":args.campaign,"comparison_id":args.comparison,"mode":mode,"workers":workers,"repetition":args.repetition,"vehicles":args.vehicles,"steps":args.steps,"delta_time_seconds":"0.016666666666666666","movement_seconds":section["movement_seconds"],"collision_seconds":section["collision_seconds"],"communication_seconds":section.get("communication_seconds",""),"total_seconds":section["total_seconds"],"collision_pairs":section["collision_pairs"],"state_checksum":section["state_checksum"],"equivalence_status":"yes","measured_at":datetime.now().astimezone().isoformat()})

def summarize(args):
    with Path(args.raw).open(newline="", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    groups = {}
    for row in rows:
        groups.setdefault((row["comparison_id"],row["mode"],row["workers"]),[]).append(row)
    output = []
    for (comparison,mode,workers), values in groups.items():
        def med(key):
            numbers = [float(row[key]) for row in values if row[key] not in (None,"")]
            return statistics.median(numbers) if numbers else None
        baseline = med("total_seconds") if mode == "sequential" else statistics.median(float(row["total_seconds"]) for row in groups[(comparison,"sequential","1")])
        total = med("total_seconds")
        speedup = baseline/total if mode != "sequential" and total else (1.0 if total else None)
        output.append({"campaign_id":values[0]["campaign_id"],"comparison_id":comparison,"mode":mode,"workers":int(workers),"repetitions":len(values),"vehicles":values[0]["vehicles"],"steps":values[0]["steps"],"median_movement_seconds":med("movement_seconds"),"median_collision_seconds":med("collision_seconds"),"median_communication_seconds":med("communication_seconds"),"median_total_seconds":total,"sequential_baseline_median_seconds":baseline,"speedup_vs_sequential":speedup,"efficiency_vs_sequential":speedup/int(workers) if speedup is not None else None,"equivalence_status":"all passed" if all(r["equivalence_status"] == "yes" for r in values) else "failed"})
    with Path(args.summary).open("x", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=SUMMARY_FIELDS)
        writer.writeheader()
        writer.writerows(output)

parser=argparse.ArgumentParser()
subs=parser.add_subparsers(dest="action",required=True)
p=subs.add_parser("append")
for item in ("log","raw","campaign","comparison","mode","workers","repetition","vehicles","steps"):
    p.add_argument("--"+item,required=True)
p.set_defaults(func=append)
p=subs.add_parser("summarize")
p.add_argument("--raw",required=True); p.add_argument("--summary",required=True); p.set_defaults(func=summarize)
args=parser.parse_args(); args.func(args)
