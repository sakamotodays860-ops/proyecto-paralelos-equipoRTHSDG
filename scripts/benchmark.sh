#!/usr/bin/env bash
set -Eeuo pipefail
repo_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$repo_root"
vehicles="${VEHICLES:-1000}"
steps="${STEPS:-1000}"
repetitions="${REPETITIONS:-5}"
output_root="${OUTPUT_ROOT:-$repo_root/benchmarks/results}"
usage() { cat <<'EOF'
Uso: ./scripts/benchmark.sh [--vehicles N] [--steps N] [--repetitions N] [--output-root DIR]
Variables equivalentes: VEHICLES, STEPS, REPETITIONS, OUTPUT_ROOT.
Por defecto: 1000 vehículos, 1000 pasos, 5 repeticiones.
EOF
}
while (($#)); do
  case "$1" in
    --vehicles) vehicles="${2:?Falta valor para --vehicles}"; shift 2 ;;
    --steps) steps="${2:?Falta valor para --steps}"; shift 2 ;;
    --repetitions) repetitions="${2:?Falta valor para --repetitions}"; shift 2 ;;
    --output-root) output_root="${2:?Falta valor para --output-root}"; shift 2 ;;
    -h|--help) usage; exit 0 ;;
    *) echo "Opción desconocida: $1" >&2; usage >&2; exit 2 ;;
  esac
done
for name in vehicles steps repetitions; do
  value="${!name}"
  if [[ ! "$value" =~ ^[1-9][0-9]*$ ]]; then
    echo "$name debe ser un entero mayor que cero (recibido: $value)" >&2
    exit 2
  fi
done
for executable in docker python3; do
  command -v "$executable" >/dev/null 2>&1 || { echo "Falta el requisito: $executable" >&2; exit 2; }
done
command -v bash >/dev/null 2>&1 || { echo "Falta Bash." >&2; exit 2; }
docker compose version >/dev/null 2>&1 || { echo "Se requiere el plugin Docker Compose v2." >&2; exit 2; }
timestamp="$(date '+%Y%m%dT%H%M%S%z')"
campaign_started_at="$(date --iso-8601=seconds)"
campaign="H31_${timestamp}_$$"
output_dir="$output_root/$campaign"
mkdir -p "$output_root"
mkdir "$output_dir" || { echo "No se pudo crear una carpeta nueva sin sobrescribir: $output_dir" >&2; exit 1; }
mkdir "$output_dir/logs"
output_dir="$(cd "$output_dir" && pwd)"
compose_file="$repo_root/infrastructure/mpi-cluster/compose.yaml"
cluster_script="$repo_root/infrastructure/mpi-cluster/scripts/cluster.sh"
app=/opt/neon-rush/build/neon_rush_sim
export COMPOSE_PROJECT_NAME=mpi-cluster
compose=(docker compose -p "$COMPOSE_PROJECT_NAME" -f "$compose_file")
log() { printf '[%s] %s\n' "$(date --iso-8601=seconds)" "$*" | tee -a "$output_dir/run.log"; }
run_logged() {
  local name="$1"; shift
  log "CMD: $*"
  "$@" 2>&1 | tee "$output_dir/logs/$name.log" | tee -a "$output_dir/run.log"
}
log "Campaña $campaign; carga ${vehicles} vehículos × ${steps} pasos; $repetitions repeticiones por configuración."
log "Se reutilizará el clúster Compose existente '$COMPOSE_PROJECT_NAME' de este repositorio."
log "Construyendo e iniciando el clúster MPI del repositorio."
run_logged cluster-up "$cluster_script" up
log "Compilando el backend C++17 existente en el contenedor coordinador."
run_logged backend-build "${compose[@]}" exec -T --user neon node1 cmake --build /opt/neon-rush/build --parallel
log "Ejecutando pruebas C++/MPI de la imagen y prueba distribuida existente."
run_logged cluster-tests "$cluster_script" test
log "Recopilando versiones efectivas de Docker/OpenMPI y sistema del contenedor."
{
  printf 'Docker Engine: '; docker version --format '{{.Server.Version}}'
  printf 'Docker Compose: '; docker compose version --short
  printf 'MPI container OS: '; "${compose[@]}" exec -T node1 sh -c '. /etc/os-release; printf "%s %s\\n" "$NAME" "$VERSION_ID"'
  printf 'OpenMPI: '; "${compose[@]}" exec -T node1 ompi_info --version | sed -n '1p'
} >"$output_dir/tool-versions.txt" 2>&1
python3 - "$output_dir/metadata.json" "$campaign" "$campaign_started_at" "$vehicles" "$steps" "$repetitions" "$output_dir/tool-versions.txt" <<'PY'
import json, platform, subprocess, sys
from datetime import datetime
path, campaign, started_at, vehicles, steps, reps, versions = sys.argv[1:]
try:
    data = subprocess.check_output("lscpu", text=True, stderr=subprocess.DEVNULL)
    cpu = next((line.split(":", 1)[1].strip() for line in data.splitlines() if line.startswith("Model name:")), platform.processor() or "unknown")
except Exception:
    cpu = platform.processor() or "unknown"
with open(path, "w", encoding="utf-8") as f:
    json.dump({"campaign_id": campaign, "started_at": started_at, "host_cpu": cpu,
      "host_os": platform.platform(), "docker_openmpi": open(versions, encoding="utf-8").read(),
      "vehicles": int(vehicles), "steps": int(steps), "delta_time_seconds": 1/60,
      "repetitions_per_configuration": int(reps), "openmp_threads": [1,2,4], "mpi_processes": [1,2,3],
      "mpi_topology_note": "Tres contenedores comparten una sola computadora física.", "compose_project": "mpi-cluster"}, f, indent=2, ensure_ascii=False)
    f.write("\n")
PY
for threads in 1 2 4; do
  for ((rep=1; rep<=repetitions; rep++)); do
    name="openmp_t${threads}_r${rep}"
    log "OpenMP: $threads hilos, repetición $rep/$repetitions."
    run_logged "$name" "${compose[@]}" exec -T --user neon node1 "$app" --mode compare --threads "$threads" --vehicles "$vehicles" --steps "$steps" --repetitions 1
    python3 "$repo_root/scripts/benchmark-export.py" append --log "$output_dir/logs/$name.log" --raw "$output_dir/raw.csv" --campaign "$campaign" --comparison "openmp-threads-$threads" --mode openmp --workers "$threads" --repetition "$rep" --vehicles "$vehicles" --steps "$steps"
  done
done
for processes in 1 2 3; do
  for ((rep=1; rep<=repetitions; rep++)); do
    name="mpi_p${processes}_r${rep}"
    log "MPI: $processes procesos, repetición $rep/$repetitions."
    run_logged "$name" "${compose[@]}" exec -T --user neon node1 /usr/local/bin/run-mpi "$processes" "$app" --mode mpi-compare --vehicles "$vehicles" --steps "$steps" --repetitions 1
    python3 "$repo_root/scripts/benchmark-export.py" append --log "$output_dir/logs/$name.log" --raw "$output_dir/raw.csv" --campaign "$campaign" --comparison "mpi-processes-$processes" --mode mpi --workers "$processes" --repetition "$rep" --vehicles "$vehicles" --steps "$steps"
  done
done
python3 "$repo_root/scripts/benchmark-export.py" summarize --raw "$output_dir/raw.csv" --summary "$output_dir/summary.csv"
log "Benchmark terminado. Resultados: $output_dir"
log "Para detener solo este clúster: docker compose -p $COMPOSE_PROJECT_NAME -f $compose_file down"
